
# ============================================================
# auth_repository.py
# 회원 인증 및 로그인 세션 데이터 접근 모듈
#
# GitHub Issue: #5
# 개발 담당자: kim8188
# 개발 브랜치: feature/auth
# ============================================================

from pymysql.err import IntegrityError
from exceptions import DuplicateEmailError


class AuthRepository:

    def __init__(self, database):

        # 기존 Database 객체를 전달받는다.
        # DB 연결 및 트랜잭션 처리를 재사용한다.
        self.database = database

    # --------------------------------------------------------
    # 1. 신규 회원 등록
    # --------------------------------------------------------

    def register(self, name, email, phone, password_hash):

        # 비밀번호 원문은 전달받거나 저장하지 않는다.
        # Service에서 생성한 비밀번호 해시만 저장한다.
        #
        # 일반 회원 권한과 활성화 상태를 서버에서 지정한다.
        # 사용자가 관리자 권한을 직접 지정할 수 없도록 한다.

        sql = """
            INSERT INTO members (
                name,
                email,
                phone,
                password_hash,
                role,
                is_active
            )
            VALUES (%s, %s, %s, %s, 'member', TRUE)
        """

        try:
            with self.database.transaction() as connection:
                with connection.cursor() as cursor:

                    # Parameter Binding(매개변수 바인딩)을 사용한다.
                    # SQL Injection(SQL 삽입 공격)을 방지한다.
                    cursor.execute(
                        sql,
                        (name, email, phone, password_hash)
                    )

                    # 자동 생성된 회원 번호를 반환한다.
                    return cursor.lastrowid

        except IntegrityError as error:

            # MariaDB 오류 코드 1062는
            # UNIQUE 제약조건 위반을 의미한다.
            if error.args[0] == 1062:
                raise DuplicateEmailError(
                    "Email already exists"
                ) from error

            raise

    # --------------------------------------------------------
    # 2. 이메일을 이용한 로그인 대상 회원 조회
    # --------------------------------------------------------

    def find_by_email(self, email):

        # 비밀번호 해시는 Service 내부의 인증 검사에만 사용한다.
        # API 응답으로 반환해서는 안 된다.

        sql = """
            SELECT
                id,
                name,
                email,
                phone,
                password_hash,
                role,
                is_active
            FROM members
            WHERE email = %s
        """

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:

                cursor.execute(sql, (email,))

                # 회원이 존재하지 않으면 None을 반환한다.
                return cursor.fetchone()

    # --------------------------------------------------------
    # 3. 로그인 세션 생성
    # --------------------------------------------------------

    def create_session(
        self,
        member_id,
        token_hash,
        expires_at
    ):

        # 브라우저에는 원본 세션 토큰을 전달하지만
        # DB에는 SHA-256 해시만 저장한다.
        #
        # expires_at은 UTC 기준 만료 시각이다.

        insert_sql = """
            INSERT INTO auth_sessions (
                member_id,
                token_hash,
                created_at,
                expires_at
            )
            VALUES (%s, %s, UTC_TIMESTAMP(), %s)
        """

        update_sql = """
            UPDATE members
            SET last_login_at = UTC_TIMESTAMP(),
                updated_at = updated_at
            WHERE id = %s
              AND is_active = TRUE
        """

        # 로그인 시각 갱신과 세션 생성을
        # 하나의 트랜잭션으로 처리한다.
        #
        # 중간에 오류가 발생하면 모두 ROLLBACK된다.

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:

                # 회원 활성화 상태를 다시 확인하고
                # 트랜잭션 종료까지 해당 회원 행을 잠근다.
                cursor.execute(
                    """
                    SELECT id
                    FROM members
                    WHERE id = %s
                      AND is_active = TRUE
                    FOR UPDATE
                    """,
                    (member_id,)
                )

                if cursor.fetchone() is None:
                    return None

                cursor.execute(
                    update_sql,
                    (member_id,)
                )

                cursor.execute(
                    insert_sql,
                    (
                        member_id,
                        token_hash,
                        expires_at
                    )
                )

                return cursor.lastrowid

    # --------------------------------------------------------
    # 4. 유효한 로그인 세션 조회
    # --------------------------------------------------------

    def find_session(self, token_hash):

        # 다음 조건을 모두 만족해야 인증에 성공한다.
        #
        # 1. 세션 토큰 해시가 일치해야 한다.
        # 2. 로그아웃으로 폐기되지 않아야 한다.
        # 3. 세션 만료 시간이 지나지 않아야 한다.
        # 4. 회원 계정이 활성화되어 있어야 한다.
        #
        # 비밀번호 해시는 조회하지 않는다.

        sql = """
            SELECT
                s.id AS session_id,
                m.id,
                m.name,
                m.email,
                m.phone,
                m.role,
                s.expires_at
            FROM auth_sessions AS s
            INNER JOIN members AS m
                ON s.member_id = m.id
            WHERE s.token_hash = %s
              AND s.revoked_at IS NULL
              AND s.expires_at > UTC_TIMESTAMP()
              AND m.is_active = TRUE
        """

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:

                cursor.execute(
                    sql,
                    (token_hash,)
                )

                return cursor.fetchone()

    # --------------------------------------------------------
    # 5. 로그인 세션 폐기
    # --------------------------------------------------------

    def revoke_session(self, token_hash):

        # 로그아웃 시 서버에 저장된 세션을 폐기한다.
        #
        # 브라우저에서 쿠키만 삭제하는 것이 아니라
        # 기존 세션 토큰도 다시 사용할 수 없도록 한다.

        sql = """
            UPDATE auth_sessions
            SET revoked_at = UTC_TIMESTAMP()
            WHERE token_hash = %s
              AND revoked_at IS NULL
        """

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:

                cursor.execute(
                    sql,
                    (token_hash,)
                )

                # 실제 폐기된 세션이 있는지 반환한다.
                return cursor.rowcount > 0



    # --------------------------------------------------------
    # 로그인 회원 개인정보 수정
    #
    # member_id:
    #   Backend에서 인증된 세션으로 확인한 회원 ID
    #
    # name:
    #   변경할 회원 이름
    #
    # phone:
    #   변경할 전화번호
    #
    # 브라우저에서 전달한 회원 ID를 신뢰하지 않는다.
    # 이메일, 비밀번호, 회원 권한은 수정하지 않는다.
    # --------------------------------------------------------

    def update_profile(self, member_id, name, phone):

        # UPDATE SQL 작성
        #
        # is_active = TRUE:
        #   활성화된 회원만 수정할 수 있도록 제한한다.
        #
        # %s:
        #   PyMySQL의 Parameter Binding(매개변수 바인딩)
        #   SQL Injection(SQL 삽입 공격)을 방지한다.

        update_sql = """
            UPDATE members
            SET
                name = %s,
                phone = %s
            WHERE id = %s
              AND is_active = TRUE
        """

        # 수정된 회원 정보를 조회한다.
        #
        # password_hash는 조회 대상에서 제외한다.
        # 인증에 필요한 공개 회원 정보만 반환한다.

        select_sql = """
            SELECT
                id,
                name,
                email,
                phone,
                role
            FROM members
            WHERE id = %s
              AND is_active = TRUE
        """

        # Transaction(트랜잭션)을 사용하여
        # 정보 수정과 조회를 하나의 작업으로 처리한다.
        #
        # 정상 종료: COMMIT
        # 예외 발생: ROLLBACK

        with self.database.transaction() as connection:

            with connection.cursor() as cursor:

                # 회원 이름과 전화번호 수정

                cursor.execute(
                    update_sql,
                    (name, phone, member_id)
                )

                # 수정된 회원 정보 조회
                #
                # 기존 값과 동일한 값을 입력한 경우에도
                # 정상적으로 회원 정보를 반환한다.

                cursor.execute(
                    select_sql,
                    (member_id,)
                )

                return cursor.fetchone()
