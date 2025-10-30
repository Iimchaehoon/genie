import os, traceback
import shutil
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse, FileResponse, Response
from fastapi.staticfiles import StaticFiles
from openai import OpenAI
from starlette.routing import Route
from urllib.parse import urljoin, quote, urlparse, urlencode
from starlette.background import BackgroundTask
import json
import pandas as pd
import mimetypes
import re
from difflib import SequenceMatcher
from bs4 import BeautifulSoup

from utils.docx_utils import (
    create_vacation_docx,
    parse_range,
    parse_single_date,
)

# /home/ubuntu/genie 기준의 절대 경로 고정
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / "server" / ".env")

PORT = int(os.getenv("PORT", "8787"))
OPENAI_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# 정적 리소스는 chat-bot 절대경로에서 서빙
STATIC_DIR = BASE_DIR / "chat-bot"
if not STATIC_DIR.exists():
    raise RuntimeError(f"STATIC_DIR not found: {STATIC_DIR}")

client = OpenAI(api_key=OPENAI_KEY)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"]
)

# 간단 로깅 미들웨어(강화)
@app.middleware("http")
async def _log_and_pass(request: Request, call_next):
    try:
        print(
            f"[REQ] {request.method} {request.url} "
            f"(host={request.headers.get('host')}, referer={request.headers.get('referer')})"
        )
        resp = await call_next(request)
        # /downloads/* 요청에는 강제 다운로드 헤더 부여 (StaticFiles가 응답해도 적용)
        try:
            if request.url.path.startswith("/downloads/"):
                from urllib.parse import unquote
                fname = os.path.basename(unquote(request.url.path))
                if fname and "Content-Disposition" not in resp.headers:
                    resp.headers["Content-Disposition"] = f"attachment; filename=\"{fname}\""
        except Exception:
            pass
        print(f"[RES] {request.method} {request.url.path} -> {resp.status_code}")
        return resp
    except Exception as e:
        print(f"[ERR] {request.method} {request.url.path}: {e}")
        return JSONResponse({"error": str(e)}, status_code=500)

# 헬스체크
@app.get("/healthz")
def healthz():
    return PlainTextResponse("ok", status_code=200)

# 라우팅 우선순위 강제: /healthz 를 최우선 매칭으로 삽입
async def _healthz_starlette(request):
    return PlainTextResponse("ok", status_code=200)
app.router.routes.insert(0, Route("/healthz", endpoint=_healthz_starlette, methods=["GET"]))

# --- ADD: 학원 데이터 API (엑셀/JSON 읽기 전용) ---
# 기본은 정적 리소스(chat-bot) 폴더를 보되, 실제 데이터 파일이
# server 폴더에 위치할 수도 있어 두 경로 모두를 탐색한다.
DATA_DIR = STATIC_DIR  # 하위 호환: 기존 단일 경로
DATA_DIRS = [
    STATIC_DIR,                 # /home/ubuntu/genie/chat-bot
    BASE_DIR / "server",       # /home/ubuntu/genie/server
]

def _find_data_file(file_name: str) -> Path:
    """여러 데이터 디렉터리에서 파일을 탐색해 첫 번째로 존재하는 경로를 반환."""
    for d in DATA_DIRS:
        p = d / file_name
        if p.exists():
            return p
    # 기본 반환(존재하지 않을 수 있음)
    return DATA_DIRS[0] / file_name

# --- 전역 KB 캐시 ---
KB_QNA: list[dict] = []
KB_PAGES: list[dict] = []  # {'page':..., 'url':...}

def _normalize(txt: str) -> str:
    return re.sub(r'[^0-9a-zA-Z가-힣]+', '', (txt or '').lower())

def _flatten_qna(obj):
    # 원본 구조가 { 카테고리: [ {question, answer, ...}, ... ] } 이므로
    # 각 아이템에 category 필드를 주입해 보존한다.
    if isinstance(obj, list):
        return obj
    if isinstance(obj, dict):
        out = []
        for cat, v in obj.items():
            if isinstance(v, list):
                for item in v:
                    if isinstance(item, dict):
                        it = dict(item)
                        it.setdefault("category", str(cat))
                        out.append(it)
        return out
    return []

def load_kb():
    global KB_QNA, KB_PAGES
    # QnA JSON (chat-bot 또는 server 폴더 위치 허용)
    p_qna = _find_data_file("천재IT교육센터_챗봇QnA_전체.json")
    if p_qna.exists():
        try:
            raw = json.loads(p_qna.read_text(encoding="utf-8"))
            KB_QNA = _flatten_qna(raw)
        except Exception:
            KB_QNA = []
    else:
        KB_QNA = []

    # notices.xlsx → page/url (chat-bot 또는 server 폴더 위치 허용)
    KB_PAGES = []
    p_xlsx = _find_data_file("notices.xlsx")
    if p_xlsx.exists():
        try:
            df = pd.read_excel(p_xlsx)
            cols = [str(c).lower() for c in df.columns]
            page_col = df.columns[cols.index("page")] if "page" in cols else df.columns[0]
            url_col  = df.columns[cols.index("url")]  if "url" in cols else df.columns[1]
            for _, r in df.iterrows():
                page = str(r[page_col]).strip()
                url = str(r[url_col]).strip()
                if page and url and page.lower() != 'nan' and url.lower() != 'nan':
                    KB_PAGES.append({"page": page, "url": url})
        except Exception:
            KB_PAGES = []

load_kb()
print(f"[KB] QnA={len(KB_QNA)}개, Pages={len(KB_PAGES)}개 로드됨")

def search_kb(user_text: str):
    q = _normalize(user_text)

    # 0) 별칭 키워드(정규식) 정의: 문장 내 포함 시 해당 주제 우선 탐색
    keyword_alias = {
        "취업": r"채용|취업|일자리|잡|구인|구직",
        "출결": r"출결|지각|결석|조퇴|인정",
        "교육과정": r"커리큘럼|교육과정|수업|강의|과목",
        # 필요 시 확장 가능
    }

    # 1) QnA 매칭(정확/키워드/유사도/별칭/토큰)
    best = None
    best_score = 0.0

    # 빠른 사전 계산
    alias_hit_labels = [lbl for lbl, pat in keyword_alias.items() if re.search(pat, user_text)]

    def _tokenize(text: str) -> list[str]:
        try:
            return re.findall(r"[가-힣A-Za-z0-9]{2,}", text or "")
        except Exception:
            return []

    for row in KB_QNA:
        question_raw = (row or {}).get("question", "")
        question = _normalize(question_raw)
        answer = (row or {}).get("answer", "")
        category = (row or {}).get("category", "")
        kws_raw = (row or {}).get("keywords", [])
        kws = [ _normalize(k) for k in kws_raw ] if isinstance(kws_raw, list) else []

        # 1-a. 정확/부분 일치
        if question and (question in q or q in question):
            return {"type": "qna", "text": answer}
        if any(kw and (kw in q or q in kw) for kw in kws):
            return {"type": "qna", "text": answer}

        # 1-b. 별칭(라벨)과 카테고리/질문 매칭
        if alias_hit_labels:
            for lbl in alias_hit_labels:
                pat = keyword_alias.get(lbl)
                if pat and (re.search(pat, question_raw) or re.search(pat, category)):
                    return {"type": "qna", "text": answer}

        # 1-c. 간단 토큰 교집합(질문 키워드가 문장 내 포함)
        q_tokens = set(_tokenize(question_raw))
        if q_tokens:
            for tk in q_tokens:
                if tk and tk in user_text:
                    # 바로 반환하면 과민매칭 가능 → 우선 후보 스코어 부여
                    ratio = SequenceMatcher(None, q, question).ratio() if question else 0.0
                    score = max(0.73, ratio)
                    if score > best_score:
                        best_score = score
                        best = {"type": "qna", "text": answer}

        # 1-d. 유사도 백업
        if question:
            ratio = SequenceMatcher(None, q, question).ratio()
            if ratio > best_score:
                best_score = ratio
                best = {"type": "qna", "text": answer}

    if best and best_score >= 0.68:
        return best

    # 2) 페이지 링크
    for row in KB_PAGES:
        page_norm = _normalize(row.get("page", ""))
        if page_norm and (page_norm in q or q in page_norm):
            return {"type": "page", "html": f'관련 페이지: <a href="{row.get("url","#")}" target="_blank" rel="noopener">{row.get("page","페이지")}</a>'}

    # 3) 간단 키워드 사전 → 페이지 안내
    for label, pattern in keyword_alias.items():
        if re.search(pattern, user_text):
            for row in KB_PAGES:
                if re.search(pattern, row.get("page", "")):
                    return {"type": "page", "html": f'{label} 관련: <a href="{row.get("url","#")}" target="_blank" rel="noopener">{row.get("page","페이지")}</a>'}

    return None

# ───────────── 캘린더 파싱 유틸 (index.html 기반) ─────────────
def _read_calendar_dom() -> BeautifulSoup:
    try:
        html_path = STATIC_DIR / "index.html"
        html = html_path.read_text(encoding="utf-8")
        return BeautifulSoup(html, "html.parser")
    except Exception as e:
        print(f"[CAL] read error: {e}")
        return None

def _extract_calendar_meta(soup: BeautifulSoup):
    try:
        label = soup.select_one('.calendar-month').get_text(strip=True)
        m = re.search(r"(\d{4})\s*년\s*(\d{1,2})\s*월", label)
        if not m:
            return None, None
        return int(m.group(1)), int(m.group(2))
    except Exception as e:
        print(f"[CAL] meta error: {e}")
        return None, None

def _extract_events_by_day(soup: BeautifulSoup) -> dict:
    result: dict[int, list[str]] = {}
    try:
        for day_div in soup.select('.calendar-days .calendar-day'):
            # 다른 달 표시는 제외(시각적으로 흐린 날짜)
            classes = day_div.get('class', [])
            if 'other-month' in classes:
                continue
            num_el = day_div.select_one('.day-number')
            if not num_el:
                continue
            try:
                day_num = int((num_el.get_text() or '').strip())
            except Exception:
                continue
            texts = []
            for ev in day_div.select('.day-event'):
                t = (ev.get_text() or '').strip()
                if t:
                    texts.append(t)
            result[day_num] = texts
    except Exception as e:
        print(f"[CAL] extract error: {e}")
    return result

@app.get("/api/data/qna")
def api_qna():
    p = _find_data_file("천재IT교육센터_챗봇QnA_전체.json")
    if not p.exists():
        raise HTTPException(404, "qna json not found")
    return json.loads(p.read_text(encoding="utf-8"))

@app.get("/api/data/notices")
def api_notices():
    p = _find_data_file("notices.xlsx")
    if not p.exists():
        raise HTTPException(404, "notices.xlsx not found")
    df = pd.read_excel(p)
    cols = [str(c).lower() for c in df.columns]
    page_col = df.columns[cols.index("page")] if "page" in cols else df.columns[0]
    url_col  = df.columns[cols.index("url")]  if "url" in cols else df.columns[1]
    rows = [
        {"page": str(r[page_col]).strip(), "url": str(r[url_col]).strip()}
        for _, r in df.iterrows()
        if str(r[page_col]).strip() and str(r[url_col]).strip()
    ]
    return {"items": rows}

# 다운로드 링크 응답 생성 헬퍼
def _build_download_reply(req: Request, file_name: str) -> dict:
    """
    - 서버 Downloads의 file_name을 chat-bot/downloads/로 복사
    - 클릭 가능한 링크(앵커 태그)를 포함한 메시지 반환
    """
    server_downloads = Path.home() / "Downloads"
    src_path = server_downloads / file_name

    downloads_dir = STATIC_DIR / "downloads"
    downloads_dir.mkdir(parents=True, exist_ok=True)
    dest_path = downloads_dir / file_name
    try:
        shutil.copy2(src_path, dest_path)
    except Exception as _copy_err:
        print(f"[WARN] copy failed: {src_path} -> {dest_path}: {_copy_err}")

    base_url = str(req.base_url)  # e.g., http://<host>:8787/
    encoded_name = quote(file_name)
    download_url = urljoin(base_url, f"downloads/{encoded_name}")

    # HTML 앵커로 클릭 가능하게 (프론트는 그대로, innerHTML로 렌더됨)
    message_html = (
        "휴가신청서(워드)를 **다운로드 폴더**에 저장했습니다.<br>"
        f'다운로드 링크: <a href="{download_url}" target="_blank" rel="noopener" download>'
        f"{file_name}</a><br>"
        '<strong>서명후 제출해주세요 홈페이지에서 출결작성클릭후 파일업로드해주세요/출결작성 업로드:</strong> '
        '<a href="https://lms.chunjae-it-edu.com/attend/student/new" target="_blank" rel="noopener">https://lms.chunjae-it-edu.com/attend/student/new</a>'
    )
    return {"answer": message_html}

# 휴가 신청 흐름 문구
ASK_RANGE_TEXT = (
    "휴가신청서 또는 휴가신청을 입력하셨네요.\n"
    "날짜를 입력하시거나 언제 휴가를 사용하실지 말씀해주세요.\n"
    "예) 10월 30일 ~ 10월 31일 / 2025-10-30~2025-10-31 / 내일이랑 내일모레"
)
ASK_END_TEXT = "종료일을 알려주세요. 예) 10월 31일 / 2025-10-31 / 내일모레"

# 간단 세션(메모리)
SESSION: dict[str, dict] = {}

def _now_ts():
    from time import time
    return time()

def _get(ip: str):
    return SESSION.get(ip, {})

def _set(ip: str, **kw):
    d = _get(ip)
    d.update(kw)
    d["ts"] = _now_ts()
    SESSION[ip] = d

def _clear(ip: str):
    SESSION.pop(ip, None)

def _expired(ip: str, sec: int = 600) -> bool:
    d = _get(ip)
    return (not d) or (_now_ts() - d.get("ts", 0) > sec)


@app.post("/api/chat")
async def api_chat(req: Request):
    body = await req.json()
    message = (body.get("message") or "").strip()
    if not message:
        return JSONResponse({"error": "message required"}, status_code=400)

    # 0) 내부 지식 검색 먼저
    kb_hit = search_kb(message)
    if kb_hit:
        if kb_hit.get("type") == "qna":
            return {"answer": kb_hit.get("text", "")}
        if kb_hit.get("type") == "page":
            return {"answer": kb_hit.get("html", "")}

    # 0.5) 캘린더 일정 질의 가로채기 (UI/JS 수정 없이 서버에서 HTML 파싱)
    try:
        soup = _read_calendar_dom()
        if soup is not None:
            cal_year, cal_month = _extract_calendar_meta(soup)
            events_by_day = _extract_events_by_day(soup)

            # 오늘 의도
            norm_msg = message.replace(" ", "")
            today_triggers = ["오늘일정", "오늘일정확인", "오늘일정확인하기", "오늘일정보여줘"]
            is_today = any(k in norm_msg for k in today_triggers)

            # 특정 일자 의도(상대/월일)
            m_day_only = re.fullmatch(r"\s*(\d{1,2})\s*일(일정)?(확인하기|확인|보여줘)?\s*", message)
            m_month_day = re.fullmatch(r"\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일(일정)?(확인하기|확인|보여줘)?\s*", message)

            def _render_list(items: list[str]) -> str:
                li = "\n".join([f'<li><span style="color:#e11d48">{re.sub(r"[\\r\\n]+", " ", i)}</span></li>' for i in items])
                return f"<ul>\n{li}\n</ul>"

            if is_today and cal_year and cal_month:
                now = datetime.now()
                if now.year == cal_year and now.month == cal_month:
                    day = now.day
                    items = events_by_day.get(day, [])
                    ymd = f"{cal_year}-{cal_month:02d}-{day:02d}"
                    if items:
                        html = f"오늘( {ymd} ) 일정이에요:<br>" + _render_list(items)
                    else:
                        html = f"오늘( {ymd} ) 등록된 일정이 없습니다."
                    return {"answer": html}
                else:
                    return {"answer": f"캘린더가 {cal_year}년 {cal_month}월로 설정되어 있어 오늘 날짜와 달라요."}

            if m_day_only and cal_year and cal_month:
                day = int(m_day_only.group(1))
                items = events_by_day.get(day, [])
                ymd = f"{cal_year}-{cal_month:02d}-{day:02d}"
                if items:
                    html = f"{ymd} 일정이에요:<br>" + _render_list(items)
                else:
                    html = f"{ymd} 등록된 일정이 없습니다."
                return {"answer": html}

            if m_month_day and cal_year and cal_month:
                mon = int(m_month_day.group(1))
                day = int(m_month_day.group(2))
                if mon != cal_month:
                    return {"answer": f"캘린더가 {cal_year}년 {cal_month}월로 설정되어 있어 {mon}월 일정은 이 화면에 없어요."}
                items = events_by_day.get(day, [])
                ymd = f"{cal_year}-{cal_month:02d}-{day:02d}"
                if items:
                    html = f"{ymd} 일정이에요:<br>" + _render_list(items)
                else:
                    html = f"{ymd} 등록된 일정이 없습니다."
                return {"answer": html}
    except Exception as _cal_err:
        print(f"[CAL] error: {_cal_err}")
        # 실패 시에는 GPT 또는 다음 로직으로 진행

    ip = req.client.host if req.client else "anon"
    if _expired(ip):
        _clear(ip)

    norm = message.replace(" ", "")
    is_vac_intent = any(k in norm for k in ["휴가신청서", "휴가신청", "휴가", "연차", "휴가신청서작성하기"])

    # 트리거 → 반드시 기간을 수집하도록 질문
    if is_vac_intent and "pending" not in _get(ip):
        _set(ip, mode="vacation", pending=None)
        return {"answer": ASK_RANGE_TEXT}

    # 기간 수집 모드
    if _get(ip).get("mode") == "vacation":
        # 범위를 한 번에 준 경우
        s, e = parse_range(message)
        if s and e:
            if e < s:
                s, e = e, s
            try:
                create_vacation_docx(
                    base_dir=str(BASE_DIR),
                    name="오타니",
                    birth="1994년 7월 5일",
                    phone="010-5858-4937",
                    start_dt=s,
                    end_dt=e,
                    applicant="오타니",
                    out_filename="오타니_PM13기(2025-03).docx",
                    course_suffix="PM13기(2025-03)",
                )
                file_name = "오타니_PM13기(2025-03).docx"
                _clear(ip)
                return _build_download_reply(req, file_name)
            except Exception as ex:
                _clear(ip)
                traceback.print_exc()
                return JSONResponse({"error": f"문서 생성 중 오류가 발생했습니다.\n{ex}"}, status_code=500)

        # 단일 날짜만 온 경우 → 시작/종료 순차 수집
        one = parse_single_date(message)
        if one:
            pending = _get(ip).get("pending")
            if pending is None:
                _set(ip, pending=one)
                return {"answer": ASK_END_TEXT}
            else:
                s, e = pending, one
                if e < s:
                    s, e = e, s
                try:
                    create_vacation_docx(
                        base_dir=str(BASE_DIR),
                        name="오타니",
                        birth="1994년 7월 5일",
                        phone="010-5858-4937",
                        start_dt=s,
                        end_dt=e,
                        applicant="오타니",
                        out_filename="오타니_PM13기(2025-03).docx",
                        course_suffix="PM13기(2025-03)",
                    )
                    file_name = "오타니_PM13기(2025-03).docx"
                    _clear(ip)
                    return _build_download_reply(req, file_name)
                except Exception as ex:
                    _clear(ip)
                    traceback.print_exc()
                    return JSONResponse({"error": f"문서 생성 중 오류가 발생했습니다.\n{ex}"}, status_code=500)

        # 인식 불가 → 다시 가이드
        return {"answer": ASK_RANGE_TEXT if _get(ip).get("pending") is None else ASK_END_TEXT}

    # 일반 질의는 GPT
    try:
        resp = client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[
                {"role": "system", "content": "너는 천재IT교육센터의 지니봇이다. 한국어로 간결하고 정확하게 답한다."},
                {"role": "user", "content": message},
            ],
            temperature=0.3,
        )
        return {"answer": resp.choices[0].message.content.strip()}
    except Exception as ex:
        return JSONResponse({"error": f"openai failed: {ex}"}, status_code=500)

# 명시적 정적 리소스 라우트 보강
def _safe_file_response(path: Path) -> FileResponse:
    """
    파일 존재 보장 + 정확한 Content-Type 설정으로 빈응답/거절 이슈 방지.
    존재하지 않으면 안전하게 404 텍스트 응답으로 처리.
    """
    if not path.exists():
        return PlainTextResponse("Not Found", status_code=404)

    ctype, _ = mimetypes.guess_type(str(path))
    return FileResponse(
        path,
        media_type=ctype or "application/octet-stream",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
        },
    )

@app.get("/script.js")
def _static_script():
    path = STATIC_DIR / "script.js"
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return _safe_file_response(path)
    # 안전 바인딩: 인라인 onclick 대비 전역 함수 노출 (UI 파일은 수정하지 않음)
    append = (
        "\n;(() => {\n"
        "  try {\n"
        "    if (typeof window !== 'undefined') {\n"
        "      if (typeof openChatWindow === 'function' && !('openChatWindow' in window)) {\n"
        "        window.openChatWindow = openChatWindow;\n"
        "      }\n"
        "      if (typeof window.openChatWindow !== 'function') {\n"
        "        window.openChatWindow = function(){\n"
        "          const el = document.querySelector('[data-chat-open], .chat-toggle, .chatbot-toggle, .chat-btn, .talk-btn');\n"
        "          if (el && typeof el.click === 'function') el.click();\n"
        "        };\n"
        "      }\n"
        "    }\n"
        "  } catch (_) {}\n"
        "})();\n"
    )
    body = text + append
    return Response(content=body, media_type="application/javascript", headers={
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
    })

@app.get("/style.css")
def _static_css():
    return _safe_file_response(STATIC_DIR / "style.css")

@app.get("/img/{fname:path}")
def _static_img(fname: str):
    return _safe_file_response(STATIC_DIR / "img" / fname)

# 루트 경로로 요청되는 link.png 호환 처리(대소문자 모두 지원)
@app.get("/link.png")
def _static_root_link_png():
    p1 = STATIC_DIR / "img" / "link.png"
    p2 = STATIC_DIR / "img" / "Link.png"
    return _safe_file_response(p1 if p1.exists() else p2)

# 다운로드 파일 전송 전용 라우트 (한글 파일명 포함)
@app.get("/downloads/{file_name:path}")
def _download_file(file_name: str):
    file_path = STATIC_DIR / "downloads" / file_name
    if not file_path.exists():
        return PlainTextResponse("Not Found", status_code=404)
    encoded = quote(file_name)
    return FileResponse(
        file_path,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename=file_name,
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{encoded}",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
        },
    )

# 간편 이동/로그인 브릿지
@app.get("/go")
def go(url: str):
    try:
        target = url.strip()
        if not target:
            return PlainTextResponse("Bad Request", status_code=400)

        u = urlparse(target)
        if not u.scheme:
            # 상대/스킴 없는 경우 http 가정하지 말고 그대로 보여주기
            login_candidates = []
        else:
            base = f"{u.scheme}://{u.netloc}"
            # 보편적인 로그인 경로 추정
            guess_login = base + "/login"
            # 흔한 리다이렉트 파라미터 시도 링크 구성
            params = ["redirect", "next", "returnUrl", "return_url", "continue", "dest", "to", "url"]
            login_candidates = [
                f"{guess_login}?" + urlencode({p: target}) for p in params
            ] + [guess_login]

        # 단순한 안내 HTML (동일 탭/새 탭 선택 제공)
        html = [
            "<!doctype html><meta charset=\"utf-8\">",
            "<title>이동 중…</title>",
            "<style>body{font:14px/1.6 system-ui,apple-system,Segoe UI,Roboto,sans-serif;padding:24px}a.btn{display:inline-block;margin:6px 6px 0 0;padding:8px 12px;border-radius:8px;background:#111;color:#fff;text-decoration:none} .hint{color:#666;margin-top:10px}</style>",
            f"<h3>자료 페이지로 이동합니다</h3>",
            f"<p>대상 URL: <code>{target}</code></p>",
            f"<p><a class=\"btn\" href=\"{target}\" target=\"_self\" rel=\"noopener\">바로 이동</a>",
            f"<a class=\"btn\" href=\"{target}\" target=\"_blank\" rel=\"noopener\">새 탭으로</a></p>",
        ]
        if login_candidates:
            html.append("<p class=\"hint\">로그인이 필요한 경우 아래 로그인 경유 링크도 시도해보세요.</p>")
            html.append("<ul>")
            for lc in login_candidates:
                html.append(f"<li><a href=\"{lc}\">{lc}</a></li>")
            html.append("</ul>")

        return Response("\n".join(html), media_type="text/html; charset=utf-8")
    except Exception as e:
        return PlainTextResponse(f"go error: {e}", status_code=500)

# 별칭/오경로 대응
@app.get("/assets/script.js")
def _alias_assets_script():
    return _static_script()

@app.get("/chat-bot/script.js")
def _alias_chatbot_script():
    return _static_script()

@app.get("/assets/link.png")
def _alias_assets_link():
    return _static_root_link_png()

@app.get("/chat-bot/img/link.png")
def _alias_chatbot_link():
    return _static_root_link_png()

# 선택: 파비콘 204 응답(로그 노이즈 방지)
@app.get("/favicon.ico")
def _favicon():
    return Response(status_code=204)

# ✅ 루트 정적 사이트는 '가장 마지막'에 마운트 (명시 라우트가 먼저 먹히도록)
app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="site")

if __name__ == "__main__":
    import uvicorn
    # 개발 중 빈 응답이 보이면 reload=False로 테스트 권장
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
