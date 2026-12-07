
# ============================================================
# config.py
# Flask 애플리케이션 통합 환경 설정
#
# 프로젝트: python-fullstack
# GitHub Issue: #5
# 개발 담당자: kim8188
#
# 기존 Flask 및 MariaDB 설정을 유지하면서
# 회원 인증과 쿠키 보안 설정을 추가한다.
# ============================================================

import os

from pathlib import Path
from urllib.parse import urlsplit
from dotenv import load_dotenv


class Config:
    """
    Flask 애플리케이션의 실행 환경을 관리하는 설정 클래스.

    개발 환경에서는 .env 파일을 사용할 수 있으며,
    Docker Compose에서는 환경변수와 Secret을 사용한다.

    Kubernetes에서는 ConfigMap과 Secret을 통해
    동일한 애플리케이션의 실행 환경을 구성한다.
    """

    def __init__(self):

        # ----------------------------------------------------
        # 1. 환경변수 파일 로드
        # ----------------------------------------------------

        # 현재 config.py 파일과 동일한 디렉터리에 있는
        # .env 파일의 절대 경로를 생성한다.
        self.env_file = (
            Path(__file__).resolve().with_name(".env")
        )

        # override=False:
        # Docker Compose 또는 Kubernetes에서 전달한
        # 기존 환경변수를 .env 파일이 덮어쓰지 않도록 한다.
        load_dotenv(self.env_file, override=False)

        # ----------------------------------------------------
        # 2. 애플리케이션 기본 설정
        # ----------------------------------------------------

        # 애플리케이션 이름
        self.APP_NAME = os.getenv(
            "APP_NAME",
            "python-fullstack"
        )

        # 애플리케이션 실행 환경
        self.APP_ENV = os.getenv(
            "APP_ENV",
            "development"
        )

        # ----------------------------------------------------
        # 3. Flask 실행 설정
        # ----------------------------------------------------

        # Flask 서버가 연결을 수신할 IP 주소
        self.FLASK_HOST = os.getenv(
            "FLASK_HOST",
            "127.0.0.1"
        )

        # Flask Backend 서비스 포트
        self.FLASK_PORT = int(
            os.getenv("FLASK_PORT", "5000")
        )

        # 디버그 모드 활성화 여부
        # 운영 환경에서는 반드시 비활성화한다.
        self.FLASK_DEBUG = (
            os.getenv("FLASK_DEBUG", "0") == "1"
        )

        # ----------------------------------------------------
        # 4. MariaDB 연결 설정
        # ----------------------------------------------------

        # Docker Compose 및 Kubernetes에서는
        # DB_HOST에 데이터베이스 서비스 이름을 사용한다.
        self.DB_HOST = os.getenv(
            "DB_HOST",
            "127.0.0.1"
        )

        # MariaDB 기본 서비스 포트
        self.DB_PORT = int(
            os.getenv("DB_PORT", "3306")
        )

        # 회원관리 데이터베이스 이름
        self.DB_NAME = os.getenv(
            "DB_NAME",
            "member_db"
        )

        # 애플리케이션 전용 데이터베이스 계정
        # root 계정을 애플리케이션에서 사용하지 않는다.
        self.DB_USER = os.getenv(
            "DB_USER",
            "app_user"
        )

        # 환경변수 또는 Secret 파일에서
        # 데이터베이스 비밀번호를 읽는다.
        self.DB_PASSWORD = self.read_db_password()

        # ----------------------------------------------------
        # 5. 인증 쿠키 보안 설정 [신규]
        # ----------------------------------------------------

        # AUTH_COOKIE_SECURE=true:
        # HTTPS 연결에서만 인증 쿠키를 전송한다.
        #
        # AUTH_COOKIE_SECURE=false:
        # HTTP 기반 로컬 개발 환경에서 사용한다.
        #
        # 기본값은 보안을 위해 true로 지정한다.
        self.AUTH_COOKIE_SECURE = self.read_boolean(
            "AUTH_COOKIE_SECURE",
            "true"
        )

        # ----------------------------------------------------
        # 6. 인증 요청 허용 출처 설정 [신규]
        # ----------------------------------------------------

        # Origin(요청 출처)은 프로토콜, 호스트,
        # 포트 번호를 포함하는 웹서비스 주소이다.
        #
        # 조원 개발 환경:
        # http://127.0.0.1:3001
        #
        # 운영 환경:
        # 실제 HTTPS 서비스 주소
        #
        # auth_routes.py에서 요청의 Origin 헤더와
        # 이 설정값을 비교하여 CSRF 공격을 방어한다.
        #
        # 설정하지 않으면 상태 변경 요청을 허용하지 않는다.
        self.AUTH_ALLOWED_ORIGIN = os.getenv(
            "AUTH_ALLOWED_ORIGIN",
            ""
        ).strip()

        # ----------------------------------------------------
        # 7. 전체 환경 설정 검증
        # ----------------------------------------------------

        # 잘못된 환경변수 또는 안전하지 않은 설정으로
        # 애플리케이션이 실행되는 것을 방지한다.
        self.validate()

    # --------------------------------------------------------
    # 8. Boolean 환경변수 변환 함수 [신규]
    # --------------------------------------------------------

    @staticmethod
    def read_boolean(name, default):

        # 환경변수는 문자열 형태로 전달되므로
        # Python의 Boolean 자료형으로 변환해야 한다.
        value = os.getenv(
            name,
            default
        ).strip().lower()

        # 참으로 처리할 환경변수 값
        if value in ("true", "1", "yes", "on"):
            return True

        # 거짓으로 처리할 환경변수 값
        if value in ("false", "0", "no", "off"):
            return False

        # 오타가 있는 설정을 임의로 처리하지 않는다.
        raise ValueError(
            f"Invalid boolean value for {name}"
        )

    # --------------------------------------------------------
    # 9. 데이터베이스 비밀번호 읽기
    # --------------------------------------------------------

    @staticmethod
    def read_db_password():
        """
        DB 비밀번호를 읽는 공통 함수.

        DB_PASSWORD:
            기존 개발 환경에서 사용하는 환경변수.

        DB_PASSWORD_FILE:
            Docker Compose 또는 Kubernetes에서
            제공하는 Secret 파일의 경로.

        두 설정을 동시에 사용하지 않는다.
        """

        password = os.getenv(
            "DB_PASSWORD",
            ""
        )

        password_file = os.getenv(
            "DB_PASSWORD_FILE",
            ""
        )

        # 비밀번호 설정 방식이 중복되면 실행을 중단한다.
        if password and password_file:
            raise ValueError(
                "DB_PASSWORD and DB_PASSWORD_FILE "
                "cannot be used together"
            )

        # Secret 파일이 지정된 경우 파일 내용을 읽는다.
        if password_file:
            try:
                password = Path(password_file).read_text(
                    encoding="utf-8"
                ).rstrip("\r\n")

            except (OSError, UnicodeError):
                raise ValueError(
                    "Unable to read DB_PASSWORD_FILE"
                ) from None

        # 비밀번호를 반환하되 화면에 출력하지 않는다.
        return password

    # --------------------------------------------------------
    # 10. 필수 환경 설정 검증
    # --------------------------------------------------------

    def validate(self):
        """
        필수 설정 및 운영 환경의 안전 조건을 검사한다.
        """

        # DB 비밀번호가 설정되지 않으면 실행을 중단한다.
        if not self.DB_PASSWORD:
            raise ValueError(
                "DB_PASSWORD or DB_PASSWORD_FILE is required"
            )

        # Flask 포트 번호의 유효 범위를 검사한다.
        if not 1 <= self.FLASK_PORT <= 65535:
            raise ValueError("Invalid FLASK_PORT")

        # MariaDB 포트 번호의 유효 범위를 검사한다.
        if not 1 <= self.DB_PORT <= 65535:
            raise ValueError("Invalid DB_PORT")

        # 운영 환경에서 Flask 디버그 모드를 금지한다.
        if self.APP_ENV == "production" and self.FLASK_DEBUG:
            raise ValueError(
                "Debug mode is not allowed in production"
            )

        # ----------------------------------------------------
        # 11. 인증 허용 출처 검증 [신규]
        # ----------------------------------------------------

        if self.AUTH_ALLOWED_ORIGIN:

            # URL을 프로토콜, 호스트, 포트 등으로 분리한다.
            origin = urlsplit(self.AUTH_ALLOWED_ORIGIN)

            # Origin에는 경로, 쿼리 문자열,
            # 사용자 인증 정보 등이 포함되면 안 된다.
            if (
                origin.scheme not in ("http", "https")
                or not origin.hostname
                or origin.username is not None
                or origin.password is not None
                or origin.path
                or origin.query
                or origin.fragment
            ):
                raise ValueError(
                    "Invalid AUTH_ALLOWED_ORIGIN"
                )

            # 잘못된 포트 번호가 지정되었는지 검사한다.
            if origin.port is not None:
                if not 1 <= origin.port <= 65535:
                    raise ValueError(
                        "Invalid AUTH_ALLOWED_ORIGIN port"
                    )

            # HTTPS 운영 환경에서는 Secure 쿠키를 강제한다.
            if (
                origin.scheme == "https"
                and not self.AUTH_COOKIE_SECURE
            ):
                raise ValueError(
                    "HTTPS requires secure authentication cookies"
                )

            # Secure 쿠키를 비활성화한 HTTP 환경은
            # 로컬 실습 주소로 제한한다.
            if origin.scheme == "http":
                if (
                    self.AUTH_COOKIE_SECURE
                    or origin.hostname not in (
                        "127.0.0.1",
                        "localhost",
                        "::1"
                    )
                ):
                    raise ValueError(
                        "HTTP authentication is allowed "
                        "only for local development"
                    )

        # 운영 환경에서 인증 허용 주소를 반드시 설정한다.
        if (
            self.APP_ENV == "production"
            and not self.AUTH_ALLOWED_ORIGIN
        ):
            raise ValueError(
                "AUTH_ALLOWED_ORIGIN is required in production"
            )
