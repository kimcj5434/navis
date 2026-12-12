# Navis

개인 컴퓨터에서 Markdown 노트를 기록하고 연결 관계를 탐색하는 웹사이트입니다.

Node.js 22 이상에서 실행합니다.

```bash
npm install
./run.sh dev
```

브라우저에서 `http://127.0.0.1:5173`을 엽니다. 노트는 프로젝트의 `notes/` 폴더에 Markdown 파일로 저장됩니다. 다른 폴더를 사용하려면 `NAVIS_NOTES_DIR` 환경 변수에 해당 경로를 지정한 뒤 실행합니다.

프로덕션 빌드와 실행:

```bash
./run.sh start
```

프로덕션 서버는 `http://127.0.0.1:4311`에서 열립니다. 개발 또는 프로덕션 서버는 `./run.sh stop`으로 종료합니다. 실행 로그는 `.navis-run/server.log`에서 확인할 수 있습니다. 자동 테스트는 `npm test`로 실행합니다.
