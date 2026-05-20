# CS 인터랙티브 시각화

## 소개

알고리즘과 운영체제, 시스템 프로그래밍, 네트워크의 동작을 브라우저에서 한 단계씩 살펴봅니다.

[시작하기](#시작하기) · [사용 방법](#사용-방법) · [테스트](#테스트) · [관련 문서](#관련-문서)

## 기술 스택

HTML, CSS, JavaScript와 SVG로 구성한 정적 사이트입니다. 별도 빌드 없이 실행할 수 있습니다.

## 시작하기

저장소 루트에서 Python 3으로 로컬 서버를 실행한 뒤 [시작 화면](http://127.0.0.1:8000/)을 엽니다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

## 사용 방법

1. **알고리즘**에서 **Floyd-Warshall**을 선택합니다.
2. **다음 →**을 눌러 경유지에 따라 거리 행렬이 어떻게 바뀌는지 확인합니다.
3. **재생**으로 연속 실행하거나 **← 이전**으로 직전 단계와 비교합니다.

## 테스트

Floyd-Warshall에서 여러 단계를 진행한 뒤 **처음**을 누릅니다. 거리 행렬과 단계 설명이 초기 상태로 돌아오는지 확인합니다.

## 관련 문서

| 주제 | 예제 |
| --- | --- |
| 알고리즘 | [Floyd-Warshall](algorithms/floyd_warshall.html) |
| 운영체제 | [생산자와 소비자](operating-systems/producer_consumer_interactive.html) |
| 시스템 프로그래밍 | [뮤텍스](system-programming/mutex.html) |
| 네트워크 | [TCP 흐름 제어](networks/tcp-flow-control.html) |
