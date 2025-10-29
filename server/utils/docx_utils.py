import os, re, glob
from datetime import datetime, timedelta
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Pt

# 우선 정확 파일명
EXACT_TEMPLATE_NAME = "20251027_113456_2025-XX-XX_이름_PM13기(2025-03)_휴가신청서.docx"

def _find_template(base_dir: str) -> str:
    """chat-bot 우선, 없으면 프로젝트 전체에서 *휴가신청서*.docx 최신 파일 탐색"""
    exact = os.path.join(base_dir, "chat-bot", EXACT_TEMPLATE_NAME)
    if os.path.exists(exact):
        return exact
    # chat-bot 내부 먼저
    candidates = glob.glob(os.path.join(base_dir, "chat-bot", "**", "*휴가신청서*.docx"), recursive=True)
    # 프로젝트 전체 보강
    candidates += glob.glob(os.path.join(base_dir, "**", "*휴가신청서*.docx"), recursive=True)
    if not candidates:
        raise FileNotFoundError(f"워드 템플릿을 찾지 못했습니다: {exact} 또는 *휴가신청서*.docx")
    candidates.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return candidates[0]

# ───────────── 기간 파싱 ─────────────
def parse_range(message: str, today: datetime | None = None):
    """범위를 인식하면 (start,end) 반환. 없으면 (None,None)"""
    if today is None:
        today = datetime.now()
    msg = message.replace(" ", "")

    # 10월30일~10월31일 / 10월30일-10월31일
    m = re.search(r'(\d{1,2})월(\d{1,2})일[~\-](\d{1,2})월(\d{1,2})일', msg)
    if m:
        y = today.year
        m1, d1, m2, d2 = map(int, m.groups())
        return datetime(y, m1, d1), datetime(y, m2, d2)

    # YYYYMMDD ~ YYYYMMDD
    m = re.search(r'(\d{8})[~\-](\d{8})', msg)
    if m:
        s = datetime.strptime(m.group(1), "%Y%m%d")
        e = datetime.strptime(m.group(2), "%Y%m%d")
        return s, e

    # YYYY-MM-DD ~ YYYY-MM-DD
    m = re.search(r'(\d{4}-\d{2}-\d{2})[~\-](\d{4}-\d{2}-\d{2})', msg)
    if m:
        s = datetime.strptime(m.group(1), "%Y-%m-%d")
        e = datetime.strptime(m.group(2), "%Y-%m-%d")
        return s, e

    # 내일이랑내일모레 / 내일내일모레
    if ("내일이랑내일모레" in msg) or ("내일내일모레" in msg):
        s = today + timedelta(days=1)
        e = today + timedelta(days=2)
        return s, e

    return None, None

def parse_single_date(message: str, today: datetime | None = None):
    """단일 날짜(내일/모레/내일모레, YYYYMMDD, YYYY-MM-DD, MM월DD일) 인식"""
    if today is None:
        today = datetime.now()
    msg = message.replace(" ", "")

    if "내일모레" in msg:
        return today + timedelta(days=2)
    if "내일" in msg:
        return today + timedelta(days=1)
    if "모레" in msg:
        return today + timedelta(days=2)

    m = re.search(r'(\d{8})$', msg)
    if m:
        return datetime.strptime(m.group(1), "%Y%m%d")

    m = re.search(r'(\d{4}-\d{2}-\d{2})$', msg)
    if m:
        return datetime.strptime(m.group(1), "%Y-%m-%d")

    m = re.search(r'(\d{1,2})월(\d{1,2})일$', msg)
    if m:
        y = today.year
        mm, dd = map(int, m.groups())
        return datetime(y, mm, dd)

    return None

# ───────────── Word 주입(맑은 고딕) ─────────────
def _apply_malgun_center(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in paragraph.runs:
        rfont = run.font
        rfont.name = "Malgun Gothic"
        # 한글 글꼴 지정
        run._element.rPr.rFonts.set(qn('w:eastAsia'), "Malgun Gothic")
        rfont.size = Pt(11)

# ===== 추가: 하단 설명 셀 블록 작성 유틸 =====
FIXED_TOP_LINE_1 = "위 본인은 천재교육 IT교육센터에서 훈련을 받던 중 휴가를 신청합니다."
FIXED_TOP_LINE_2 = "*국민내일배움카드 운영규정 제 34조 휴가 규정 (조항. 소정훈련시간이 700시간 이상이고 전체 훈련기간이 월력 상 5개월 16일 이상인 경에는 전체 훈련기간을 6개월로 보고 월 1일 휴가를 부여할 수 있다)에 따라 해당 휴가 일자는 출석 인정일수를 적용하여 훈련을 받은 것으로 본다."
FIXED_DATE_TEXT = "2025년 10월 21일"  # ★절대 변경 금지★

def _set_paragraph_malgun_center(p):
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in p.runs:
        r.font.name = "Malgun Gothic"
        r.font.size = Pt(11)
        if r._element.rPr is not None and r._element.rPr.rFonts is not None:
            r._element.rPr.rFonts.set(qn('w:eastAsia'), "Malgun Gothic")

def _find_bottom_notice_cell(doc: Document):
    """
    표들 중 '운영규정 제 34조 휴가 규정' 문구가 들어있는 셀을 찾아 반환. 없으면 마지막 표의 마지막 셀.
    """
    key = "운영규정제34조휴가규정"
    for tbl in doc.tables:
        for row in tbl.rows:
            for cell in row.cells:
                norm = (cell.text or "").replace(" ", "").replace("\u200b", "")
                if key in norm:
                    return cell
    if doc.tables:
        last_tbl = doc.tables[-1]
        try:
            return last_tbl.rows[-1].cells[-1]
        except Exception:
            return None
    return None

def write_bottom_block_into_cell(cell, applicant_name: str):
    """
    지정된 셀 내부를 '고정 문구 2줄 + 빈 줄 + 날짜 + 빈 줄 2개 + 신청자 라인' 구조로 재작성.
    모두 맑은고딕 11pt, 가운데 정렬.
    """
    # 셀 초기화
    cell.text = ""

    # 1) 고정 문구 2줄
    p1 = cell.add_paragraph(FIXED_TOP_LINE_1)
    _set_paragraph_malgun_center(p1)

    p2 = cell.add_paragraph(FIXED_TOP_LINE_2)
    _set_paragraph_malgun_center(p2)

    # 2) 빈 줄
    p_blank1 = cell.add_paragraph("")
    _set_paragraph_malgun_center(p_blank1)

    # 3) 고정 날짜
    p_date = cell.add_paragraph(FIXED_DATE_TEXT)
    _set_paragraph_malgun_center(p_date)

    # 4) 빈 줄 2개
    p_blank2 = cell.add_paragraph("")
    _set_paragraph_malgun_center(p_blank2)
    p_blank3 = cell.add_paragraph("")
    _set_paragraph_malgun_center(p_blank3)

    # 5) 신청자 라인
    line = f"신    청     자 :   {applicant_name}  (인)"
    p_app = cell.add_paragraph(line)
    _set_paragraph_malgun_center(p_app)

def _set_cell_text_malgun(cell, text: str):
    cell.text = ""
    p = cell.paragraphs[0]
    p.add_run(str(text))
    _apply_malgun_center(p)

# ───────────── 하단 신청자 라인 구성 헬퍼 ─────────────
def _set_run_font_ko(run):
    f = run.font
    f.name = "Malgun Gothic"
    f.size = Pt(11)
    # 동아시아 폰트 지정
    if run._element.rPr is not None:
        rFonts = run._element.rPr.rFonts
        if rFonts is not None:
            rFonts.set(qn('w:eastAsia'), "Malgun Gothic")

def _new_center_run(p, text: str):
    r = p.add_run(text)
    r.font.name = "Malgun Gothic"
    r.font.size = Pt(11)
    if r._element.rPr is not None and r._element.rPr.rFonts is not None:
        r._element.rPr.rFonts.set(qn('w:eastAsia'), "Malgun Gothic")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    return r

# ===== 고정 문구 2줄 보장 =====
FIXED_LINE_1 = "위 본인은 천재교육 IT교육센터에서 훈련을 받던 중 휴가를 신청합니다. "
FIXED_LINE_2 = "*국민내일배움카드 운영규정 제 34조 휴가 규정 (조항. 소정훈련시간이 700시간 이상이고 전체 훈련기간이 월력 상 5개월 16일 이상인 경에는 전체 훈련기간을 6개월로 보고 월 1일 휴가를 부여할 수 있다)에 따라 해당 휴가 일자는 출석 인정일수를 적용하여 훈련을 받은 것으로 본다."

def _ensure_fixed_notice_block(doc: Document):
    has1 = any(FIXED_LINE_1.strip() in (p.text or "") for p in doc.paragraphs)
    has2 = any(FIXED_LINE_2.strip() in (p.text or "") for p in doc.paragraphs)

    # 날짜 줄 찾기 (삽입 위치 기준)
    date_idx = None
    pat_date = re.compile(r'^\s*\d{4}년\s*\d{1,2}월\s*\d{1,2}일\s*$')
    for i, p in enumerate(doc.paragraphs):
        if pat_date.match(p.text.strip()) or p.text.strip() == "2025년 10월 21일":
            date_idx = i
            break

    if has1 and has2:
        # 있으면 폰트/정렬 정돈만
        for p in doc.paragraphs:
            if (FIXED_LINE_1.strip() in p.text) or (FIXED_LINE_2.strip() in p.text):
                _apply_malgun_center(p)
        return

    # 없으면 날짜줄 바로 위에 삽입, 날짜줄 없으면 문서 끝에 추가
    target_p = doc.paragraphs[date_idx] if date_idx is not None else doc.add_paragraph("")
    p2 = target_p.insert_paragraph_before(FIXED_LINE_2)
    _apply_malgun_center(p2)
    p1 = target_p.insert_paragraph_before(FIXED_LINE_1)
    _apply_malgun_center(p1)

def _is_applicant_line(text: str) -> bool:
    t = re.sub(r'\s+', '', (text or ''))
    return ('신청자' in t) and ('(인)' in t)

def _rebuild_line_paragraph(p, name: str):
    p.text = ''
    _new_center_run(p, '신   청   자   :   ')
    _new_center_run(p, name)
    _new_center_run(p, '   (인)')

def _rebuild_applicant_line(doc: Document, name: str) -> bool:
    # 1) 문서 바디 문단 검사
    for p in doc.paragraphs:
        if _is_applicant_line(p.text):
            _rebuild_line_paragraph(p, name)
            return True
    # 2) 테이블 내부 문단 검사
    for tbl in doc.tables:
        for row in tbl.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    if _is_applicant_line(p.text):
                        _rebuild_line_paragraph(p, name)
                        return True
    return False

def _set_fixed_date_line(doc: Document, fixed_text: str = '2025년 10월 21일') -> bool:
    pat = re.compile(r'^\s*\d{4}년\s*\d{1,2}월\s*\d{1,2}일\s*$')
    for p in doc.paragraphs:
        if pat.match(p.text.strip()) or p.text.strip() == '2025년 10월 21일':
            p.text = fixed_text
            _apply_malgun_center(p)
            return True
    # 없으면 새로 추가
    p = doc.add_paragraph('')
    p.text = fixed_text
    _apply_malgun_center(p)
    return True

def fill_table_fields(doc: Document, mapping: dict):
    def norm(s): return re.sub(r'\s+', '', s or "")
    for table in doc.tables:
        for r in table.rows:
            for ci, cell in enumerate(r.cells):
                left = norm(cell.text)
                for key, val in mapping.items():
                    if key in left and ci + 1 < len(r.cells):
                        _set_cell_text_malgun(r.cells[ci+1], val)
    return doc

def create_vacation_docx(
    base_dir: str,
    name: str,
    birth: str,
    phone: str,
    start_dt: datetime,
    end_dt: datetime,
    applicant: str,
    out_filename: str = "오타니_PM13기(2025-03).docx",
    course_suffix: str = "PM13기(2025-03)",
) -> str:
    tpl = _find_template(base_dir)
    # 기간은 YYYY-MM-DD ~ YYYY-MM-DD 형식으로 고정
    period_text = f"{start_dt:%Y-%m-%d} ~ {end_dt:%Y-%m-%d}"

    doc = Document(tpl)
    mapping = {
        "이름": name, "성명": name,
        "생년월일": birth,
        "연락처": phone,
        "기간": period_text,
    }
    fill_table_fields(doc, mapping)

    # ▼ 하단 고정 블록을 표의 해당 셀 안에 중앙정렬로 삽입
    bottom_cell = _find_bottom_notice_cell(doc)
    if bottom_cell is not None:
        write_bottom_block_into_cell(bottom_cell, applicant)
    else:
        # 셀을 못 찾으면(예외 템플릿) - 문서 말미에 같은 내용 삽입
        p1 = doc.add_paragraph(FIXED_TOP_LINE_1); _set_paragraph_malgun_center(p1)
        p2 = doc.add_paragraph(FIXED_TOP_LINE_2); _set_paragraph_malgun_center(p2)
        pb = doc.add_paragraph(""); _set_paragraph_malgun_center(pb)
        p_date = doc.add_paragraph(FIXED_DATE_TEXT); _set_paragraph_malgun_center(p_date)
        pb2 = doc.add_paragraph(""); _set_paragraph_malgun_center(pb2)
        pb3 = doc.add_paragraph(""); _set_paragraph_malgun_center(pb3)
        p_app = doc.add_paragraph(f"신    청     자 :   {applicant}  (인)"); _set_paragraph_malgun_center(p_app)

    # 저장 경로: Downloads 폴더
    downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")
    os.makedirs(downloads_dir, exist_ok=True)
    out_path = os.path.join(downloads_dir, out_filename if out_filename.endswith(".docx") else out_filename + ".docx")
    doc.save(out_path)
    return out_path


