
# ============================================================
# app.py
# python-fullstack Flask 애플리케이션 진입점
#
# GitHub Issue: #5
# 개발 담당자: kim8188
# 개발 브랜치: feature/auth
#
# 기존 회원관리 기능과 신규 인증 기능을 통합한다.
# ============================================================

from flask import Flask, jsonify, request, g

from werkzeug.exceptions import (
    HTTPException,
    Forbidden
)

from config import Config
from db import Database

# 기존 회원관리 모듈
from repositories.member_repository import MemberRepository
from services.member_service import MemberService
from routes.member_routes import create_member_blueprint

# 신규 회원 인증 모듈
from repositories.auth_repository import AuthRepository
from services.auth_service import AuthService

from routes.auth_routes import (
    create_auth_blueprint,
    get_auth_token,
    require_trusted_origin
)

# 기존 애플리케이션 예외 클래스
from exceptions import (
    ValidationError,
    MemberNotFoundError,
    DuplicateEmailError
)


# ------------------------------------------------------------
# 1. Application Factory(애플리케이션 생성 함수)
# ------------------------------------------------------------

def create_app(config=None):

    # 외부에서 설정 객체를 전달하지 않으면
    # 기본 Config 객체를 생성한다.
    if config is None:
        config = Config()

    # Flask 애플리케이션 생성
    app = Flask(__name__)

    # --------------------------------------------------------
    # 2. 애플리케이션 기본 설정
    # --------------------------------------------------------

    app.config["APP_NAME"] = config.APP_NAME
    app.config["APP_ENV"] = config.APP_ENV

    # HTTP 요청 본문의 최대 크기를 64KB로 제한한다.
    # 현재 회원관리 및 인증 JSON 요청에 적용한다.
    #
    # 향후 AI Vision 파일 업로드 기능을 구현할 때
    # 업로드 API에 별도의 크기 제한 정책을 적용한다.
    app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

    # JSON 응답에서 한글을 정상적으로 출력한다.
    app.json.ensure_ascii = False

    # --------------------------------------------------------
    # 3. 인증 보안 설정 [신규]
    # --------------------------------------------------------

    # config.py에서 읽은 인증 환경변수를
    # Flask 내부 설정에 등록한다.
    #
    # auth_routes.py에서 current_app.config를 통해
    # 아래 설정값을 사용할 수 있다.

    app.config["AUTH_COOKIE_SECURE"] = (
        config.AUTH_COOKIE_SECURE
    )

    app.config["AUTH_ALLOWED_ORIGIN"] = (
        config.AUTH_ALLOWED_ORIGIN
    )

    # --------------------------------------------------------
    # 4. Database 객체 생성
    # --------------------------------------------------------

    # 회원관리 및 인증 Repository에서
    # 동일한 Database 객체를 재사용한다.
    #
    # 실제 DB 연결은 transaction() 호출 시 생성된다.
    database = Database(config)

    # --------------------------------------------------------
    # 5. 기존 회원관리 모듈 생성
    # --------------------------------------------------------

    repository = MemberRepository(database)

    service = MemberService(repository)

    # --------------------------------------------------------
    # 6. 신규 인증 모듈 생성
    # --------------------------------------------------------

    # 인증 관련 SQL을 처리하는 Repository
    auth_repository = AuthRepository(database)

    # 비밀번호 해시 및 세션 인증을 처리하는 Service
    auth_service = AuthService(auth_repository)

    # --------------------------------------------------------
    # 7. Blueprint 등록
    # --------------------------------------------------------

    # 기존 회원관리 API 등록
    # 공통 경로: /api/members
    app.register_blueprint(
        create_member_blueprint(service)
    )

    # 신규 회원 인증 API 등록
    # 공통 경로: /api/auth
    app.register_blueprint(
        create_auth_blueprint(auth_service)
    )

    # --------------------------------------------------------
    # 8. 기존 회원관리 API 인증 및 권한 검사
    # --------------------------------------------------------

    @app.before_request
    def protect_member_api():

        # Flask가 요청을 처리하기 전에 실행된다.
        #
        # 기존 members Blueprint에 속한 요청만 검사한다.
        # 로그인, 회원가입, Health Check는 차단하지 않는다.
        if request.blueprint != "members":
            return None

        # 브라우저가 전달한 인증 쿠키를 조회한다.
        token = get_auth_token()

        # 세션 만료 여부, 폐기 여부,
        # 회원 활성화 상태를 검사한다.
        #
        # 인증 실패 시 HTTP 401 Unauthorized를 반환한다.
        member = auth_service.authenticate(token)

        # g는 Flask의 요청 단위 저장 공간이다.
        # 현재 요청에서 인증된 회원 정보를 재사용할 수 있다.
        g.current_member = member

        # 데이터 변경 요청은 Origin을 추가로 검사한다.
        # CSRF 공격을 방지하기 위한 처리이다.
        if request.method not in (
            "GET",
            "HEAD",
            "OPTIONS"
        ):
            require_trusted_origin()

        # 관리자는 기존 회원 CRUD 기능을 사용할 수 있다.
        if member["role"] == "admin":
            return None

        # 일반 회원은 자신의 개별 회원 정보만 조회한다.
        #
        # 다른 회원의 ID를 URL에 직접 입력하더라도
        # 해당 회원 정보에 접근할 수 없도록 검사한다.
        if (
            request.method in ("GET", "HEAD")
            and request.endpoint == "members.get_member"
            and request.view_args
            and request.view_args.get("member_id")
                == member["id"]
        ):
            return None

        # 일반 회원의 전체 회원 조회 및
        # 기존 CRUD 변경 요청을 차단한다.
        #
        # HTTP 403 Forbidden:
        # 인증은 성공했지만 요청에 필요한 권한이 없는 상태
        raise Forbidden(
            "You do not have permission for this operation"
        )

    # --------------------------------------------------------
    # 9. 회원 정보 응답 캐시 방지
    # --------------------------------------------------------

    @app.after_request
    def protect_member_response(response):

        # 개인정보가 브라우저나 중간 프록시의
        # 캐시에 저장되지 않도록 설정한다.
        if request.blueprint == "members":
            response.headers["Cache-Control"] = "no-store"

        return response

    # --------------------------------------------------------
    # 10. Backend 기본 API
    # --------------------------------------------------------

    @app.get("/")
    def index():

        return jsonify({
            "service": config.APP_NAME,
            "environment": config.APP_ENV,
            "message": "Flask backend is running"
        })

    # --------------------------------------------------------
    # 11. Health Check(상태 확인) API
    # --------------------------------------------------------

    @app.get("/api/health")
    def health():

        # Docker Compose 및 Kubernetes에서
        # Backend 프로세스의 응답 상태를 확인한다.
        #
        # 로그인 없이 호출할 수 있어야 한다.
        # 이 API는 DB 연결 상태까지 검사하지는 않는다.

        return jsonify({
            "status": "ok",
            "service": config.APP_NAME
        })

    # --------------------------------------------------------
    # 12. 입력값 검증 오류 처리
    # --------------------------------------------------------

    @app.errorhandler(ValidationError)
    def handle_validation_error(error):

        return jsonify({
            "error": "validation_error",
            "message": str(error)
        }), 400

    # --------------------------------------------------------
    # 13. 회원 정보 조회 오류 처리
    # --------------------------------------------------------

    @app.errorhandler(MemberNotFoundError)
    def handle_not_found(error):

        return jsonify({
            "error": "member_not_found",
            "message": str(error)
        }), 404

    # --------------------------------------------------------
    # 14. 이메일 중복 오류 처리
    # --------------------------------------------------------

    @app.errorhandler(DuplicateEmailError)
    def handle_duplicate_email(error):

        return jsonify({
            "error": "duplicate_email",
            "message": str(error)
        }), 409

    # --------------------------------------------------------
    # 15. HTTP 예외 처리
    # --------------------------------------------------------

    @app.errorhandler(HTTPException)
    def handle_http_error(error):

        # 기존 HTTP 상태 코드와 응답 헤더를 유지하면서
        # 오류 응답을 JSON 형식으로 변환한다.
        #
        # 401: 로그인 인증 실패
        # 403: 접근 권한 부족 또는 CSRF 검사 실패
        # 404: 존재하지 않는 API 경로
        # 405: 허용되지 않는 HTTP Method

        response = error.get_response()

        response.set_data(
            app.json.dumps({
                "error": error.name,
                "message": error.description
            })
        )

        response.content_type = "application/json"

        return response

    # --------------------------------------------------------
    # 16. 예상하지 못한 서버 오류 처리
    # --------------------------------------------------------

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):

        # 상세 오류는 서버 로그에 기록한다.
        # 클라이언트에는 내부 시스템 정보를 노출하지 않는다.
        app.logger.exception(
            "Unexpected application error"
        )

        return jsonify({
            "error": "internal_server_error",
            "message": "An unexpected error occurred"
        }), 500

    # 생성 및 설정이 완료된 Flask 객체를 반환한다.
    return app


# ------------------------------------------------------------
# 17. Flask 애플리케이션 생성
# ------------------------------------------------------------

# Gunicorn은 app:app을 통해 아래 객체를 실행한다.
config = Config()

app = create_app(config)


# ------------------------------------------------------------
# 18. Python 직접 실행 지원
# ------------------------------------------------------------

# python app.py로 실행할 때만 Flask 개발 서버를 시작한다.
# Docker Compose에서는 기존 Gunicorn을 사용한다.

if __name__ == "__main__":

    app.run(
        host=config.FLASK_HOST,
        port=config.FLASK_PORT,
        debug=config.FLASK_DEBUG
    )
