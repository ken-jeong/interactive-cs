(() => {
  'use strict';

  const CATEGORIES = [
    {
      id: 'algorithms',
      label: '알고리즘',
      fullLabel: '알고리즘',
      icon: '<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.1 6.7L10.7 16.1M16.9 6.7L13.3 16.1M7.2 6h9.6"/>',
      items: [
        {
          path: 'algorithms/bellman-ford-and-dijkstra.html',
          title: '벨만-포드 & 다익스트라 · RIP & OSPF',
          desc: '최단 경로 탐색 원리와 라우팅 프로토콜(RIP · OSPF) 적용 예시'
        },
        {
          path: 'algorithms/floyd_warshall.html',
          title: 'Floyd-Warshall',
          desc: '경유지 K를 거쳐 최단 거리를 갱신하는 과정'
        },
        {
          path: 'algorithms/prim-and-kruskal.html',
          title: 'MST · Kruskal & Prim',
          desc: '최소 신장 트리를 만드는 두 탐욕 알고리즘 비교'
        },
        {
          path: 'algorithms/residual_network.html',
          title: '잔여 네트워크 & 증가 경로',
          desc: '역방향 간선으로 유량을 되돌려 최대 유량을 찾는 원리'
        }
      ]
    },
    {
      id: 'operating-systems',
      label: '운영체제',
      fullLabel: '운영체제',
      icon: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
      items: [
        {
          path: 'operating-systems/critical_section.html',
          title: 'CRITICAL_SECTION',
          desc: '프로세스 내 스레드의 상호 배제와 재진입'
        },
        {
          path: 'operating-systems/event.html',
          title: 'Event',
          desc: 'Manual-Reset과 Auto-Reset의 신호 전달 비교'
        },
        {
          path: 'operating-systems/monitor_message_passing.html',
          title: 'Monitor & Message Passing',
          desc: '조건 대기열 기반 모니터와 채널 메시지 통신 비교'
        },
        {
          path: 'operating-systems/producer_consumer_interactive.html',
          title: 'Producer & Consumer',
          desc: '유한 버퍼와 세마포어 e · s · n 단계별 동작'
        }
      ]
    },
    {
      id: 'system-programming',
      label: '시스템',
      fullLabel: '시스템 프로그래밍',
      icon: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7.5 10l3 2.5-3 2.5M13 15h3.5"/>',
      items: [
        {
          path: 'system-programming/mutex.html',
          title: 'pthread_mutex',
          desc: '뮤텍스 소유권, 재귀 잠금과 대기 큐'
        },
        {
          path: 'system-programming/cond.html',
          title: 'pthread_cond',
          desc: '조건 변수 대기, 신호와 뮤텍스 재획득'
        },
        {
          path: 'system-programming/rwlock.html',
          title: 'pthread_rwlock',
          desc: '읽기 공유 잠금과 쓰기 독점 잠금'
        },
        {
          path: 'system-programming/semaphore.html',
          title: 'sem',
          desc: '세마포어 카운트로 동시 접근 수 제한'
        }
      ]
    },
    {
      id: 'networks',
      label: '네트워크',
      fullLabel: '네트워크',
      icon: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/>',
      items: [
        {
          path: 'networks/tcp.html',
          title: 'TCP · Seq·ACK와 연결 관리',
          desc: '바이트 순서 번호, 누적 ACK, 연결 수립과 종료'
        },
        {
          path: 'networks/tcp-error-control.html',
          title: 'TCP 오류 제어',
          desc: '손실·손상·중복 복구와 빠른 재전송'
        },
        {
          path: 'networks/tcp-flow-control.html',
          title: 'TCP 흐름 제어',
          desc: '수신 버퍼 사용량과 rwnd에 따른 전송 조절'
        },
        {
          path: 'networks/tcp-congestion-control.html',
          title: 'TCP 혼잡 제어',
          desc: 'Reno의 Slow Start, 혼잡 회피, 빠른 회복'
        },
        {
          path: 'networks/udp.html',
          title: 'UDP · 데이터그램 전송',
          desc: '연결 수립 없는 독립 전송과 손실·순서 뒤바뀜'
        },
        {
          path: 'networks/reliable-transfer.html',
          title: 'RDT · 신뢰적 데이터 전송',
          desc: '오류와 손실에 대응하는 RDT 1.0~3.0의 발전'
        },
        {
          path: 'networks/arq.html',
          title: 'ARQ · S&W · GBN · SR',
          desc: '손실 시 재전송 범위와 수신 버퍼 차이 비교'
        }
      ]
    }
  ];

  const HOME_ICON =
    '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5"/><path d="M10 20.5v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5.5"/>';

  function makeIcon(paths) {
    return (
      '<svg class="pill-dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      '</svg>'
    );
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

    const wrap = document.createElement('div');
    wrap.className = 'pill-dock-wrap';

    let sheet = null;
    if (!isHome) {
      sheet = document.createElement('div');
      sheet.className = 'pill-dock-sheet';
      sheet.id = 'pill-dock-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-label', '주제 목록');
      sheet.hidden = true;
      wrap.appendChild(sheet);
    }

    const nav = document.createElement('nav');
    nav.className = 'pill-dock';
    nav.setAttribute('aria-label', '카테고리 탐색');

    const track = document.createElement('div');
    track.className = 'pill-dock-track';

    const indicator = document.createElement('div');
    indicator.className = 'pill-dock-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    track.appendChild(indicator);

    const tabs = new Map();

    const homeEl = document.createElement(isHome ? 'button' : 'a');
    homeEl.className = 'pill-dock-item';
    homeEl.dataset.tab = 'home';
    if (isHome) {
      homeEl.type = 'button';
    } else {
      homeEl.href = '../index.html';
    }
    homeEl.setAttribute('aria-label', isHome ? '홈 · 전체 보기' : '홈으로 이동');
    homeEl.innerHTML = makeIcon(HOME_ICON) + '<span class="pill-dock-label">홈</span>';
    track.appendChild(homeEl);
    tabs.set('home', homeEl);

    for (const cat of CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-dock-item';
      btn.dataset.tab = cat.id;
      btn.setAttribute('aria-label', cat.fullLabel);
      if (!isHome) {
        btn.setAttribute('aria-haspopup', 'true');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', 'pill-dock-sheet');
        if (cat.id === currentTabId) {
          btn.classList.add('is-current-cat');
        }
      }
      btn.innerHTML =
        makeIcon(cat.icon) +
        '<span class="pill-dock-label">' +
        escapeHtml(cat.label) +
        '</span>';
      track.appendChild(btn);
      tabs.set(cat.id, btn);
    }

    nav.appendChild(track);
    wrap.appendChild(nav);
    document.body.appendChild(wrap);

    let activeTabId = currentTabId;

    function positionIndicator(tabId, immediate) {
      const target = tabs.get(tabId);
      if (immediate) indicator.classList.add('no-transition');
      indicator.style.width = target.offsetWidth + 'px';
      indicator.style.transform = 'translate3d(' + target.offsetLeft + 'px, 0, 0)';
      indicator.style.opacity = '1';
      if (immediate) {
        void indicator.offsetWidth;
        indicator.classList.remove('no-transition');
      }
    }

    function setVisualActive(tabId, immediate) {
      activeTabId = tabId;
      for (const [id, el] of tabs) {
        const isActive = id === tabId;
        el.classList.toggle('is-active', isActive);
        if (isHome) {
          if (isActive) {
            el.setAttribute('aria-current', 'page');
          } else {
            el.removeAttribute('aria-current');
          }
        }
      }
      positionIndicator(tabId, immediate);
    }

    if (isHome) {
      const sections = document.querySelectorAll('main section[data-category]');

      function applyHomeFilter(tabId, immediate = false) {
        for (const section of sections) {
          section.hidden = tabId !== 'home' && section.dataset.category !== tabId;
        }
        document.body.dataset.activeCategory = tabId;
        setVisualActive(tabId, immediate);
      }

      for (const [id, el] of tabs) {
        el.addEventListener('click', () => {
          applyHomeFilter(id);

          const hash = id === 'home' ? '' : '#' + id;
          if (window.location.hash !== hash) {
            const url = hash || window.location.pathname + window.location.search;
            history.pushState({ category: id }, '', url);
          }
          if (window.scrollY > 32) window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      function syncHomeFilter(immediate) {
        const hash = window.location.hash.slice(1);
        applyHomeFilter(tabs.has(hash) ? hash : 'home', immediate);
      }
      const onLocationChange = () => syncHomeFilter(false);
      window.addEventListener('hashchange', onLocationChange);
      window.addEventListener('popstate', onLocationChange);
      syncHomeFilter(true);
    } else {
      let openTrigger = null;

      function renderSheet(cat) {
        const itemsHtml = cat.items.map((item) => {
          const isCurrent = pathname.endsWith('/' + item.path);
          return `
            <a class="pill-dock-topic${isCurrent ? ' is-current' : ''}"
              href="../${escapeHtml(item.path)}"${isCurrent ? ' aria-current="page"' : ''}>
              <span class="pill-dock-topic-body">
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.desc)}</span>
              </span>
              ${isCurrent
                ? '<span class="pill-dock-current-badge">현재</span>'
                : '<span class="pill-dock-topic-arrow" aria-hidden="true">→</span>'}
            </a>`;
        }).join('');

        sheet.innerHTML = `
          <div class="pill-dock-sheet-header">
            <div class="pill-dock-sheet-title">
              <span>${escapeHtml(cat.fullLabel)}</span>
              <span class="pill-dock-count">${cat.items.length}</span>
            </div>
            <a class="pill-dock-all-link" href="../index.html#${escapeHtml(cat.id)}">목록 보기</a>
          </div>
          <div class="pill-dock-topic-list">${itemsHtml}</div>`;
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
        if (openTrigger && !wrap.contains(e.target)) {
          closeSheet(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && openTrigger) {
          e.preventDefault();
          closeSheet(true);
        }
      });

      setVisualActive(currentTabId, true);
    }

    // Keep indicator aligned on resize & font load
    const reposition = () => positionIndicator(activeTabId, true);
    window.addEventListener('resize', reposition, { passive: true });
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(reposition);
      ro.observe(track);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(reposition);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
