-- ============================================================
-- 01-schema.sql
-- python-fullstack 회원관리 데이터베이스 초기화
-- ============================================================
--
-- [실행 시점]
-- MariaDB 공식 이미지가 새로운 데이터 디렉터리를
-- 초기화할 때 실행하는 SQL 파일이다.
--
-- [작성 목적]
-- 기존 Flask 애플리케이션에서 사용하는 members 테이블을
-- 동일한 구조로 자동 생성한다.
--
-- 데이터베이스 사용자 및 비밀번호는 SQL에 작성하지 않고
-- Docker Compose의 환경변수와 Secret으로 관리한다.
-- ============================================================

-- 회원관리 데이터베이스를 생성한다.
-- 이미 존재하는 경우 다시 생성하지 않는다.
--
-- utf8mb4: 한글 및 다양한 유니코드 문자 저장을 지원한다.
-- utf8mb4_unicode_ci: 유니코드 기반 문자열 비교 규칙이다.
CREATE DATABASE IF NOT EXISTS member_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- 이후 SQL 명령에서 사용할 기본 데이터베이스를 선택한다.
USE member_db;

-- 회원 정보를 저장하는 테이블을 생성한다.
-- 기존 테이블이 존재하면 삭제하거나 덮어쓰지 않는다.
CREATE TABLE IF NOT EXISTS members (

    -- 회원을 구분하는 고유 식별자이다.
    -- AUTO_INCREMENT로 새로운 회원 번호를 자동 생성한다.
    id INT NOT NULL AUTO_INCREMENT,

    -- 회원 이름을 최대 50자까지 저장한다.
    -- NOT NULL로 NULL 값 저장을 제한한다.
    name VARCHAR(50) NOT NULL,

    -- 회원 이메일을 최대 100자까지 저장한다.
    -- 아래 UNIQUE KEY를 통해 중복 이메일을 방지한다.
    email VARCHAR(100) NOT NULL,

    -- 회원 전화번호를 문자열로 저장한다.
    -- 숫자형이 아니므로 앞자리 0과 하이픈을 유지할 수 있다.
    phone VARCHAR(20) NOT NULL,

    -- 회원 등록 시각을 저장한다.
    -- INSERT에서 값을 생략하면 현재 시각을 자동 기록한다.
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- 회원 정보의 마지막 수정 시각을 저장한다.
    -- 실제 데이터가 변경되면 수정 시각을 자동 갱신한다.
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- 회원 번호를 기본 키로 지정한다.
    -- 각 회원을 고유하게 식별한다.
    PRIMARY KEY (id),

    -- 동일한 이메일이 중복 등록되는 것을 방지한다.
    UNIQUE KEY email (email)

-- InnoDB는 트랜잭션과 행 단위 잠금 등을 지원한다.
-- Flask의 COMMIT 및 ROLLBACK 처리에 사용한다.
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
