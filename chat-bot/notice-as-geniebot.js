(function(){
  const PATCH_ATTR = 'data-gb-notice-patched';
  const GENIE_NAME = '지니봇';
  const GENIE_AVATAR = './img/icon2.png';
  // 안내 문구 시작 부분(현 프로젝트와 동일하게 앞머리만 매칭)
  const NOTICE_PREFIX = '입력하신 내용에 부적절한 표현';

  // 안내 말풍선 후보 찾기
  function findNoticeNodes(root=document){
    const all = Array.from(root.querySelectorAll('div, p, section, li'));
    return all.filter(el=>{
      if (!el || el.nodeType!==1) return false;
      if (el.getAttribute(PATCH_ATTR)==='1') return false;
      const t = (el.textContent||'').trim();
      return t.startsWith(NOTICE_PREFIX) && t.length>NOTICE_PREFIX.length;
    });
  }

  // 지니봇 형태의 DOM 생성
  function buildGenieBubble(text){
    const row = document.createElement('div'); row.className='ngb-row'; row.setAttribute(PATCH_ATTR,'1');

    const avatar = document.createElement('img');
    avatar.className='ngb-avatar'; avatar.src=GENIE_AVATAR; avatar.alt=GENIE_NAME;

    const bubble = document.createElement('div'); bubble.className='ngb-bubble';
    const name = document.createElement('div'); name.className='ngb-name'; name.textContent=GENIE_NAME;
    const body = document.createElement('div'); body.textContent=text;

    bubble.appendChild(name); bubble.appendChild(body);
    row.appendChild(avatar); row.appendChild(bubble);
    return row;
  }

  // 안내 노드를 지니봇 포맷으로 교체(비파괴: 원문은 숨김)
  function patchNotice(el){
    if (!el || el.getAttribute(PATCH_ATTR)==='1') return;

    const text = (el.textContent||'').trim();
    const parent = el.parentElement || document.body;
    const genie = buildGenieBubble(text);

    // 안내문 바로 뒤에 삽입
    if (el.nextSibling) parent.insertBefore(genie, el.nextSibling);
    else parent.appendChild(genie);

    // 원본은 숨기되 접근성 배려
    el.classList.add('ngb-hidden');
    el.setAttribute('aria-hidden','true');
    el.setAttribute(PATCH_ATTR,'1');
  }

  // 초기/추가 렌더 모두 처리
  function scan(root=document){ findNoticeNodes(root).forEach(patchNotice); }

  function bootstrap(){
    scan();
    const mo = new MutationObserver(muts=>{
      muts.forEach(m=>{
        m.addedNodes.forEach(n=>{
          if (n.nodeType!==1) return;
          // 추가된 노드 자체 또는 하위에서 안내 문구 탐지
          if (findNoticeNodes(n).length) scan(n);
        });
      });
    });
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }

  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();


