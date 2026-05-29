-- ============================================================
-- 충북대학교 동아리 플랫폼 · Supabase PostgreSQL Schema
-- ============================================================

-- 학과 목록 (가입 폼 Select Box 용)
CREATE TABLE departments (
  id   SERIAL PRIMARY KEY,
  college TEXT NOT NULL,
  name    TEXT NOT NULL
);

INSERT INTO departments (college, name) VALUES
  ('인문대학','국어국문학과'),('인문대학','영어영문학과'),('인문대학','중어중문학과'),
  ('인문대학','독어독문학과'),('인문대학','불어불문학과'),('인문대학','철학과'),
  ('인문대학','사학과'),('인문대학','고고미술사학과'),
  ('사회과학대학','사회학과'),('사회과학대학','행정학과'),('사회과학대학','정치외교학과'),
  ('사회과학대학','심리학과'),('사회과학대학','사회복지학과'),('사회과학대학','도시공학과'),
  ('자연과학대학','수학과'),('자연과학대학','통계학과'),('자연과학대학','물리학과'),
  ('자연과학대학','화학과'),('자연과학대학','지구환경과학과'),('자연과학대학','천문우주학과'),
  ('경영대학','경영학부'),('경영대학','경영정보학과'),('경영대학','무역학과'),('경영대학','회계학과'),
  ('공과대학','토목공학부'),('공과대학','건축학과'),('공과대학','환경공학과'),
  ('공과대학','화학공학과'),('공과대학','기계공학부'),('공과대학','재료공학과'),('공과대학','안전공학과'),
  ('전자정보대학','전기공학부'),('전자정보대학','전자공학부'),('전자정보대학','소프트웨어학부'),
  ('전자정보대학','정보통신공학부'),('전자정보대학','컴퓨터공학과'),('전자정보대학','제어로봇공학과'),
  ('농업생명환경대학','식물자원학과'),('농업생명환경대학','축산학과'),('농업생명환경대학','환경생태학과'),
  ('농업생명환경대학','농업경제학과'),('농업생명환경대학','바이오시스템공학과'),('농업생명환경대학','식품공학과'),
  ('사범대학','교육학과'),('사범대학','윤리교육과'),('사범대학','역사교육과'),('사범대학','지리교육과'),
  ('사범대학','수학교육과'),('사범대학','물리교육과'),('사범대학','화학교육과'),('사범대학','생물교육과'),
  ('사범대학','체육교육과'),('사범대학','음악교육과'),('사범대학','미술교육과'),
  ('의과대학','의학과'),
  ('약학대학','약학과'),('약학대학','제약학과'),
  ('생활과학대학','식품영양학과'),('생활과학대학','아동복지학과'),('생활과학대학','생활과학부'),
  ('수의과대학','수의학과'),
  ('예술대학','디자인학과'),('예술대학','조형예술학과'),('예술대학','음악학과'),
  ('법과대학','법학부');

-- 사용자 (회원)
CREATE TABLE users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          TEXT UNIQUE NOT NULL,          -- 충북대 웹메일 (@chungbuk.ac.kr)
  name           TEXT NOT NULL,
  student_id     TEXT UNIQUE NOT NULL,          -- 학번
  department     TEXT NOT NULL,
  contact        TEXT NOT NULL,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_president   BOOLEAN NOT NULL DEFAULT FALSE, -- 회장 여부
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 동아리
CREATE TABLE clubs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL,
  description  TEXT,
  category     TEXT NOT NULL,
  president_id UUID NOT NULL REFERENCES users(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 동아리 회원 (가입 신청 포함)
--   role  : president | officer | member | leave | graduate
--   status: pending   | approved | rejected
CREATE TABLE club_members (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id    UUID NOT NULL REFERENCES clubs(id)  ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'member',
  status     TEXT NOT NULL DEFAULT 'pending',
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (club_id, user_id)
);

-- 게시물 (공지사항 / 자료실 / 일반)
--   type  : notice | archive | general
CREATE TABLE posts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id    UUID NOT NULL REFERENCES clubs(id)  ON DELETE CASCADE,
  author_id  UUID NOT NULL REFERENCES users(id),
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'general',
  pinned     BOOLEAN NOT NULL DEFAULT FALSE,
  file_url   TEXT,                               -- 자료실 첨부파일
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 수요조사 (투표)
CREATE TABLE polls (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id         UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  author_id       UUID NOT NULL REFERENCES users(id),
  question        TEXT NOT NULL,
  options         JSONB NOT NULL,  -- [{"id":"1","text":"..."}]
  multiple_choice BOOLEAN NOT NULL DEFAULT FALSE,
  closes_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 투표 응답
CREATE TABLE poll_votes (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id   UUID NOT NULL REFERENCES polls(id)  ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  option_id TEXT NOT NULL,
  voted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (poll_id, user_id, option_id)
);

-- 회비 수입/지출 내역
--   type : income | expense
CREATE TABLE finance_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id     UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  author_id   UUID NOT NULL REFERENCES users(id),
  type        TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  receipt_url TEXT,              -- 영수증 이미지 URL
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 동아리 잔액 뷰 (실시간 계산)
CREATE VIEW club_balances AS
  SELECT
    club_id,
    SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS balance
  FROM finance_records
  GROUP BY club_id;

-- 회비 미납자 관리
CREATE TABLE finance_dues (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id     UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,
  description TEXT,
  paid        BOOLEAN NOT NULL DEFAULT FALSE,
  due_date    DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 하위그룹 (소모임 / TF)
CREATE TABLE sub_groups (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id     UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  created_by  UUID NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 하위그룹 멤버
CREATE TABLE sub_group_members (
  sub_group_id UUID NOT NULL REFERENCES sub_groups(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (sub_group_id, user_id)
);

-- 하위그룹 채팅
CREATE TABLE chat_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_group_id UUID NOT NULL REFERENCES sub_groups(id) ON DELETE CASCADE,
  author_id    UUID NOT NULL REFERENCES users(id),
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── RLS 예시 (Supabase Row Level Security) ──────────────────
ALTER TABLE posts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE polls          ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages  ENABLE ROW LEVEL SECURITY;

-- 승인된 동아리원만 게시물 열람
CREATE POLICY "approved members read posts"
  ON posts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM club_members
      WHERE club_members.club_id = posts.club_id
        AND club_members.user_id = auth.uid()
        AND club_members.status  = 'approved'
    )
  );

-- 회장/임원진만 게시물 작성
CREATE POLICY "officers write posts"
  ON posts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM club_members
      WHERE club_members.club_id = posts.club_id
        AND club_members.user_id = auth.uid()
        AND club_members.role   IN ('president','officer')
        AND club_members.status  = 'approved'
    )
  );
