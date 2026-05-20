(() => {
  const protocol = document.body.dataset.protocol;
  const q = id => document.getElementById(id);

  function buildTrace(scenario) {
    let state = { sender: 'ESTABLISHED', receiver: 'ESTABLISHED', delivered: '없음' };
    const steps = [];
    const add = (title, desc, patch = {}, packet = null) => {
      state = { ...state, ...patch };
      steps.push({ title, desc, ...state, packet });
    };
    const right = (label, kind = '') => ({ label, direction: 'right', kind });
    const left = label => ({ label, direction: 'left', kind: 'ack' });

    if (protocol === 'udp') {
      state = { sender: '데이터그램 A·B·C 준비', receiver: '포트에서 수신 대기', delivered: '없음' };
      add('전송 전', '연결 수립 없이 목적지 주소와 포트를 지정해 바로 보냅니다.');
      add('A 전송 · 수신', 'A가 독립된 메시지로 수신 앱에 바로 전달됩니다. ACK는 없습니다.', { sender: 'A 전송 완료', receiver: 'A 수신 (ACK 없음)', delivered: 'A' }, right('A · 데이터그램'));
      if (scenario === 'reorder') {
        add('B 지연', 'B를 먼저 보냈지만 네트워크에서 지연되어 아직 도착하지 않았습니다.', { sender: 'B 전송 완료', receiver: 'B 미도착' });
        add('C 먼저 도착', '뒤에 보낸 C가 먼저 도착합니다. UDP는 B를 기다리지 않고 C를 즉시 전달합니다.', { sender: 'C 전송 완료', receiver: 'C 수신 (재정렬 없음)', delivered: 'A | C' }, right('C · 먼저 도착'));
        add('B 뒤늦게 도착', 'B가 도착하면 그대로 전달합니다. 앱은 A → C → B 순서로 받습니다.', { receiver: 'B 수신', delivered: 'A | C | B' }, right('B · 지연 도착'));
      } else {
        const loss = scenario === 'loss';
        add(loss ? 'B 손실' : 'B 전송 · 수신', loss ? 'B가 경로에서 사라집니다. ACK와 타이머가 없어 UDP는 재전송하지 않습니다.' : 'B는 A와 합쳐지지 않고 별개 메시지로 전달됩니다.', { sender: 'B 전송 완료', receiver: loss ? 'B 미수신' : 'B 수신', delivered: loss ? 'A' : 'A | B' }, right('B · 데이터그램', loss ? 'loss' : ''));
        add('C 전송 · 수신', loss ? 'B가 빠져도 C는 그대로 앱에 전달됩니다. 손실 복구는 앱의 몫입니다.' : '이번 예시에서는 A·B·C가 순서대로 도착했습니다.', { sender: 'C 전송 완료', receiver: 'C 수신', delivered: loss ? 'A | C' : 'A | B | C' }, right('C · 데이터그램'));
      }
      add('예시 완료', '송신자는 UDP만으로 상대의 수신 결과를 알 수 없습니다.', { sender: '전송 시도 완료 (확인 없음)' });
    } else if (scenario === 'sequence') {
      state = { ...state, mode: 'sequence', sentBytes: 0, receivedBytes: 0, confirmedBytes: 0, sender: '다음 Seq 101', receiver: '기대 번호 101' };
      add('시작 · 101번부터 전송', '연결 수립 완료 상태입니다. A(100B), B(50B), C(150B)를 보내며 Seq와 ACK 변화를 보세요.');
      let total = 0;
      for (const [name, length] of [['A', 100], ['B', 50], ['C', 150]]) {
        const seq = 101 + total;
        total += length;
        add(`${name} 도착 · ${seq}~${100 + total}`, `Seq ${seq}부터 ${length}바이트입니다. 수신자는 다음 번호 ${101 + total}을 기대합니다.`, { sentBytes: total, receivedBytes: total, sender: `다음 Seq ${101 + total} · ${name} ACK 대기`, receiver: `기대 번호 ${101 + total}`, delivered: `${total}바이트 전달` }, right(`${name} · SEQ ${seq} · LEN ${length}`));
        add(`← ACK ${101 + total}`, `${100 + total}번까지 빠짐없이 받았습니다. ACK = ${seq} + ${length} = ${101 + total}.`, { confirmedBytes: total, sender: `ACK ${101 + total} 수신 완료` }, left('ACK ' + (101 + total)));
      }
    } else if (scenario === 'handshake') {
      state = { sender: 'CLOSED', receiver: 'LISTEN', delivered: '없음' };
      add('연결 전', '서버는 LISTEN 상태로 기다리고, 클라이언트가 연결을 시작합니다.');
      add('SYN →', '클라이언트 초기 번호는 100입니다. 서버는 SYN을 받고 자신의 번호를 준비합니다.', { sender: 'SYN-SENT', receiver: 'SYN-RECEIVED' }, right('SYN · SEQ 100'));
      add('← SYN + ACK', '서버 SEQ 500, ACK 101을 보냅니다. SYN은 순서 번호 1을 소비합니다.', { sender: 'ESTABLISHED' }, left('SYN + ACK · SEQ 500 · ACK 101'));
      add('ACK →', '클라이언트가 ACK 501로 응답하면 양쪽 연결 수립(ESTABLISHED)이 끝납니다.', { receiver: 'ESTABLISHED' }, right('ACK · SEQ 101 · ACK 501', 'ack'));
      add('데이터 A →', '101~200번(100바이트)을 보냅니다.', { delivered: 'A · 100바이트' }, right('DATA A · SEQ 101 · LEN 100'));
      add('← ACK 201', '200번까지 모두 받았다는 누적 ACK 201을 보냅니다.', {}, left('ACK 201'));
    } else if (scenario === 'loss') {
      state = { ...state, mode: 'error', names: ['A', 'B', 'C'], sent: 0, confirmed: 0, appSegs: '', held: '', timer: 'idle', duplicates: 0, duplicate: false };
      add('연결 수립 완료', 'A·B·C는 각 100바이트이며, 수신자는 101번부터 기다립니다.');
      add('A 도착', '101~200번이 도착해 앱에 전달됩니다.', { delivered: 'A · 100바이트', sent: 1, appSegs: 'A', timer: 'running' }, right('A · SEQ 101 · LEN 100'));
      add('← ACK 201', '다음 기대 번호는 201번입니다.', { confirmed: 1, timer: 'idle' }, left('ACK 201'));
      add('B 손실', '201~300번이 사라집니다. 송신자는 타이머를 켜고 ACK를 기다립니다.', { sender: 'B 미확인 · 타이머 동작', receiver: '201번 대기', sent: 2, timer: 'running' }, right('B · SEQ 201 · LEN 100', 'loss'));
      add('C 도착 · 버퍼 보관', '301~400번이 먼저 도착해 버퍼에 보관됩니다. B가 올 때까지 앱에는 전달하지 않습니다.', { receiver: '201번 대기 · C 보관', sent: 3, held: 'C' }, right('C · SEQ 301 · LEN 100'));
      add('← 중복 ACK 201', '빈 구간(201번)이 남아 누적 ACK는 201에 머뭅니다.', { duplicates: 1 }, left('ACK 201 · 중복'));
      add('재전송 타임아웃 (RTO)', '미확인 B의 타이머가 만료되어 재전송을 시작합니다.', { sender: 'B 재전송 준비', timer: 'expired', duplicates: 0 });
      add('B 재전송 · 복구', 'B가 도착해 빈 구간이 채워집니다. B와 보관한 C를 순서대로 앱에 전달합니다.', { sender: 'ACK 401 대기', receiver: '401번 대기', delivered: 'ABC · 300바이트', appSegs: 'ABC', held: '', timer: 'running' }, right('B 재전송 · SEQ 201 · LEN 100'));
      add('← 누적 ACK 401', '400번까지 연속 수신을 한 번에 확인하고 타이머를 멈춥니다.', { sender: '전체 확인 · 타이머 정지', confirmed: 3, timer: 'idle' }, left('ACK 401'));
    } else if (scenario === 'corrupt') {
      state = { ...state, mode: 'error', names: ['A'], sent: 0, confirmed: 0, appSegs: '', held: '', timer: 'idle', duplicates: 0, duplicate: false };
      add('체크섬 검증 전', '수신자는 101번 바이트를 기다립니다. 체크섬은 손상을 검출합니다.');
      add('A 손상 · 폐기', '비트 오류로 체크섬이 맞지 않아 수신 TCP가 A를 폐기합니다.', { sender: 'ACK 201 대기 · 타이머 동작', receiver: '손상 폐기 · 101번 대기', sent: 1, timer: 'running' }, right('A · 체크섬 오류', 'corrupt'));
      add('ACK 없이 대기', '수신자가 ACK를 보내지 않아 송신자는 손상인지 손실인지 알 수 없습니다.');
      add('재전송 타임아웃 (RTO)', '미확인 A의 RTO가 만료되어 재전송을 준비합니다.', { sender: 'A 재전송 준비', timer: 'expired' });
      add('정상 A 재전송', '다시 보낸 A가 검증을 통과해 앱에 전달됩니다.', { delivered: 'A · 100바이트', receiver: '201번 대기', appSegs: 'A', timer: 'running' }, right('A 재전송 · SEQ 101'));
      add('← ACK 201', 'A 수신을 확인하고 타이머를 멈춥니다.', { sender: '전체 확인 · 타이머 정지', confirmed: 1, timer: 'idle' }, left('ACK 201'));
    } else if (scenario === 'ack-loss') {
      state = { ...state, mode: 'error', names: ['A'], sent: 0, confirmed: 0, appSegs: '', held: '', timer: 'idle', duplicates: 0, duplicate: false };
      add('A 전송 준비', 'ACK가 사라져도 데이터가 사라진 것은 아닙니다.');
      add('A 도착 · 앱 전달', '수신자가 101~200번을 앱에 전달합니다.', { sender: 'ACK 201 대기', receiver: '201번 대기', delivered: 'A · 100바이트', sent: 1, appSegs: 'A', timer: 'running' }, right('A · SEQ 101'));
      add('ACK 201 손실', '수신자의 ACK가 경로에서 사라져 송신자는 확인받지 못했습니다.', {}, { label: 'ACK 201', direction: 'left', kind: 'loss' });
      add('재전송 타임아웃', '송신자는 수신 여부를 몰라 A를 재전송합니다.', { sender: 'A 재전송 준비', timer: 'expired' });
      add('중복 A 제거', '이미 받은 101~200번이므로 앱에 다시 전달하지 않고 ACK만 재전송합니다.', { receiver: '중복 제거 · 201번 대기', timer: 'running', duplicate: true }, right('A 재전송 · SEQ 101'));
      add('← ACK 201 재전송', '송신자가 ACK를 받고 완료합니다. 앱에는 A가 한 번만 전달되었습니다.', { sender: '전체 확인 · 타이머 정지', confirmed: 1, timer: 'idle', duplicate: false }, left('ACK 201'));
    } else if (scenario === 'fast') {
      state = { ...state, mode: 'error', names: ['A', 'B', 'C', 'D', 'E'], sent: 0, confirmed: 0, appSegs: '', held: '', timer: 'idle', duplicates: 0, duplicate: false };
      add('연결 수립 완료', 'A~E 각 100바이트를 보냅니다. B가 손실되고 C·D·E가 순서 밖으로 도착합니다.');
      add('A 도착', 'A가 정상 도착해 앱에 전달됩니다.', { delivered: 'A · 100바이트', sent: 1, appSegs: 'A', timer: 'running' }, right('A · SEQ 101'));
      add('← ACK 201 (최초)', '새 데이터를 확인하는 최초 ACK이며 중복 횟수에 세지 않습니다.', { sender: '중복 ACK 0개', confirmed: 1, timer: 'idle' }, left('ACK 201 · 최초'));
      add('B 손실', '201~300번이 경로에서 사라집니다.', { receiver: '201번 대기', sent: 2, timer: 'running' }, right('B · SEQ 201', 'loss'));
      for (const [i, name] of ['C', 'D', 'E'].entries()) {
        add(`${name} 도착 · 보관`, '빈 구간 뒤의 데이터를 버퍼에 보관합니다.', { receiver: `B 대기 · ${['C', 'CD', 'CDE'][i]} 보관`, sent: 3 + i, held: ['C', 'CD', 'CDE'][i] }, right(`${name} · SEQ ${301 + i * 100}`));
        add(`중복 ACK ${i + 1}개`, '누적 ACK가 201에 머뭅니다.' + (i === 2 ? ' 3개가 모여 타임아웃 전에 빠른 재전송을 시작합니다!' : ''), { sender: `중복 ACK ${i + 1}개`, duplicates: i + 1 }, left(`ACK 201 · 중복 ${i + 1}`));
      }
      add('B 빠른 재전송', '빠진 B가 도착해 B~E가 연속으로 이어져 앱에 한꺼번에 전달됩니다.', { sender: 'ACK 601 대기', receiver: '601번 대기', delivered: 'ABCDE · 500바이트', appSegs: 'ABCDE', held: '', timer: 'running' }, right('B 재전송 · SEQ 201'));
      add('← ACK 601', 'E까지 누적 확인하고 복구를 마칩니다.', { sender: '전체 확인', confirmed: 5, timer: 'idle', duplicates: 0 }, left('ACK 601'));
    } else if (scenario === 'flow') {
      state = { ...state, mode: 'flow', rwnd: 200, cwnd: 400, flight: 0, buffer: 0, contents: [], appSegs: [], read: false, phase: '수신 공간 여유', unit: '바이트' };
      add('빈 수신 버퍼', '수신 버퍼는 200바이트이며, 송신자는 광고된 rwnd 200을 알고 있습니다.');
      add('A 수신 · 버퍼 100', 'A가 버퍼에 쌓였지만 앱이 아직 읽지 않았습니다.', { flight: 100, buffer: 100, contents: ['A'], sender: 'A 미확인', receiver: 'A 보관 · 여유 100B' }, right('A · SEQ 101 · LEN 100'));
      add('← ACK 201 · rwnd 100', 'A 확인과 함께 남은 공간 100바이트를 알립니다.', { rwnd: 100, flight: 0 }, left('ACK 201 · rwnd 100'));
      add('B 수신 · 버퍼 가득', 'B가 도착해 200바이트 버퍼가 가득 찼습니다.', { flight: 100, buffer: 200, contents: ['A', 'B'], sender: 'B 미확인', receiver: 'AB 보관 · 여유 0B' }, right('B · SEQ 201 · LEN 100'));
      add('← ACK 301 · rwnd 0', '남은 공간이 0(Zero Window)이므로 새 데이터 C를 보낼 수 없습니다.', { rwnd: 0, flight: 0, phase: 'Zero Window' }, left('ACK 301 · rwnd 0'));
      add('C 전송 중지', 'cwnd가 400이어도 rwnd가 0이면 전송 여유는 0입니다.', { sender: 'C 전송 중지 · 갱신 대기' });
      add('앱이 A 읽음', '앱이 A를 읽어 100바이트 공간이 생겼지만, 갱신 ACK 전이라 송신자는 아직 모릅니다.', { buffer: 100, contents: ['B'], appSegs: ['A'], read: true, delivered: 'A · 100바이트', receiver: 'B 보관 · 여유 100B' });
      add('← 윈도 갱신 · rwnd 100', 'ACK 301과 함께 rwnd 100이 도착해 전송이 재개됩니다.', { rwnd: 100, read: false, phase: '전송 재개', sender: 'C 전송 가능' }, left('ACK 301 · rwnd 100'));
      add('C 수신', '열린 공간으로 C 100바이트를 전송합니다.', { buffer: 200, flight: 100, contents: ['B', 'C'], receiver: 'BC 보관 · 여유 0B' }, right('C · SEQ 301 · LEN 100'));
      add('← ACK 401 · rwnd 0', 'C를 확인하고 다시 버퍼가 찼음을 알립니다.', { rwnd: 0, flight: 0, sender: '전체 확인' }, left('ACK 401 · rwnd 0'));
      add('앱이 B·C 읽음', '앱이 남은 데이터를 모두 읽어 버퍼가 비워집니다.', { buffer: 0, contents: [], appSegs: ['A', 'B', 'C'], read: true, delivered: 'ABC · 300바이트', receiver: '빈 버퍼' });
      add('← rwnd 200', '다시 200바이트를 받을 수 있다고 알립니다.', { rwnd: 200, read: false, phase: '수신 공간 확보' }, left('ACK 401 · rwnd 200'));
    } else if (scenario === 'congestion' || scenario === 'congestion-timeout') {
      state = { ...state, mode: 'congestion', rwnd: 20, cwnd: 1, flight: 0, threshold: 8, phase: 'Slow Start', unit: 'MSS' };
      add('Slow Start 시작', '초기 cwnd = 1 MSS, ssthresh = 8 MSS입니다. 수신 윈도(20 MSS)는 충분하다고 가정합니다.');
      let total = 0;
      for (const window of [1, 2, 4, 8, 9]) {
        add(`${window} MSS 전송`, '현재 cwnd만큼 보내고 이 라운드의 ACK를 기다립니다.', { flight: window, sender: `${window} MSS 미확인` }, right(`DATA · ${window} MSS`));
        total += window;
        const next = window < 8 ? window * 2 : window + 1;
        add(`ACK 후 cwnd ${next}`, window < 8
          ? 'Slow Start에서는 RTT마다 cwnd가 약 2배로 증가합니다.' + (next === 8 ? ' ssthresh에 도달해 혼잡 회피로 전환합니다.' : '')
          : 'Congestion Avoidance에서는 RTT마다 약 1 MSS씩 완만하게 증가합니다.',
          { cwnd: next, flight: 0, phase: next >= 8 ? 'Congestion Avoidance' : 'Slow Start', delivered: `${total} MSS 전달`, sender: '라운드 확인 완료' }, left(`누적 ACK · cwnd ${next}`));
      }
      add('10 MSS 전송 · 1개 손실', '10 MSS 중 첫 세그먼트가 혼잡으로 손실되었습니다.', { flight: 10, sender: '10 MSS 미확인', receiver: '누락 1개 · 9개 보관' }, right('10 MSS 중 손실', 'loss'));
      if (scenario === 'congestion-timeout') {
        add('RTO 만료 · cwnd 1', '타임아웃이 발생하면 ssthresh = 10/2 = 5 MSS, cwnd = 1 MSS로 줄여 Slow Start부터 다시 시작합니다.', { cwnd: 1, threshold: 5, phase: 'Slow Start (RTO)', sender: '손실 세그먼트 재전송' });
        add('손실 세그먼트 재전송', '가장 오래된 미확인 세그먼트를 다시 보냅니다.', {}, right('손실 세그먼트 재전송'));
        add('복구 ACK · cwnd 2', '빈 구간이 채워져 전체 10 MSS가 확인되고 Slow Start로 cwnd가 2가 됩니다.', { flight: 0, cwnd: 2, delivered: '34 MSS 전달', sender: '복구 완료', receiver: '연속 수신 완료' }, left('복구 누적 ACK'));
      } else {
        for (let dup = 1; dup <= 3; dup++) {
          add(`중복 ACK ${dup}개`, dup < 3 ? '같은 누적 ACK가 반복 도착합니다.' : '중복 ACK 3개로 ssthresh = 5, cwnd = 5 + 3 = 8 MSS로 설정하고 빠른 회복에 들어갑니다.',
            { ...(dup === 3 ? { cwnd: 8, threshold: 5, phase: 'Fast Recovery' } : {}), sender: `중복 ACK ${dup}개` }, left(`중복 ACK · ${dup}`));
        }
        add('빠른 재전송', '타임아웃을 기다리지 않고 빠진 세그먼트를 즉시 재전송합니다.', { sender: '복구 ACK 대기' }, right('손실 세그먼트 재전송'));
        add('복구 ACK · cwnd 5', '전부 확인되면 cwnd를 ssthresh(5 MSS)로 낮추고 혼잡 회피로 이어갑니다.', { flight: 0, cwnd: 5, phase: 'Congestion Avoidance', delivered: '34 MSS 전달', sender: '복구 완료', receiver: '연속 수신 완료' }, left('복구 누적 ACK'));
        add('5 MSS 전송', '줄어든 cwnd(5 MSS)만큼 다음 데이터를 보냅니다.', { flight: 5 }, right('DATA · 5 MSS'));
        add('다음 RTT · cwnd 6', '정상 ACK가 돌아오면 다시 1 MSS씩 증가합니다.', { flight: 0, cwnd: 6, delivered: '39 MSS 전달' }, left('누적 ACK · cwnd 6'));
      }
    } else {
      add('연결 종료 전', '클라이언트가 먼저 송신을 닫고, 서버가 뒤이어 닫는 4-way handshake입니다.');
      add('FIN →', '클라이언트가 더 보낼 데이터가 없음을 알립니다.', { sender: 'FIN-WAIT-1', receiver: 'CLOSE-WAIT' }, right('FIN · SEQ 101 · ACK 501'));
      add('← ACK', '서버가 FIN을 확인합니다. FIN도 순서 번호 1을 소비합니다.', { sender: 'FIN-WAIT-2' }, left('ACK · SEQ 501 · ACK 102'));
      add('← FIN', '서버도 송신을 닫습니다. 클라이언트는 TIME-WAIT로 들어갑니다.', { sender: 'TIME-WAIT', receiver: 'LAST-ACK' }, left('FIN + ACK · SEQ 501 · ACK 102'));
      add('마지막 ACK →', '서버가 마지막 ACK를 받고 CLOSED가 됩니다.', { receiver: 'CLOSED' }, right('ACK · SEQ 102 · ACK 502', 'ack'));
      add('2MSL 대기 후 종료', '마지막 ACK 유실에 대비해 잠시 기다린 뒤 클라이언트도 닫힙니다.', { sender: 'CLOSED' });
    }
    return steps;
  }

  let step = 0, timer = null, trace;

  function pause() {
    clearInterval(timer);
    timer = null;
    q('play').textContent = '재생';
    q('play').setAttribute('aria-pressed', 'false');
  }

  function draw() {
    const svg = q('trace');
    if (!svg) return;
    const width = 560, row = 60, height = 74 + (trace.length - 1) * row;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.replaceChildren(
      svgElement('title', { id: 'trace-title' }, protocol.toUpperCase() + ' 전송 시간선'),
      svgElement('desc', { id: 'trace-desc' }, trace[step].title + '. ' + trace[step].desc)
    );
    const defs = svgElement('defs');
    const marker = svgElement('marker', { id: 'arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto' });
    marker.append(svgElement('path', { d: 'M0 0 L8 4 L0 8 Z', fill: 'var(--color-brand)' }));
    defs.append(marker);
    svg.append(defs);

    for (const [x, label] of [[48, '송신 측'], [512, '수신 측']]) {
      svg.append(svgElement('text', { x, y: 22, 'text-anchor': 'middle', 'font-weight': 600 }, label), svgElement('line', { x1: x, x2: x, y1: 34, y2: height - 10, class: 'rail' }));
    }

    trace.slice(1).forEach((event, i) => {
      const y = 50 + i * row, packet = event.packet;
      const group = svgElement('g', { class: i + 1 > step ? 'future' : '' });
      if (i + 1 === step) group.append(svgElement('rect', { x: 14, y: y - 18, width: 532, height: 56, rx: 8, class: 'highlight' }));
      if (packet) {
        const forward = packet.direction === 'right', lost = packet.kind === 'loss';
        const x1 = forward ? 48 : 512, x2 = lost ? 280 : forward ? 512 : 48;
        group.append(
          svgElement('line', { x1, x2, y1: y, y2: y + 26, class: 'packet ' + packet.kind, ...(!lost ? { 'marker-end': 'url(#arrow)' } : {}) }),
          svgElement('text', { x: 280, y: y - 4, 'text-anchor': 'middle' }, packet.label)
        );
        if (packet.kind === 'corrupt') group.append(svgElement('text', { x: 468, y: y + 42, fill: 'var(--color-failure)' }, '× 손상'));
        if (lost) group.append(svgElement('text', { x: x2, y: y + 40, 'text-anchor': 'middle', fill: 'var(--color-failure)' }, '× 손실'));
      } else {
        group.append(svgElement('text', { x: 280, y: y + 12, 'text-anchor': 'middle' }, event.title));
      }
      svg.append(group);
    });
  }

  function renderControl(current) {
    if (protocol !== 'tcp') return;
    const scenario = q('scenario').value;
    const controlBox = q('control-state');
    if (!controlBox) return;
    const visible = current.cwnd !== undefined;
    controlBox.hidden = !visible;
    if (!visible) return;
    const flow = scenario === 'flow', unit = current.unit;
    q('control-heading').textContent = flow ? '수신 공간과 전송 여유' : 'Reno 윈도 변화';
    q('control-note').textContent = flow
      ? 'rwnd는 송신자가 마지막으로 통보받은 값입니다. 버퍼가 비어도 갱신 ACK 전에는 송신자가 알 수 없습니다.'
      : '1 MSS는 세그먼트 하나의 최대 데이터 크기입니다.';
    const metrics = [['rwnd', current.rwnd], ['cwnd', current.cwnd], ['FlightSize', current.flight]];
    if (current.threshold !== undefined) metrics.push(['ssthresh', current.threshold]);
    q('metrics').replaceChildren(...metrics.map(([label, value]) => {
      const box = document.createElement('div'), term = document.createElement('dt'), def = document.createElement('dd');
      term.textContent = label;
      def.textContent = `${value} ${unit}`;
      box.append(term, def);
      return box;
    }));
    const available = Math.max(0, Math.min(current.rwnd, current.cwnd) - current.flight);
    q('window-rule').textContent = `${current.phase} · 새 데이터 전송 여유 = max(0, min(${current.rwnd}, ${current.cwnd}) − ${current.flight}) = ${available} ${unit}`;
    if (q('buffer-state')) q('buffer-state').hidden = !flow;
    if (q('cwnd-state')) q('cwnd-state').hidden = flow;
    if (flow) {
      q('buffer-meter').value = current.buffer;
      q('buffer-caption').textContent = `사용 ${current.buffer} / 200B · 빈 공간 ${200 - current.buffer}B · 앱 전달: ${current.delivered}`;
    } else {
      const svg = q('cwnd-chart'), history = trace.slice(0, step + 1);
      const x = index => 40 + index * 480 / (trace.length - 1), y = value => 176 - value * 14;
      svg.setAttribute('viewBox', '0 0 560 214');
      svg.replaceChildren(svgElement('title', {}, 'Reno 혼잡 윈도 변화'), svgElement('desc', {}, `현재 cwnd ${current.cwnd} MSS, ssthresh ${current.threshold} MSS`));
      for (const tick of [0, 5, 10]) svg.append(svgElement('line', { x1: 40, x2: 520, y1: y(tick), y2: y(tick), class: 'chart-grid' }), svgElement('text', { x: 30, y: y(tick) + 4, 'text-anchor': 'end' }, tick));
      svg.append(svgElement('line', { x1: 40, x2: 520, y1: y(current.threshold), y2: y(current.threshold), class: 'chart-threshold' }), svgElement('text', { x: 520, y: y(current.threshold) - 6, 'text-anchor': 'end' }, 'ssthresh ' + current.threshold));
      svg.append(svgElement('polyline', { points: history.map((ev, i) => `${x(i)},${y(ev.cwnd)}`).join(' '), class: 'chart-line' }));
      history.forEach((ev, i) => {
        const pt = svgElement('circle', { cx: x(i), cy: y(ev.cwnd), r: i === step ? 5 : 3, class: 'chart-point' });
        pt.append(svgElement('title', {}, `${ev.title}: ${ev.cwnd} MSS`));
        svg.append(pt);
      });
      svg.append(svgElement('text', { x: 40, y: 204 }, '시작'), svgElement('text', { x: 520, y: 204, 'text-anchor': 'end' }, `${step + 1} / ${trace.length}`));
    }
  }

  function render() {
    const current = trace[step];
    renderControl(current);
    if (protocol === 'tcp' && typeof renderTcpMechanism === 'function') renderTcpMechanism(current);
    for (const [id, key] of [['current-title', 'title'], ['description', 'desc'], ['sender', 'sender'], ['receiver', 'receiver'], ['delivered', 'delivered'], ['udp-delivered', 'delivered']]) {
      if (q(id)) q(id).textContent = current[key];
    }
    q('count').textContent = `${step + 1} / ${trace.length}`;
    q('progress').max = trace.length - 1;
    q('progress').value = step;
    q('prev').disabled = step === 0;
    q('next').disabled = step === trace.length - 1;
    if (q('steps')) {
      q('steps').querySelectorAll('li').forEach((item, i) => {
        if (i === step) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
    }
    draw();
  }

  function goTo(value) {
    pause();
    step = Math.max(0, Math.min(trace.length - 1, value));
    render();
  }

  function selectScenario(value) {
    q('scenario').value = value;
    trace = buildTrace(value);
    if (q('trace-details')) q('trace-details').open = ['handshake', 'close'].includes(value);
    if (q('steps')) q('steps').innerHTML = trace.map((ev, i) => `<li><button type="button" data-step="${i}">${ev.title}</button></li>`).join('');
    goTo(0);
  }

  q('scenario').addEventListener('change', () => selectScenario(q('scenario').value));
  q('reset').addEventListener('click', () => goTo(0));
  q('prev').addEventListener('click', () => goTo(step - 1));
  q('next').addEventListener('click', () => goTo(step + 1));
  q('progress').addEventListener('input', e => goTo(Number(e.target.value)));
  if (q('steps')) {
    q('steps').addEventListener('click', e => {
      const btn = e.target.closest('[data-step]');
      if (btn) goTo(Number(btn.dataset.step));
    });
  }
  q('play').addEventListener('click', () => {
    if (timer) { pause(); return; }
    if (step === trace.length - 1) step = 0;
    q('play').textContent = '정지';
    q('play').setAttribute('aria-pressed', 'true');
    render();
    timer = setInterval(() => { step++; if (step === trace.length - 1) pause(); render(); }, 1400);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  selectScenario(q('scenario').value);
})();
