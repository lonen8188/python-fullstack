-- ============================================================
-- 001-auth.sql
-- Issue #5: 회원가입 및 로그인 인증 기능 구현
-- 담당자: kim8188
--
-- 기존 회원 데이터를 삭제하지 않고 인증 기능을 확장한다.
-- 신규 DB와 기존 DB 모두 적용할 수 있도록 작성한다.
-- ============================================================

USE member_db;


-- ------------------------------------------------------------
-- 1. 기존 회원 테이블 확장
-- ------------------------------------------------------------

ALTER TABLE members

    -- 비밀번호 원문이 아닌 단방향 해시를 저장한다.
    -- 기존 회원은 비밀번호가 없으므로 NULL을 허용한다.
    ADD COLUMN IF NOT EXISTS
        password_hash VARCHAR(255) DEFAULT NULL,

    -- admin: 관리자
    -- member: 일반 회원
    -- 신규 회원에게 관리자 권한을 자동 부여하지 않는다.
    ADD COLUMN IF NOT EXISTS
        role ENUM('admin', 'member')
        NOT NULL DEFAULT 'member',

    -- 기존 회원은 안전한 비밀번호 설정 전까지
    -- 로그인할 수 없도록 기본값을 FALSE로 설정한다.
    -- 회원가입 API에서 정상 등록된 계정만 활성화한다.
    ADD COLUMN IF NOT EXISTS
        is_active BOOLEAN NOT NULL DEFAULT FALSE,

    -- 마지막 로그인 성공 시간을 기록한다.
    ADD COLUMN IF NOT EXISTS
        last_login_at DATETIME DEFAULT NULL;


-- ------------------------------------------------------------
-- 2. 로그인 세션 테이블 생성
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS auth_sessions (

    -- 세션의 고유 식별자
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    -- 로그인한 회원의 ID
    member_id INT NOT NULL,

    -- 세션 토큰 원문 대신 SHA-256 해시를 저장한다.
    -- 실제 토큰이 DB에 노출되는 것을 방지한다.
    token_hash CHAR(64) NOT NULL,

    -- 세션 발급 시간
    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    -- 세션 만료 시간
    expires_at DATETIME NOT NULL,

    -- 로그아웃 등으로 세션이 폐기된 시간
    -- NULL이면 아직 폐기되지 않은 세션이다.
    revoked_at DATETIME DEFAULT NULL,

    PRIMARY KEY (id),

    -- 동일한 세션 토큰의 중복 저장을 방지한다.
    UNIQUE KEY uq_session_token (token_hash),

    -- 회원별 세션 조회 성능을 향상한다.
    KEY idx_session_member (member_id),

    -- 만료된 세션의 검색 및 정리에 사용한다.
    KEY idx_session_expires (expires_at),

    -- 존재하는 회원만 세션을 생성할 수 있다.
    -- 회원 삭제 시 관련 로그인 세션도 함께 삭제한다.
    CONSTRAINT fk_session_member
        FOREIGN KEY (member_id)
        REFERENCES members (id)
        ON DELETE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- ------------------------------------------------------------
-- 3. 애플리케이션 사용자 권한 확장
-- ------------------------------------------------------------

-- 기존 members 테이블의 CRUD 권한은 유지한다.
-- 로그인 세션 관리에 필요한 권한만 추가한다.
-- CREATE, ALTER, DROP 권한은 부여하지 않는다.

GRANT SELECT, INSERT, UPDATE, DELETE
ON member_db.auth_sessions
TO 'app_user'@'%';
