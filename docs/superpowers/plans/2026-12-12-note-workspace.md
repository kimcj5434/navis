# 노트 작업 공간 구현 계획

> **작업자 안내:** 구현 전 `executing-plans` 또는 `subagent-driven-development`를 사용한다. 체크박스는 검증 단위별 진행 상태다.

**목표:** 로컬 Markdown 노트를 그래프와 오른쪽 편집기에서 탐색하고 수정한다.

**구조:** 로컬 서버가 지정된 노트 디렉터리의 Markdown을 읽고 저장하며 React 화면이 API를 사용한다. 기존 그래프 라이브러리로 노드와 연결을 배치하고 탐색한다. 옵시디언 스타일 편집기는 실제 문법 지원 시험을 통과한 라이브러리를 사용한다.

**기술 후보:** TypeScript, React, Vite, Node.js 로컬 서버, `react-force-graph-2d`, CodeMirror 6 기반 Live Preview 편집기 후보, Vitest와 Playwright. 편집기와 그래프 후보는 아래 시험을 통과해야 확정한다.

**개편 명세:** [노트 작업 공간 화면 개편 명세](../specs/2026-12-12-workspace-redesign.md)

## 공통 제약

- 개인 컴퓨터에서 실행하고 노트 원본은 로컬 Markdown 파일로 유지한다.
- 옵시디언의 기본 그래프 조작을 기준으로 하며 첫 범위는 검색과 태그 표시 전환까지다.
- Floema의 둥근 메뉴·버튼·배치와 따뜻한 색감을 참고하고 반투명 선과 버튼 호버 애니메이션을 적용한다.
- `GOAL.md`와 `NEXT_ACTION.md`는 프로젝트 지침의 변경 조건을 따른다.
- 스타일과 시안의 문구는 확정 전까지 임시다.

## 검토 중점

1. 저장 중 다른 노트를 열거나 저장에 실패해도 수정 내용을 잃지 않는다. 작업 3과 5에서 시험한다.
2. 디렉터리 밖 경로, 중복 이름, 없는 파일은 안전하게 거부하거나 안내한다. 작업 3에서 시험한다.
3. 그래프 확대·이동과 선택이 정상 작동하고 편집기가 가려지지 않은 그래프의 조작을 막지 않는다. 작업 4와 5에서 시험한다.
4. 위키 링크·태그를 가진 노트, 연결 없는 노트, 존재하지 않는 대상이 그래프와 편집에서 일관되게 동작한다. 작업 2와 4에서 시험한다.
5. 방문 기록을 사용할 수 없거나 삭제되어도 첫 화면이 표시되고 사용이 중단되지 않는다. 작업 6에서 시험한다.

## 파일 구성

- `package.json`, `vite.config.ts`, `tsconfig.json`: 앱과 검증 명령.
- `src/main.tsx`, `src/App.tsx`: 화면 시작과 메뉴·선택 상태.
- `src/editor/`: 편집기 어댑터와 자동 저장 상태.
- `src/graph/`: Markdown 링크·태그 추출, 그래프 모델과 그래프 화면.
- `src/home/`, `src/styles/`: 메인 화면과 공통 스타일.
- `server/`: 로컬 파일 저장 API 및 노트 경로 검증.
- `tests/`: 호환성, 모델, 저장과 사용자 흐름 검증.
- [편집기 시험 결과](../editor-spike.md): 편집기 시험 결과와 선정 근거.

## 작업 1: 편집기 시험과 실행 기반

**파일:** 생성 `package.json`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/editor/`, `tests/editor/`, `docs/superpowers/editor-spike.md`.

**인터페이스:** `EditorAdapter`는 `value: string`, `onChange(markdown: string): void`, `onOpenLink(target: string): void`를 받는다.

- [ ] React·TypeScript 실행 환경과 테스트 명령 `npm test`, `npm run build`를 구성한다.
- [ ] CodeMirror 기반 Live Preview 후보를 설치하고 제목·굵게·목록·코드 블록·외부 링크·`[[노트 이름]]`·태그의 렌더링, 커서 진입 시 문법 표시, Markdown 왕복 보존 및 링크 열기를 옵시디언과 비교하는 시험 화면을 만든다.
- [ ] 각 항목의 통과 여부와 라이선스·미지원 항목을 `editor-spike.md`에 기록한다. 기본 서식 편집과 원문 보존, 위키 링크 동작이 불가능하면 다음 작업 전에 대안을 시험한다. 결과 문서의 백링크에 이 계획을 추가한다.
- [ ] 편집과 Markdown 왕복, 위키 링크 선택 테스트를 추가하고 `npm test`와 `npm run build` 통과를 확인한다.

## 작업 2: 노트와 연결 모델

**파일:** 생성 `src/graph/model.ts`, `tests/graph/model.test.ts`.

**인터페이스:** `Note = { id: string; title: string; markdown: string }`; `buildGraph(notes: Note[], options: { showTags: boolean; query: string }): GraphData`는 노트·태그 노드와 연결을 반환한다.

- [ ] `[[노트 이름]]`, 없는 대상, 중복 링크, `#태그`, 연결 없는 노트, 검색어와 태그 끄기에 대한 테스트를 작성한다. 없는 대상은 식별 가능한 미존재 노드로 표시하고 열 때 안내한다.
- [ ] 테스트 실패를 확인한 뒤 모델을 구현한다. 코드 블록 내부의 링크·태그는 연결로 해석하지 않는다. 검색은 첫 버전에서 노트 제목과 본문 문자열 일치 필터로 구현하며 옵시디언 고급 검색 문법은 호환성 시험에서 별도 기록한다.
- [ ] `npm test -- tests/graph/model.test.ts` 통과를 확인한다.

## 작업 3: 로컬 Markdown 저장

**파일:** 생성 `server/notes.ts`, `server/index.ts`, `tests/server/notes.test.ts`.

**인터페이스:** `listNotes(): Promise<Note[]>`, `saveNote(id: string, markdown: string): Promise<void>`, `createNote(title: string): Promise<Note>`; HTTP는 `GET /api/notes`, `PUT /api/notes/:id`, `POST /api/notes`를 제공한다.

- [ ] 임시 디렉터리로 읽기·쓰기·생성·재시작 후 보존, 경로 탈출·중복 이름·없는 파일·쓰기 실패를 시험한다.
- [ ] 실패를 확인한 후 지정 디렉터리 내부의 `.md`만 접근하는 API를 구현한다. 임시 파일에 쓴 뒤 교체하고 실패는 오류 응답으로 전달한다. 서버는 기본적으로 localhost에만 바인딩한다.
- [ ] `npm test -- tests/server/notes.test.ts` 통과를 확인한다.

## 작업 4: 그래프

**파일:** 생성 `src/graph/NoteGraph.tsx`, `src/graph/graph.css`, `tests/graph/graph.spec.ts`.

**인터페이스:** `NoteGraph`는 `notes: Note[]`, `selectedId: string | null`, `onSelect(id: string): void`를 받는다.

- [ ] 라이브러리 후보가 자동 배치, 확대·이동·노드 조작과 연결 강조를 지원하는지 작은 화면에서 먼저 검증한다. 불가능하면 해당 조건을 만족하는 다른 기존 라이브러리를 선택한다.
- [ ] 점·반투명 연결선, 커서와 선택 시 연결 강조, 확대 시 제목, 검색 필터, 태그 전환을 구현한다. 필터와 태그 전환에도 기본 노트 모델은 보존한다.
- [ ] 자동 배치, 드래그·확대, 태그 전환 및 검색 결과, 없는 노트 안내를 브라우저 시험으로 확인한다.
- [ ] `npx playwright test tests/graph/graph.spec.ts`와 `npm run build` 통과를 확인한다.

## 작업 5: 편집기와 그래프 연결

**파일:** 생성 `src/editor/NotePanel.tsx`, `src/editor/autosave.ts`, `tests/editor/autosave.test.ts`, `tests/workspace.spec.ts`; 수정 `src/App.tsx`.

**인터페이스:** `NotePanel`은 `note: Note`, `onClose(): void`, `onOpenLink(target: string): void`를 받는다. `createAutosave(save: (id: string, markdown: string) => Promise<void>)`는 노트별 수정·저장 상태를 관리한다.

- [ ] 노트별 변경을 짧은 지연 후 자동 저장하고, 전환 시 이전 노트의 변경을 별도로 보존한다. 저장 실패는 편집기에 표시하고 재시도할 수 있게 한다. 이전 요청이 늦게 끝나도 최신 내용을 덮어쓰지 않게 직렬화한다.
- [ ] 오른쪽 패널을 그래프 위에 겹쳐 표시한다. 패널 밖 그래프 조작을 유지하고, 다른 점 선택 시 같은 패널의 내용을 교체한다. 새 노트, 읽기·편집, 링크 이동과 없는 대상 안내를 연결한다.
- [ ] 저장 지연·실패·재시도·빠른 노트 전환을 단위 시험하고, 패널 개폐 전후 그래프 위치와 패널 밖 조작을 브라우저에서 검증한다.
- [ ] `npm test`와 `npx playwright test tests/workspace.spec.ts` 통과를 확인한다.

## 작업 6: 첫 화면과 최종 검증

**파일:** 생성 `src/home/Home.tsx`, `src/styles/`, `tests/navigation.spec.ts`; 수정 `src/App.tsx`.

- [ ] Floema의 참고 요소를 브라우저에서 살펴보고, 메인 화면과 그래프·편집기 시안을 준비해 사용자와 구체적인 디자인을 정한다.
- [ ] 메인 화면과 그래프 이동 메뉴, 재방문 시 그래프 시작, 메뉴로 메인 복귀를 구현한다. 방문 기록 저장이 불가능하면 첫 화면을 표시하고 계속 사용할 수 있게 한다.
- [ ] 첫 방문·재방문·저장소 삭제/차단, 좁은 화면에서 패널 밖 그래프 조작을 검증한다.
- [ ] `npm test`, `npx playwright test`, `npm run build`를 실행하고 결과를 기록한다. 각 작업은 검증 후 관련 파일만 묶어 커밋한다.

