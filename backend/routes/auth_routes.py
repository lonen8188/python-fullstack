
# ============================================================
# auth_routes.py
# 회원가입 및 로그인 인증 API
#
# GitHub Issue: #5
# 개발 담당자: kim8188
# 개발 브랜치: feature/auth
# ============================================================

from flask import (
    Blueprint,
    jsonify,
    request,
    current_app
)

from werkzeug.exceptions import Forbidden
from exceptions import ValidationError


# ------------------------------------------------------------
# 1. 인증 쿠키 이름
# ------------------------------------------------------------

# 로그인 시 발급하고 인증 및 로그아웃 시 사용하는
# 브라우저 쿠키의 이름이다.
AUTH_COOKIE_NAME = "auth_token"


# ------------------------------------------------------------
# 2. 인증 쿠키 조회
# ------------------------------------------------------------

def get_auth_token():

    # 브라우저가 HTTP 요청에 포함한 쿠키를 조회한다.
    # 쿠키가 없으면 None을 반환한다.
    #
    # 이후 회원관리 API에서도 이 함수를 재사용한다.

    return request.cookies.get(AUTH_COOKIE_NAME)


# ------------------------------------------------------------
# 3. CSRF 요청 방어
# ------------------------------------------------------------

def require_trusted_origin():

    # CSRF(Cross-Site Request Forgery):
    # 사용자가 로그인한 상태에서 다른 사이트가
    # 사용자의 권한으로 요청을 보내는 공격이다.
    #
    # Origin 헤더를 서버에서 설정한 허용 주소와 비교한다.
    # 클라이언트가 전달한 Host 헤더를 신뢰하지 않는다.

    origin = request.headers.get("Origin")

    allowed_origin = current_app.config.get(
        "AUTH_ALLOWED_ORIGIN"
    )

    # 허용 주소가 설정되지 않았거나
    # 요청 출처가 일치하지 않으면 요청을 거부한다.
    #
    # Origin이 없는 요청도 허용하지 않는다.

    if (
        not allowed_origin
        or origin != allowed_origin
    ):
        raise Forbidden("Invalid request origin")


# ------------------------------------------------------------
# 4. 인증 Blueprint 생성
# ------------------------------------------------------------

def create_auth_blueprint(service):

    # 기존 member_routes.py와 동일한 방식으로
    # 인증 Service 객체를 전달받는다.
    #
    # 모든 인증 API의 공통 경로는 /api/auth이다.

    blueprint = Blueprint(
        "auth",
        __name__,
        url_prefix="/api/auth"
    )

    # --------------------------------------------------------
    # 5. JSON 요청 데이터 검사
    # --------------------------------------------------------

    def get_json_data():

        # JSON 형식의 요청만 허용한다.
        if not request.is_json:
            raise ValidationError(
                "Content-Type must be application/json"
            )

        data = request.get_json(silent=True)

        # JSON 배열이나 잘못된 JSON 데이터를 차단한다.
        if not isinstance(data, dict):
            raise ValidationError(
                "Valid JSON object is required"
            )

        return data

    # --------------------------------------------------------
    # 6. 인증 API 공통 보안 설정
    # --------------------------------------------------------

    @blueprint.before_request
    def protect_auth_requests():

        # 서버의 상태를 변경하는 요청에 대해
        # 요청 출처를 검사한다.
        #
        # 로그인 CSRF 공격도 방지하기 위해
        # 로그인 및 회원가입 요청에도 적용한다.

        if request.method not in (
            "GET",
            "HEAD",
            "OPTIONS"
        ):
            require_trusted_origin()

    @blueprint.after_request
    def prevent_auth_cache(response):

        # 회원 정보 및 인증 관련 응답이
        # 브라우저나 중간 프록시에 저장되지 않도록 한다.

        response.headers["Cache-Control"] = "no-store"

        return response

    # --------------------------------------------------------
    # 7. 회원가입 API
    #
    # POST /api/auth/register
    # --------------------------------------------------------

    @blueprint.post("/register")
    def register():

        # Frontend에서 전달한 회원가입 정보를 조회한다.
        data = get_json_data()

        # Service에서 입력값 검증, 비밀번호 해시 생성,
        # 신규 회원 등록을 수행한다.
        member = service.register(data)

        # 회원가입 성공 시 HTTP 201 Created를 반환한다.
        # 비밀번호 및 비밀번호 해시는 반환하지 않는다.
        #
        # 회원가입 이후 별도로 로그인하도록 구성한다.

        return jsonify({
            "message": "Registration successful",
            "member": member
        }), 201

    # --------------------------------------------------------
    # 8. 로그인 API
    #
    # POST /api/auth/login
    # --------------------------------------------------------

    @blueprint.post("/login")
    def login():

        data = get_json_data()

        # 이메일 및 비밀번호 검증 후
        # 새로운 로그인 세션을 생성한다.
        result = service.login(data)

        # 기존 로그인 쿠키가 있다면 이전 세션을 폐기한다.
        # 새로운 로그인 세션으로 교체하기 위한 처리이다.
        old_token = get_auth_token()

        if old_token:
            service.logout(old_token)

        # 응답 본문에는 회원 정보만 포함한다.
        # 세션 토큰은 JSON 응답에 포함하지 않는다.

        response = jsonify({
            "message": "Login successful",
            "member": result["member"]
        })

        # Secure 설정은 기본적으로 True이다.
        #
        # HTTP 개발 환경에서는 명시적으로 False를 설정한다.
        # HTTPS 운영 환경에서는 반드시 True를 사용한다.

        secure_cookie = current_app.config.get(
            "AUTH_COOKIE_SECURE",
            True
        )

        # 브라우저에 로그인 인증 쿠키를 발급한다.
        response.set_cookie(

            # 쿠키 이름
            key=AUTH_COOKIE_NAME,

            # Service에서 생성한 원본 세션 토큰
            value=result["token"],

            # 쿠키 유효 시간: 기본 8시간
            max_age=result["max_age"],

            # JavaScript에서 쿠키를 읽지 못하도록 제한
            httponly=True,

            # HTTPS 연결에서만 쿠키를 전송하도록 설정
            secure=secure_cookie,

            # 다른 사이트에서 발생한 요청에 대한
            # 쿠키 전송을 제한하여 CSRF 위험을 줄인다.
            samesite="Strict",

            # 웹서비스 전체 경로에서 인증 쿠키 사용
            path="/"
        )

        return response, 200

    # --------------------------------------------------------
    # 9. 현재 로그인 회원 조회 API
    #
    # GET /api/auth/me
    # --------------------------------------------------------

    @blueprint.get("/me")
    def get_current_member():

        # 브라우저의 인증 쿠키를 조회한다.
        token = get_auth_token()

        # Service에서 세션의 유효성을 검사한다.
        #
        # 인증에 실패하면 HTTP 401을 반환한다.
        # 인증에 성공하면 현재 로그인 회원을 반환한다.

        member = service.authenticate(token)

        return jsonify({
            "member": member
        }), 200

    # --------------------------------------------------------
    # 10. 로그아웃 API
    #
    # POST /api/auth/logout
    # --------------------------------------------------------

    @blueprint.post("/logout")
    def logout():

        # 브라우저가 전달한 인증 쿠키를 조회한다.
        token = get_auth_token()

        # DB에 저장된 로그인 세션을 폐기한다.
        # 폐기된 토큰은 다시 인증에 사용할 수 없다.
        service.logout(token)

        response = jsonify({
            "message": "Logout successful"
        })

        # 브라우저에 저장된 인증 쿠키도 삭제한다.
        # 발급 시 사용한 쿠키 이름과 경로를 동일하게 지정한다.

        response.delete_cookie(
            key=AUTH_COOKIE_NAME,
            path="/",
            httponly=True,
            secure=current_app.config.get(
                "AUTH_COOKIE_SECURE",
                True
            ),
            samesite="Strict"
        )

        return response, 200

    # --------------------------------------------------------
    # 11. 인증 Blueprint 반환
    # --------------------------------------------------------

    # app.py에서 register_blueprint()를 호출하면
    # 위에서 정의한 인증 API가 Flask에 등록된다.

    # --------------------------------------------------------
    # 로그인 회원 개인정보 수정 API
    #
    # HTTP Method: PATCH
    # URL: /api/auth/me
    #
    # 로그인한 회원의 이름과 전화번호를 수정한다.
    #
    # 회원 ID는 브라우저에서 전달받지 않고
    # 인증된 세션을 통해 확인한다.
    # --------------------------------------------------------

    @blueprint.patch("/me")
    def update_profile():

        # ----------------------------------------------------
        # 1. 인증 쿠키에서 세션 토큰 추출
        # ----------------------------------------------------

        # 기존 get_auth_token() 함수를 재사용한다.
        #
        # HttpOnly Cookie(HTTP 전용 쿠키)에 저장된
        # 인증 토큰을 가져온다.

        token = get_auth_token()


        # ----------------------------------------------------
        # 2. JSON 요청 데이터 추출
        # ----------------------------------------------------

        # 기존 get_json_data() 함수를 재사용한다.
        #
        # Content-Type과 JSON 데이터 형식을 확인한다.
        #
        # 수정 대상은 이름과 전화번호이다.

        data = get_json_data()


        # ----------------------------------------------------
        # 3. Service 계층 호출
        # ----------------------------------------------------

        # Service 계층에서 다음 작업을 수행한다.
        #
        # - 로그인 세션 인증
        # - 수정 허용 항목 확인
        # - 이름 및 전화번호 검증
        # - 인증된 회원 ID 확인
        # - Repository 개인정보 수정 호출

        member = service.update_profile(
            token,
            data
        )


        # ----------------------------------------------------
        # 4. 수정 결과 JSON 응답
        # ----------------------------------------------------

        # 수정된 회원 정보를 Frontend에 반환한다.
        #
        # Frontend는 반환된 회원 정보를 이용하여
        # 대시보드와 로그인 회원 상태를 갱신한다.
        #
        # HTTP 200:
        #   개인정보 수정 요청이 정상 처리되었음을 의미한다.
        #
        # 비밀번호 해시와 세션 토큰은 반환하지 않는다.

        return jsonify({

            "message": "Profile updated successfully",

            "member": member

        }), 200


    return blueprint
