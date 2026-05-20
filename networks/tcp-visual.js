// Visual renderer reading directly from trace[step] produced by transport.js.
function renderTcpMechanism(current) {
  const q = id => document.getElementById(id);
  const mode = current.mode;
  q('mechanism').hidden = !mode;
  if (!mode) return;
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const block = (title, subtitle) => {
    const node = el('div', 'endpoint');
    node.append(el('h3', '', title), el('p', 'minor', subtitle));
    return node;
  };
  const tokens = items => {
    const row = el('div', 'packet-slots');
    items.forEach(({ label, kind }) => row.append(el('span', 'packet-token ' + kind, label)));
    return row;
  };
  function channel(packet, blocked = false) {
    const lane = el('div', 'packet-channel' + (packet?.direction === 'left' ? ' reverse' : ''));
    lane.append(el('span', 'lane-line', packet?.direction === 'left' ? '← ACK' : '데이터 →'));
    if (packet) {
      const failed = ['loss', 'corrupt'].includes(packet.kind);
      lane.append(el('span', 'moving-packet ' + (failed ? 'failed' : '') + (packet.direction === 'left' ? ' acknowledgement' : ''), packet.label));
      if (failed) lane.append(el('span', 'packet-failure', packet.kind === 'loss' ? '× 유실' : '× 검증 실패 · 폐기'));
    } else {
      lane.append(el('span', 'lane-status', blocked ? '⏸ 새 데이터 전송 중지' : '이 단계는 로컬 상태 변화'));
    }
    return lane;
  }

  const view = q('mechanism-view');
  view.replaceChildren();
  const layout = el('div', 'mechanism-layout');

  if (mode === 'sequence') {
    q('mechanism-heading').textContent = '바이트 번호로 따라가는 Seq와 ACK';
    q('mechanism-phase').textContent = current.packet?.direction === 'left' ? '송신자에게 확인 도착' : current.packet ? '수신자에게 데이터 도착' : '전송 준비';
    const ranges = [['A', 101, 100], ['B', 201, 50], ['C', 251, 150]];
    const sender = block('송신자 · 확인받은 범위', '채움: ACK 확인 · 빗금: 보냈지만 확인 대기 · 점선: 미전송');
    const receiver = block('수신자 · 연속으로 받은 범위', '채움: 수신 완료 · 점선: 아직 받지 못함');
    sender.append(tokens(ranges.map(([name, start, length]) => ({ label: `${name} · ${start}~${start + length - 1}`, kind: start + length <= 101 + current.confirmedBytes ? 'confirmed' : start < 101 + current.sentBytes ? 'unconfirmed' : 'empty' }))));
    receiver.append(tokens(ranges.map(([name, start, length]) => ({ label: `${name} · ${start}~${start + length - 1}`, kind: start + length <= 101 + current.receivedBytes ? 'confirmed' : 'empty' }))));
    sender.append(el('p', 'window-label', '다음 새 데이터 Seq = ' + (101 + current.sentBytes)));
    sender.append(el('p', 'minor', current.confirmedBytes ? `${100 + current.confirmedBytes}번까지 ACK로 확인` : '아직 데이터 ACK를 받지 않음'));
    receiver.append(el('p', 'window-label', '다음에 필요한 번호 = ' + (101 + current.receivedBytes)));
    receiver.append(el('p', 'minor', current.receivedBytes ? `${100 + current.receivedBytes}번까지 연속 수신 → ACK ${101 + current.receivedBytes}` : '첫 데이터 101번을 기다립니다.'));
    layout.append(sender, channel(current.packet), receiver);
    q('mechanism-note').textContent = '각 칸은 전송 묶음이며 길이는 비례하지 않습니다. A 100바이트 → B 50바이트 → C 150바이트. 다음 새 데이터 Seq는 보낸 길이만큼 증가하고, ACK는 빈틈없이 받은 범위만 확인합니다. 서버가 보내는 ACK의 Seq 필드는 생략했습니다.';
  } else if (mode === 'error') {
    const delivered = [...current.appSegs];
    const held = [...current.held];
    q('mechanism-heading').textContent = '오류 제어 · 빠진 조각을 복구하기';
    q('mechanism-phase').textContent = current.duplicate ? '중복 제거' : current.timer === 'expired' ? 'RTO 만료' : current.duplicates === 3 ? '빠른 재전송 시작' : 'ACK와 순서 번호';
    const sender = block('송신 TCP', '각 100바이트 · 빗금: 미확인 · 점선: 미전송');
    sender.append(tokens(current.names.map((name, i) => ({ label: `${name} · ${101 + i * 100}~${200 + i * 100}`, kind: i < current.confirmed ? 'confirmed' : i < current.sent ? 'unconfirmed' : 'empty' }))));
    const timer = el('div', 'rto-timer ' + current.timer);
    const ring = svgElement('svg', { viewBox: '0 0 72 72', role: 'img', 'aria-label': '재전송 타이머 ' + current.timer });
    ring.append(svgElement('circle', { cx: 36, cy: 36, r: 29, class: 'timer-track' }), svgElement('circle', { cx: 36, cy: 36, r: 29, class: 'timer-fill' }), svgElement('text', { x: 36, y: 41, 'text-anchor': 'middle' }, current.timer === 'expired' ? 'RTO' : current.timer === 'idle' ? '정지' : '대기'));
    timer.append(ring, el('span', '', current.timer === 'expired' ? '시간 만료 → 재전송' : current.timer === 'running' ? '미확인 데이터의 ACK 대기' : '재전송 타이머 정지'));
    sender.append(timer);
    sender.append(el('p', 'minor', '중복 ACK'), tokens([1, 2, 3].map(n => ({ label: String(n), kind: n <= current.duplicates ? 'confirmed' : 'empty' }))));
    const receiver = block('수신 TCP → 앱', '빈 구간 뒤의 데이터는 버퍼에 보관');
    receiver.append(tokens(current.names.map((name, i) => ({ label: `${name} · ${101 + i * 100}~${200 + i * 100}`, kind: delivered.includes(name) ? 'confirmed' : held.includes(name) ? 'held' : 'empty' }))));
    receiver.append(el('p', 'minor', '채움: 앱 전달 · 테두리: 보관 · 점선: 미수신'));
    receiver.append(el('p', 'window-label', '다음에 필요한 번호 · ACK ' + (101 + delivered.length * 100)));
    receiver.append(el('p', 'app-output', '앱: ' + (delivered.join('') || '없음')));
    if (current.duplicate) receiver.append(el('div', 'discard-notice', 'A 중복 폐기 ↛ 앱에 다시 전달하지 않음'));
    layout.append(sender, channel(current.packet), receiver);
    q('mechanism-note').textContent = '타이머 원은 정지·대기·만료 상태를 나타내며 실제 RTO 경과율은 아닙니다. 패킷 이동은 현재 단계에서 일어난 일을 재현합니다.';
  } else if (mode === 'flow') {
    const blocked = current.rwnd === 0;
    q('mechanism-heading').textContent = '흐름 제어 · 버퍼가 차면 멈춥니다';
    q('mechanism-phase').textContent = blocked ? '송신자가 아는 rwnd = 0' : '새 데이터 전송 가능';
    const sender = block('송신 TCP', '마지막으로 통보받은 rwnd');
    sender.append(tokens([0, 1, 2, 3].map(i => ({ label: '100 B', kind: i * 100 < current.rwnd ? 'available' : 'empty' }))));
    sender.append(el('p', 'window-label', 'rwnd ' + current.rwnd + ' B · cwnd 400 B'));
    if (blocked) sender.append(el('div', 'discard-notice', '새 데이터 대기 · 전송 여유 0'));
    const receiver = block('수신 버퍼 · 200 B', '한 칸 = 100바이트');
    receiver.append(tokens([0, 1].map(i => ({ label: current.contents[i] || '빈 칸', kind: current.contents[i] ? 'held' : 'empty' }))));
    receiver.append(el('p', 'read-arrow' + (current.read ? ' reading' : ''), current.read ? '↓ 앱이 읽어 공간을 비움' : '↓ 앱 읽기 대기'));
    receiver.append(tokens(['A', 'B', 'C'].map(name => ({ label: name, kind: current.appSegs.includes(name) ? 'confirmed' : 'empty' }))));
    receiver.append(el('p', 'minor', '수신 앱 · ' + (current.appSegs.join('') || '아직 읽지 않음')));
    layout.append(sender, channel(current.packet, blocked), receiver);
    q('mechanism-note').textContent = '송신 윈도의 네 칸은 고정 cwnd 400바이트 중 rwnd가 허용하는 범위입니다. 버퍼가 비어도 윈도 갱신 ACK가 도착하기 전에는 송신이 재개되지 않습니다.';
  } else {
    // Queue occupancy is an illustrative sub-event, not a value inferred from cwnd.
    const loss = current.packet?.kind === 'loss';
    const recovering = current.flight === 10 && !loss;
    const sent = current.packet?.direction === 'right' ? (recovering ? 1 : current.flight) : 0;
    const queued = current.packet?.direction === 'right' ? Math.min(3, current.flight) : 0;
    q('mechanism-heading').textContent = '혼잡 제어 · 네트워크의 병목';
    q('mechanism-phase').textContent = current.phase;
    const sender = block('송신 TCP', '한 칸 = 1 MSS · cwnd에 따라 전송량 조절');
    sender.append(tokens(Array.from({ length: 10 }, (_, i) => ({ label: String(i + 1), kind: i < current.cwnd ? 'available' : 'empty' }))));
    sender.append(el('p', 'window-label', 'cwnd ' + current.cwnd + ' MSS'));
    sender.append(el('p', 'minor', '미확인 ' + current.flight + ' MSS · 이번 단계 전송 ' + sent + ' MSS'));
    const router = block('라우터 · 병목 구간', '대기열 예시 · 3칸');
    router.append(el('div', 'router-input', sent ? '→ ' + sent + ' MSS 유입' : recovering ? '복구 신호 처리 중' : '이번 라운드 대기열 비움'));
    router.append(tokens([0, 1, 2].map(i => ({ label: i < queued ? '대기' : '빈 칸', kind: i < queued ? 'held' : 'empty' }))));
    if (loss) router.append(el('div', 'queue-drop', '× 초과 패킷 1개 폐기'));
    else router.append(el('p', 'router-output', recovering ? '→ 재전송으로 빈 구간 복구' : '→ 병목 링크를 따라 순차 배출'));
    const receiver = block('수신 TCP', '충분한 수신 공간 · rwnd 20 MSS');
    receiver.append(el('div', 'receiver-stack', current.flight === 10 ? '□ 누락 1개 + 보관 9개' : current.delivered === '없음' ? '데이터 수신 대기' : '✓ 연속 데이터 수신'));
    receiver.append(el('p', 'app-output', '앱: ' + current.delivered));
    receiver.append(el('p', 'ack-feedback', current.packet?.direction === 'left' ? '← ' + current.packet.label : loss ? '← 중복 ACK 또는 RTO로 감지' : '← ACK 피드백'));
    layout.classList.add('congestion-layout');
    layout.append(sender, router, receiver);
    const flight = el('div', 'flight-ribbon');
    flight.append(el('span', 'minor', '이번 단계의 전송 묶음'));
    flight.append(tokens(Array.from({ length: Math.max(1, sent) }, (_, i) => ({ label: sent ? String(i + 1) : '전송 없음', kind: loss && i === 0 ? 'dropped' : sent ? 'available' : 'empty' }))));
    view.append(flight);
    q('mechanism-note').textContent = '라우터의 3칸은 병목 대기열을 설명하는 개념도입니다. cwnd가 큐 길이를 직접 결정하는 것은 아닙니다. 10 MSS 중 1개가 혼잡으로 버려지는 순간을 보여주며 나머지는 배출되어 수신 버퍼에 보관됩니다. 실제 큐·링크 속도·RTT를 계산한 시뮬레이션은 아닙니다.';
  }
  view.prepend(layout);
}
