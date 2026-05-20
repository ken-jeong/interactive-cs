(() => {
  'use strict';

  // [id, label, fullLabelOrNull, iconPaths, [[path, title, desc], ...]]
  const CATEGORIES = [
    ['algorithms', '알고리즘', null,
      '<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.1 6.7L10.7 16.1M16.9 6.7L13.3 16.1M7.2 6h9.6"/>',
      [
        ['algorithms/bellman-ford-and-dijkstra.html', '벨만-포드 & 다익스트라 · RIP & OSPF', '최단 경로 탐색 원리와 라우팅 프로토콜(RIP · OSPF) 적용 예시'],
        ['algorithms/floyd_warshall.html', 'Floyd-Warshall', '경유지 K를 거쳐 최단 거리를 갱신하는 과정'],
        ['algorithms/prim-and-kruskal.html', 'MST · Kruskal & Prim', '최소 신장 트리를 만드는 두 탐욕 알고리즘 비교'],
        ['algorithms/residual_network.html', '잔여 네트워크 & 증가 경로', '역방향 간선으로 유량을 되돌려 최대 유량을 찾는 원리']
      ]
    ],
    ['operating-systems', '운영체제', null,
      '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
      [
        ['operating-systems/critical_section.html', 'CRITICAL_SECTION', '프로세스 내 스레드의 상호 배제와 재진입'],
        ['operating-systems/event.html', 'Event', 'Manual-Reset과 Auto-Reset의 신호 전달 비교'],
        ['operating-systems/monitor_message_passing.html', 'Monitor & Message Passing', '조건 대기열 기반 모니터와 채널 메시지 통신 비교'],
        ['operating-systems/producer_consumer_interactive.html', 'Producer & Consumer', '유한 버퍼와 세마포어 e · s · n 단계별 동작']
      ]
    ],
    ['system-programming', '시스템', '시스템 프로그래밍',
      '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7.5 10l3 2.5-3 2.5M13 15h3.5"/>',
      [
        ['system-programming/mutex.html', 'pthread_mutex', '뮤텍스 소유권, 재귀 잠금과 대기 큐'],
        ['system-programming/cond.html', 'pthread_cond', '조건 변수 대기, 신호와 뮤텍스 재획득'],
        ['system-programming/rwlock.html', 'pthread_rwlock', '읽기 공유 잠금과 쓰기 독점 잠금'],
        ['system-programming/semaphore.html', 'sem', '세마포어 카운트로 동시 접근 수 제한']
      ]
    ],
    ['networks', '네트워크', null,
      '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/>',
      [
        ['networks/tcp.html', 'TCP · Seq·ACK와 연결 관리', '바이트 순서 번호, 누적 ACK, 연결 수립과 종료'],
        ['networks/tcp-error-control.html', 'TCP 오류 제어', '손실·손상·중복 복구와 빠른 재전송'],
        ['networks/tcp-flow-control.html', 'TCP 흐름 제어', '수신 버퍼 사용량과 rwnd에 따른 전송 조절'],
        ['networks/tcp-congestion-control.html', 'TCP 혼잡 제어', 'Reno의 Slow Start, 혼잡 회피, 빠른 회복'],
        ['networks/udp.html', 'UDP · 데이터그램 전송', '연결 수립 없는 독립 전송과 손실·순서 뒤바뀜'],
        ['networks/reliable-transfer.html', 'RDT · 신뢰적 데이터 전송', '오류와 손실에 대응하는 RDT 1.0~3.0의 발전'],
        ['networks/arq.html', 'ARQ · S&W · GBN · SR', '손실 시 재전송 범위와 수신 버퍼 차이 비교']
      ]
    ]
  ].map(([id, label, fullLabel, icon, items]) => ({
    id,
    label,
    fullLabel: fullLabel || label,
    icon,
    items: items.map(([path, title, desc]) => ({ path, title, desc }))
  }));

  const HOME_ICON =
    '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5"/><path d="M10 20.5v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5.5"/>';

  function makeDockItem(tag, tabId, label, ariaLabel, iconPaths) {
    const el = document.createElement(tag);
    el.className = 'pill-dock-item';
    el.dataset.tab = tabId;
    el.setAttribute('aria-label', ariaLabel);
    el.innerHTML =
      '<svg class="pill-dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      iconPaths + '</svg>';
    const span = document.createElement('span');
    span.className = 'pill-dock-label';
    span.textContent = label;
    el.appendChild(span);
    return el;
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function init() {
    if (document.querySelector('.pill-dock-wrap')) return;

    const isHome = document.body.classList.contains('home');
    const pathname = window.location.pathname;
    const currentCategory = isHome ? null : (
      CATEGORIES.find((cat) => cat.items.some((item) => pathname.endsWith('/' + item.path))) ||
      CATEGORIES.find((cat) => pathname.includes('/' + cat.id + '/'))
    );
    const currentTabId = currentCategory?.id || 'home';

    const wrap = makeEl('div', 'pill-dock-wrap');

    let sheet = null;
    if (!isHome) {
      sheet = makeEl('div', 'pill-dock-sheet');
      sheet.id = 'pill-dock-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-label', '주제 목록');
      sheet.hidden = true;
      wrap.appendChild(sheet);
    }

    const nav = makeEl('nav', 'pill-dock');
    nav.setAttribute('aria-label', '카테고리 탐색');

    const track = makeEl('div', 'pill-dock-track');
    const tabs = new Map();

    const homeEl = makeDockItem(isHome ? 'button' : 'a', 'home', '홈', isHome ? '홈 · 전체 보기' : '홈으로 이동', HOME_ICON);
    if (isHome) homeEl.type = 'button';
    else homeEl.href = '../index.html';
    track.appendChild(homeEl);
    tabs.set('home', homeEl);

    for (const cat of CATEGORIES) {
      const btn = makeDockItem('button', cat.id, cat.label, cat.fullLabel, cat.icon);
      btn.type = 'button';
      if (!isHome) {
        btn.setAttribute('aria-haspopup', 'true');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', 'pill-dock-sheet');
        if (cat.id === currentTabId) btn.classList.add('is-current-cat');
      }
      track.appendChild(btn);
      tabs.set(cat.id, btn);
    }

    nav.appendChild(track);
    wrap.appendChild(nav);
    document.body.appendChild(wrap);

    function setVisualActive(tabId) {
      for (const [id, el] of tabs) {
        const isActive = id === tabId;
        el.classList.toggle('is-active', isActive);
        if (isHome) {
          if (isActive) el.setAttribute('aria-current', 'page');
          else el.removeAttribute('aria-current');
        }
      }
    }

    if (isHome) {
      const sections = document.querySelectorAll('main section[data-category]');

      function applyHomeFilter(tabId) {
        for (const section of sections) {
          section.hidden = tabId !== 'home' && section.dataset.category !== tabId;
        }
        setVisualActive(tabId);
      }

      for (const [id, el] of tabs) {
        el.addEventListener('click', () => {
          applyHomeFilter(id);
          const hash = id === 'home' ? '' : '#' + id;
          if (window.location.hash !== hash) {
            history.pushState({ category: id }, '', hash || window.location.pathname + window.location.search);
          }
          if (window.scrollY > 32) window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      const syncHomeFilter = () => {
        const hash = window.location.hash.slice(1);
        applyHomeFilter(tabs.has(hash) ? hash : 'home');
      };
      window.addEventListener('hashchange', syncHomeFilter);
      window.addEventListener('popstate', syncHomeFilter);
      syncHomeFilter();
    } else {
      let openTrigger = null;

      function renderSheet(cat) {
        const header = makeEl('div', 'pill-dock-sheet-header');
        const title = makeEl('div', 'pill-dock-sheet-title');
        title.append(makeEl('span', '', cat.fullLabel), makeEl('span', 'pill-dock-count', String(cat.items.length)));
        const allLink = makeEl('a', 'pill-dock-all-link', '목록 보기');
        allLink.href = '../index.html#' + cat.id;
        header.append(title, allLink);

        const list = makeEl('div', 'pill-dock-topic-list');
        for (const item of cat.items) {
          const isCurrent = pathname.endsWith('/' + item.path);
          const link = makeEl('a', 'pill-dock-topic' + (isCurrent ? ' is-current' : ''));
          link.href = '../' + item.path;
          if (isCurrent) link.setAttribute('aria-current', 'page');

          const body = makeEl('span', 'pill-dock-topic-body');
          body.append(makeEl('strong', '', item.title), makeEl('span', '', item.desc));
          const tail = isCurrent
            ? makeEl('span', 'pill-dock-current-badge', '현재')
            : makeEl('span', 'pill-dock-topic-arrow', '→');
          if (!isCurrent) tail.setAttribute('aria-hidden', 'true');

          link.append(body, tail);
          list.appendChild(link);
        }

        sheet.replaceChildren(header, list);
      }

      function closeSheet(restoreFocus) {
        openTrigger.setAttribute('aria-expanded', 'false');
        if (restoreFocus) openTrigger.focus();
        openTrigger = null;
        sheet.classList.remove('is-open');
        sheet.hidden = true;
        setVisualActive(currentTabId);
      }

      for (const cat of CATEGORIES) {
        const trigger = tabs.get(cat.id);
        trigger.addEventListener('click', () => {
          if (openTrigger === trigger) {
            closeSheet(false);
            return;
          }
          openTrigger?.setAttribute('aria-expanded', 'false');
          openTrigger = trigger;
          trigger.setAttribute('aria-expanded', 'true');
          renderSheet(cat);
          sheet.hidden = false;
          sheet.querySelector('.is-current')?.scrollIntoView({ block: 'nearest' });
          requestAnimationFrame(() => {
            if (openTrigger === trigger) sheet.classList.add('is-open');
          });
          setVisualActive(cat.id);
        });
      }

      document.addEventListener('pointerdown', (e) => {
        if (openTrigger && !wrap.contains(e.target)) closeSheet(false);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && openTrigger) {
          e.preventDefault();
          closeSheet(true);
        }
      });

      setVisualActive(currentTabId);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
