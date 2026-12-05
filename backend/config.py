import os
from pathlib import Path

from dotenv import load_dotenv


class Config:
    """
    Flask 애플리케이션의 실행 환경을 관리하는 설정 클래스.

    개발 환경에서는 기존 .env 파일을 사용하고,
    Docker Compose 환경에서는 환경변수와 Secret 파일을 사용한다.
    """

    def __init__(self):

        # config.py와 동일한 디렉터리에 있는 .env 경로를 지정한다.
        # 개발 환경에서 사용하는 기존 설정 파일이다.
        self.env_file = Path(__file__).resolve().with_name(".env")

        # .env 파일의 값을 환경변수로 불러온다.
        # override=False는 이미 설정된 환경변수를 덮어쓰지 않는다.
        # Docker Compose에서 전달한 환경변수를 우선 사용한다.
        load_dotenv(self.env_file, override=False)

        # ----------------------------------------------------
        # Application: 애플리케이션 기본 설정
        # ----------------------------------------------------

        # 애플리케이션의 서비스 이름을 지정한다.
        self.APP_NAME = os.getenv("APP_NAME", "python-fullstack")

        # development 또는 production 실행 환경을 지정한다.
        self.APP_ENV = os.getenv("APP_ENV", "development")

        # ----------------------------------------------------
        # Flask: 웹 애플리케이션 실행 설정
        # ----------------------------------------------------

        # 개발 환경에서는 기본적으로 로컬 연결만 허용한다.
        # 운영 컨테이너에서는 0.0.0.0으로 설정한다.
        self.FLASK_HOST = os.getenv("FLASK_HOST", "127.0.0.1")

        # 환경변수는 문자열이므로 정수형 포트 번호로 변환한다.
        self.FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))

        # FLASK_DEBUG 값이 1일 때만 디버그 모드를 활성화한다.
        self.FLASK_DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"

        # ----------------------------------------------------
        # MariaDB: 데이터베이스 연결 설정
        # ----------------------------------------------------

        # 개발 환경에서는 호스트의 로컬 DB에 연결한다.
        # Compose 환경에서는 db 서비스 이름을 사용한다.
        self.DB_HOST = os.getenv("DB_HOST", "127.0.0.1")

        # MariaDB의 기본 연결 포트는 3306이다.
        self.DB_PORT = int(os.getenv("DB_PORT", "3306"))

        # 회원관리 데이터베이스 이름을 지정한다.
        self.DB_NAME = os.getenv("DB_NAME", "member_db")

        # 관리자 계정이 아닌 애플리케이션 전용 계정을 사용한다.
        self.DB_USER = os.getenv("DB_USER", "app_user")

        # 기존 환경변수 방식 또는 Secret 파일 방식으로
        # 데이터베이스 비밀번호를 읽는다.
        self.DB_PASSWORD = self.read_db_password()

        # 모든 설정을 읽은 후 유효성을 검사한다.
        self.validate()

    @staticmethod
    def read_db_password():
        """
        DB 비밀번호를 읽는 공통 함수.

        DB_PASSWORD:
            기존 개발 환경에서 사용하는 비밀번호 환경변수.

        DB_PASSWORD_FILE:
            Docker Compose에서 제공하는 Secret 파일의 경로.

        두 설정을 동시에 사용하지 않는다.
        """

        # 기존 환경변수 방식의 비밀번호를 읽는다.
        password = os.getenv("DB_PASSWORD", "")

        # Secret 파일 경로를 읽는다.
        # 이 변수에는 비밀번호가 아닌 파일 경로만 저장된다.
        password_file = os.getenv("DB_PASSWORD_FILE", "")

        # 두 설정이 동시에 존재하면 어떤 값을 사용해야 하는지
        # 모호하므로 애플리케이션 실행을 중단한다.
        if password and password_file:
            raise ValueError(
                "DB_PASSWORD and DB_PASSWORD_FILE "
                "cannot be used together"
            )

        # Secret 파일 방식이 설정된 경우 파일을 직접 읽는다.
        if password_file:
            try:
                # UTF-8 인코딩으로 Secret 파일 내용을 읽는다.
                # rstrip은 파일 끝의 CR/LF 줄바꿈만 제거한다.
                # openssl rand 명령이 추가한 줄바꿈을 제거하며,
                # 비밀번호에 포함된 일반 공백은 유지한다.
                password = Path(password_file).read_text(
                    encoding="utf-8"
                ).rstrip("\r\n")

            except (OSError, UnicodeError):
                # 파일 누락, 접근 권한 부족, 인코딩 오류 등이
                # 발생하면 잘못된 설정으로 실행하지 않는다.
                # 비밀번호나 원본 예외 내용을 로그에 노출하지 않는다.
                raise ValueError(
                    "Unable to read DB_PASSWORD_FILE"
                ) from None

        # 읽어온 비밀번호를 Config 객체에 전달한다.
        # 비밀번호를 출력하거나 환경변수에 다시 등록하지 않는다.
        return password

    def validate(self):
        """
        필수 설정 및 운영 환경의 안전 조건을 검사한다.
        """

        # 두 방식 중 어느 쪽에서도 비밀번호를 얻지 못하면
        # 데이터베이스 연결을 진행하지 않는다.
        if not self.DB_PASSWORD:
            raise ValueError(
                "DB_PASSWORD or DB_PASSWORD_FILE is required"
            )

        # TCP 포트 번호의 유효 범위를 검사한다.
        if not 1 <= self.FLASK_PORT <= 65535:
            raise ValueError("Invalid FLASK_PORT")

        if not 1 <= self.DB_PORT <= 65535:
            raise ValueError("Invalid DB_PORT")

        # 운영 환경에서 Flask 디버그 모드 사용을 금지한다.
        if self.APP_ENV == "production" and self.FLASK_DEBUG:
            raise ValueError(
                "Debug mode is not allowed in production"
            )

