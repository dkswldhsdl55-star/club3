# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

충북대학교 동아리 플랫폼. 순수 HTML/CSS/JS 프론트엔드로 구성되며 백엔드는 Supabase(PostgreSQL + Auth)를 사용한다. 별도의 빌드 도구나 패키지 매니저가 없다.

## 로컬 실행

```bash
# 프로젝트 디렉토리에서 간단한 HTTP 서버 실행
python3 -m http.server 8080
# 또는
npx serve .
```

이후 브라우저에서 `http://localhost:8080`으로 접근.

## 파일 구조 및 역할

| 파일 | 역할 |
|---|---|
| `index.html` | 동아리 목록 메인 페이지 (비로그인 접근 가능) |
| `login.html` | 로그인 페이지 |
| `signup.html` | 회원가입 (2단계 폼: 기본정보 → 역할 설정) |
| `dashboard.html` | 로그인 후 동아리 관리 대시보드 (메인 앱) |
| `app.js` | `index.html` 전용 JS (동아리 목록 fetch, 필터, 검색, 가입 신청 모달) |
| `style.css` | 전체 공통 CSS 변수 및 컴포넌트 스타일 |
| `schema.sql` | Supabase PostgreSQL 스키마 (DDL + RLS 정책) |

## Supabase 연동 패턴

모든 파일이 동일한 Supabase 프로젝트를 직접 참조한다.

```javascript
const SUPABASE_URL = 'https://lgnatvpxuguiaaisjtlb.supabase.co';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

- CDN: `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`
- 변수명은 `sb` (파일에 따라 `supabase`가 아닌 `sb` 사용 — 과거 명칭 충돌로 통일됨)
- 에러 처리: `.single()` 대신 **`.maybeSingle()`** 사용 (결과 없을 때 406 방지)

## DB 핵심 테이블 관계

```
users ──< club_members >── clubs
                           clubs ──< posts
                           clubs ──< finance_records
                           clubs ──< finance_dues
                           posts ──< comments
```

- `club_members.role`: `president | officer | member | leave | graduate`
- `club_members.status`: `pending | approved | rejected`
- `users.is_president`: boolean — 회장 여부 (가입 시 설정)
- `posts.type`: `notice | archive | general`

## dashboard.html 아키텍처

단일 파일 SPA. 모든 JS가 `<script>` 블록 하나에 인라인.

**핵심 전역 변수**
```javascript
let currentUser = null;   // users 테이블 row
let currentClub  = null;  // clubs 테이블 row
let currentRole  = null;  // 'president' | 'officer' | 'member' | null
let activePostId = null;  // 현재 열린 게시글 ID
let state = {};           // 로컬 상태 (posts, finances, dues, members, polls...)
```

**초기화 흐름** (`window.addEventListener('load', ...)`)
1. `sb.auth.getSession()` → 없으면 `login.html` 리다이렉트
2. `users` 테이블에서 currentUser fetch
3. `is_president`이면 `clubs` 테이블에서 club fetch (`.maybeSingle()`) + `club_members` fallback
4. 일반 부원이면 `club_members`에서 `.maybeSingle()`로 소속 club fetch
5. `loadState()` → `loadPosts()` → `loadFinanceRecords()`
6. `applyRoleVisibility()` → `renderAll()`

**권한 분리 패턴** (`applyRoleVisibility()`)
- `.db-nav-item.admin-only` — 관리자 전용 사이드바 탭
- `.admin-write-btn` — 관리자 전용 등록/수정 버튼
- `#unpaidSection` — 미납자 관리 섹션 (admin 전용)
- `canEdit(post)` — 게시글 수정/삭제 가능 여부 (작성자 or president)

**뷰 전환**: `switchView(viewId, el)` — `.db-view` / `.db-nav-item` active 토글

## signup.html 구조

2단계 폼 (`currentStep` 변수로 관리):
- Step 1: 이름, 학번, 학과(모달 선택), 연락처, 이메일, 비밀번호
- Step 2: 회장 체크박스 → `clubCreateSection` 토글 (인증코드 `cbnu`, 카테고리 선택)

**가입 흐름** (`submitForm()`)
1. `sb.auth.signUp()` → Supabase Auth 계정 생성
2. `users` 테이블 UPSERT
3. 회장이면 `clubs` INSERT → `club_members` INSERT (`role='president'`, `status='approved'`)

## CSS 변수 (style.css)

```css
--primary: #c41230        /* 충북대 빨강 */
--primary-dark: #a00e28
--primary-light: #fde8ec
--border: #e2e8f0
--text: #1e293b
--text-muted: #64748b
```

## 주의사항

- `<script>` 블록 안에 HTML 태그가 들어가면 `SyntaxError: Unexpected token '<'` 발생 — HTML 모달/팝업은 반드시 `</script>` 바깥에 위치
- `comments` 테이블은 schema.sql에 미포함 — 댓글 기능 사용 시 별도 생성 필요
- `sub_groups`, `chat_messages` 테이블은 schema.sql에 있으나 대시보드 UI에서는 제거됨
