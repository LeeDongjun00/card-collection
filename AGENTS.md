# 카드클럽 작업 범위

- `app.js`는 화면·입력, `games.js`는 게임 규칙과 이동 기록을 담당한다. 드래그는 `card-hold.js`, 카드 이동은 `motion.js`, 득점 표시는 `feedback.js`, 캐릭터는 `hamster.js`와 `character.css`에서 시작한다.
- QR 대전의 좌석별 상태와 명령 검증은 `duel.js`, 브라우저 연결은 `room-client.js`, PC 방은 `room-server.mjs`, Android 방은 `android/app/src/main/java/com/cardclub/app/RoomServer.java`에 있다.
- 번들 파일 목록은 `scripts/app-assets.mjs`에서 관리한다. `android/app/src/main/assets/`의 웹 파일과 목록은 `npm run android:assets`로 생성하고 원본을 수정한다.
- `npm run check`와 `npm test`로 검증한다. Android 빌드는 `npm run android:build`, PC 미리보기는 `npm run dev`다.
