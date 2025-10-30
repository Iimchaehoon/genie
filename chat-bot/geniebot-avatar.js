(function () {
  // ----- 설정 -----
  const CHAT_LIST_SELECTOR = '#chat-list';     // 메시지 리스트 컨테이너
  const GENIE_NAME = '지니봇';
  const GENIE_AVATAR_SRC = './img/icon2.png';  // 첨부 경로
  const PATCH_ATTR = 'data-gb-patched';

  // ----- 유틸 -----
  const isElement = (n) => n && n.nodeType === 1;
  const $ = (sel, root = document) => root.querySelector(sel);

  function findChatList() {
    return document.querySelector(CHAT_LIST_SELECTOR);
  }

  // 지니봇 메시지 판단 규칙:
  // 1) 요소에 data-sender="bot" 또는 data-role="bot" 속성이 있거나
  // 2) 내부에 "지니봇" 라벨(굵은 이름/닉네임)이 포함되어 있거나
  // 3) 클래스 이름에 bot 유사 키워드 포함 (msg.bot, message-bot 등)
  function isGenieMessage(el) {
    if (!isElement(el)) return false;
    const ds = el.dataset || {};
    const hasSenderBot = /bot/i.test(ds.sender || '') || /bot/i.test(ds.role || '');
    const hasClassBot = /bot/i.test(el.className || '');

    if (hasSenderBot || hasClassBot) return true;

    // 이름 라벨을 찾는다(굵은 텍스트, .name, strong 등)
    const nameLike = el.querySelector('.name, strong, b, .sender, .author');
    if (nameLike && (nameLike.textContent || '').trim() === GENIE_NAME) return true;

    // 혹시 말풍선 최상단에 "지니봇" 텍스트만 있는 형태도 허용
    const firstChildText = (el.textContent || '').trim().split('\n')[0].trim();
    if (firstChildText.startsWith(GENIE_NAME)) return true;

    return false;
  }

  // 이미 패치했는지 확인
  function alreadyPatched(el) {
    return el.getAttribute(PATCH_ATTR) === '1' || el.closest(`[${PATCH_ATTR}="1"]`);
  }

  // 아바타 + 말풍선 래핑 (비파괴: 기존 노드 재배치만)
  function patchGenieBubble(bubbleEl) {
    if (!isElement(bubbleEl) || alreadyPatched(bubbleEl)) return;

    // 말풍선으로 보이는 상자: 외곽 div 또는 p 등
    // 가장 바깥 메시지 컨테이너를 row로 감싼다
    const row = document.createElement('div');
    row.className = 'gb-row';
    row.setAttribute(PATCH_ATTR, '1');

    // 아바타
    const avatar = document.createElement('img');
    avatar.className = 'gb-avatar';
    avatar.src = GENIE_AVATAR_SRC;
    avatar.alt = GENIE_NAME;

    // 말풍선 래퍼 (기존 스타일 보존)
    const wrap = document.createElement('div');
    wrap.className = 'gb-bubble-wrap';

    // bubbleEl을 wrap 안으로 이동
    const parent = bubbleEl.parentNode;
    if (!parent) return;
    parent.insertBefore(row, bubbleEl);
    wrap.appendChild(bubbleEl);
    row.appendChild(avatar);
    row.appendChild(wrap);

    // 바로 뒤 타임스탬프가 있다면 들여쓰기 정렬 보정
    const next = row.nextElementSibling;
    if (next && /time|timestamp/i.test(next.className || '')) {
      next.classList.add('gb-timestamp-indent');
    }
  }

  // 후보 메시지 엘리먼트 수집 규칙
  function collectMessageCandidates(root) {
    // 프로젝트마다 클래스가 다르므로, 보편적인 후보를 넓게 잡고 필터링
    const candidates = Array.from(
      root.querySelectorAll(
        [
          '.msg', '.message', '.bubble', '.chat-bubble', '.chat-item',
          '.bot', '.assistant', '.agent'
        ].join(',')
      )
    );

    // 지니봇 메시지로 좁히기
    return candidates.filter(isGenieMessage);
  }

  // 초기 스캔
  function initialScan(listEl) {
    collectMessageCandidates(listEl).forEach(patchGenieBubble);
  }

  // 변경 감지
  function observe(listEl) {
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (!isElement(n)) return;
          // 추가된 노드 자체 또는 그 하위에서 지니봇 말풍선을 찾는다
          if (isGenieMessage(n)) {
            patchGenieBubble(n);
          } else {
            collectMessageCandidates(n).forEach(patchGenieBubble);
          }
        });
      }
    });

    mo.observe(listEl, { childList: true, subtree: true });
  }

  // 부트스트랩
  function bootstrap() {
    const list = findChatList();
    if (!list) return; // 기존 UI를 건드리지 않음
    initialScan(list);
    observe(list);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();


