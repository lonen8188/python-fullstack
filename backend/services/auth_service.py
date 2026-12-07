
# ============================================================
# auth_service.py
# 회원가입 및 로그인 인증 비즈니스 로직
#
# GitHub Issue: #5
# 개발 담당자: kim8188
# 개발 브랜치: feature/auth
# ============================================================

import re
import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from werkzeug.exceptions import Unauthorized
from exceptions import ValidationError


class AuthService:

    # --------------------------------------------------------
    # 1. 인증 정책 설정
    # --------------------------------------------------------

    # 로그인 세션의 유효 시간은 8시간으로 설정한다.
    # 세션이 만료되면 다시 로그인해야 한다.
    SESSION_HOURS = 8

    # 비밀번호 최소 및 최대 길이를 제한한다.
    # 지나치게 긴 비밀번호 입력으로 인한 자원 낭비를 방지한다.
    PASSWORD_MIN_LENGTH = 12
    PASSWORD_MAX_LENGTH = 128

    # 이메일의 기본적인 입력 형식을 검사한다.
    # 실제 이메일 소유권을 확인하는 기능은 아니다.
    EMAIL_PATTERN = re.compile(
        r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    )

    def __init__(self, repository):

        # 인증 Repository 객체를 전달받는다.
        # Service에서 직접 SQL을 실행하지 않는다.
        self.repository = repository

        # 존재하지 않는 회원도 비밀번호 해시 검사를 수행한다.
        # 로그인 응답 시간 차이를 이용한 계정 추측을 줄인다.
        self.dummy_hash = generate_password_hash(
            secrets.token_urlsafe(32),
            method="scrypt"
        )

    # --------------------------------------------------------
    # 2. 입력 데이터 검증
    # --------------------------------------------------------

    def _validate_text(
        self,
        data,
        field,
        max_length
    ):

        # 문자열이 아닌 입력값을 차단한다.
        value = data.get(field)

        if not isinstance(value, str):
            raise ValidationError(
                f"{field} must be a string"
            )

        # 이름, 이메일, 전화번호의 앞뒤 공백을 제거한다.
        value = value.strip()

        if not value:
            raise ValidationError(
                f"{field} is required"
            )

        if len(value) > max_length:
            raise ValidationError(
                f"{field} is too long"
            )

        return value

    def _validate_email(self, data):

        # MariaDB email 컬럼의 최대 길이는 100자이다.
        email = self._validate_text(
            data,
            "email",
            100
        ).lower()

        if not self.EMAIL_PATTERN.fullmatch(email):
            raise ValidationError(
                "Invalid email format"
            )

        return email

    def _validate_password(self, data):

        password = data.get("password")

        if not isinstance(password, str):
            raise ValidationError(
                "Password must be a string"
            )

        # 비밀번호는 strip()을 사용하지 않는다.
        # 사용자가 입력한 공백도 비밀번호의 일부로 취급한다.
        if not (
            self.PASSWORD_MIN_LENGTH
            <= len(password)
            <= self.PASSWORD_MAX_LENGTH
        ):
            raise ValidationError(
                "Password must be between 12 and 128 characters"
            )

        return password

    # --------------------------------------------------------
    # 3. 세션 토큰 해시 생성
    # --------------------------------------------------------

    @staticmethod
    def _hash_token(token):

        # 세션 토큰은 충분한 난수로 생성되므로
        # SHA-256 해시를 사용하여 DB에 저장한다.
        #
        # 사용자 비밀번호에는 SHA-256 단독 사용 대신
        # scrypt와 같은 비밀번호 전용 해시를 사용한다.

        return hashlib.sha256(
            token.encode("utf-8")
        ).hexdigest()

    # --------------------------------------------------------
    # 4. 회원가입
    # --------------------------------------------------------

    def register(self, data):

        # JSON 객체인지 확인한다.
        if not isinstance(data, dict):
            raise ValidationError(
                "Valid JSON object is required"
            )

        # 기존 MariaDB 테이블의 컬럼 길이에 맞춰 검증한다.
        name = self._validate_text(data, "name", 50)
        email = self._validate_email(data)
        phone = self._validate_text(data, "phone", 20)

        password = self._validate_password(data)

        # 비밀번호 원문 대신 단방향 해시를 생성한다.
        # Werkzeug가 Salt(무작위 값)를 자동 생성한다.
        #
        # scrypt는 비밀번호 대입 공격의 비용을 높이기 위한
        # 비밀번호 전용 키 유도 함수이다.

        password_hash = generate_password_hash(
            password,
            method="scrypt"
        )

        # 신규 회원은 Repository에서 일반 회원으로 등록된다.
        # 클라이언트가 전달한 role 값은 사용하지 않는다.
        member_id = self.repository.register(
            name,
            email,
            phone,
            password_hash
        )

        # API 응답에 비밀번호와 비밀번호 해시를 포함하지 않는다.
        return {
            "id": member_id,
            "name": name,
            "email": email,
            "phone": phone,
            "role": "member"
        }

    # --------------------------------------------------------
    # 5. 로그인
    # --------------------------------------------------------

    def login(self, data):

        if not isinstance(data, dict):
            raise ValidationError(
                "Valid JSON object is required"
            )

        email = self._validate_email(data)
        password = data.get("password")

        if (
            not isinstance(password, str)
            or not password
            or len(password) > self.PASSWORD_MAX_LENGTH
        ):
            raise Unauthorized(
                "Invalid email or password"
            )

        # 이메일을 기준으로 회원 정보를 조회한다.
        member = self.repository.find_by_email(email)

        # 회원이 없거나 비밀번호가 설정되지 않은 경우에도
        # 해시 검사 작업을 수행한다.
        password_hash = (
            member["password_hash"]
            if member and member["password_hash"]
            else self.dummy_hash
        )

        password_valid = check_password_hash(
            password_hash,
            password
        )

        # 회원 존재 여부, 계정 상태, 비밀번호를 검사한다.
        # 실패 원인을 구체적으로 노출하지 않는다.
        if (
            not member
            or not member["password_hash"]
            or not member["is_active"]
            or not password_valid
        ):
            raise Unauthorized(
                "Invalid email or password"
            )

        # 암호학적으로 안전한 32바이트 난수를 생성한다.
        # 브라우저 쿠키에 전달할 원본 세션 토큰이다.
        token = secrets.token_urlsafe(32)

        # DB에는 원본 토큰 대신 해시를 저장한다.
        token_hash = self._hash_token(token)

        # UTC 기준으로 세션 만료 시간을 계산한다.
        # MariaDB DATETIME에 저장하기 위해 시간대 표시는 제거한다.
        expires_at = (
            datetime.now(timezone.utc)
            + timedelta(hours=self.SESSION_HOURS)
        ).replace(tzinfo=None)

        # 세션 생성과 마지막 로그인 시간 갱신을 요청한다.
        session_id = self.repository.create_session(
            member["id"],
            token_hash,
            expires_at
        )

        # 로그인 처리 중 회원이 비활성화되었을 경우 차단한다.
        if session_id is None:
            raise Unauthorized(
                "Invalid email or password"
            )

        # 원본 토큰은 Route 내부에서 쿠키 발급에만 사용한다.
        # JSON 응답 본문에는 포함하지 않는다.
        return {
            "token": token,
            "max_age": self.SESSION_HOURS * 3600,
            "member": {
                "id": member["id"],
                "name": member["name"],
                "email": member["email"],
                "phone": member["phone"],
                "role": member["role"]
            }
        }

    # --------------------------------------------------------
    # 6. 로그인 세션 확인
    # --------------------------------------------------------

    def authenticate(self, token):

        # 쿠키가 없거나 형식이 올바르지 않으면 인증을 거부한다.
        if (
            not isinstance(token, str)
            or not re.fullmatch(r"[A-Za-z0-9_-]{43}", token)
        ):
            raise Unauthorized(
                "Authentication required"
            )

        token_hash = self._hash_token(token)

        # Repository에서 만료 여부, 폐기 여부,
        # 회원 활성화 상태를 함께 검사한다.
        member = self.repository.find_session(
            token_hash
        )

        if member is None:
            raise Unauthorized(
                "Session expired or invalid"
            )

        # 인증에 성공한 회원 정보만 반환한다.
        return {
            "id": member["id"],
            "name": member["name"],
            "email": member["email"],
            "phone": member["phone"],
            "role": member["role"]
        }

    # --------------------------------------------------------
    # 7. 로그아웃
    # --------------------------------------------------------

    def logout(self, token):

        # 이미 로그아웃했거나 쿠키가 없는 경우에도
        # 로그아웃 요청을 안전하게 종료할 수 있도록 한다.
        if (
            not isinstance(token, str)
            or not re.fullmatch(r"[A-Za-z0-9_-]{43}", token)
        ):
            return False

        token_hash = self._hash_token(token)

        # DB에 저장된 세션을 폐기한다.
        # Route에서는 브라우저 쿠키도 함께 삭제한다.
        return self.repository.revoke_session(
            token_hash
        )

    # --------------------------------------------------------
    # 로그인 회원 개인정보 수정
    #
    # token:
    #   브라우저 인증 쿠키에서 전달받은 세션 토큰
    #
    # data:
    #   브라우저에서 전달받은 JSON 데이터
    #
    # 수정 허용 항목:
    #   name  : 회원 이름
    #   phone : 전화번호
    #
    # 회원 ID, 이메일, 비밀번호, 권한은
    # 이 메서드에서 수정할 수 없다.
    # --------------------------------------------------------

    def update_profile(self, token, data):

        # ----------------------------------------------------
        # 1. 로그인 세션 인증
        # ----------------------------------------------------

        # 기존 authenticate() 메서드를 재사용한다.
        #
        # 유효하지 않은 토큰, 만료된 세션,
        # 비활성화된 회원은 인증에 실패한다.

        member = self.authenticate(token)


        # ----------------------------------------------------
        # 2. 요청 데이터 형식 검증
        # ----------------------------------------------------

        # JSON 데이터가 Python Dictionary(딕셔너리)
        # 형태인지 확인한다.

        if not isinstance(data, dict):

            raise ValidationError(
                "Invalid profile data"
            )


        # ----------------------------------------------------
        # 3. 수정 허용 항목 제한
        # ----------------------------------------------------

        # Allowlist(허용 목록)를 사용한다.
        #
        # name과 phone만 전달할 수 있다.
        #
        # id, email, role, password_hash 등의
        # 필드가 포함된 요청은 거부한다.
        #
        # 이를 통해 Mass Assignment
        # (허용되지 않은 필드의 일괄 수정)를 방지한다.

        allowed_fields = {"name", "phone"}

        if set(data.keys()) != allowed_fields:

            raise ValidationError(
                "Only name and phone can be updated"
            )


        # ----------------------------------------------------
        # 4. 회원 이름 검증
        # ----------------------------------------------------

        # 기존 _validate_text() 메서드를 재사용한다.
        #
        # 빈 문자열 검사
        # 문자열 자료형 검사
        # 앞뒤 공백 제거
        # 최대 50자 제한

        name = self._validate_text(
            data,
            "name",
            50
        )


        # ----------------------------------------------------
        # 5. 전화번호 검증
        # ----------------------------------------------------

        # MariaDB members 테이블의
        # phone VARCHAR(20) 설정에 맞춰 제한한다.

        phone = self._validate_text(
            data,
            "phone",
            20
        )


        # ----------------------------------------------------
        # 6. 인증된 회원 ID 추출
        # ----------------------------------------------------

        # 브라우저에서 회원 ID를 전달받지 않는다.
        #
        # 인증된 세션에서 확인한 회원 ID를 사용한다.
        # 다른 회원의 ID를 임의로 지정할 수 없다.

        member_id = member["id"]


        # ----------------------------------------------------
        # 7. Repository 호출
        # ----------------------------------------------------

        # AuthRepository에서 MariaDB UPDATE를 실행한다.
        #
        # SQL 실행과 트랜잭션 처리는
        # Repository 계층에서 담당한다.

        updated_member = self.repository.update_profile(
            member_id,
            name,
            phone
        )


        # ----------------------------------------------------
        # 8. 수정 결과 확인
        # ----------------------------------------------------

        # 회원이 삭제되었거나 비활성화되어
        # 조회 결과가 없는 경우 인증 오류를 반환한다.

        if updated_member is None:

            raise Unauthorized(
                "Invalid or expired session"
            )


        # ----------------------------------------------------
        # 9. 수정된 회원 정보 반환
        # ----------------------------------------------------

        # 비밀번호 해시와 세션 토큰은 포함하지 않는다.
        #
        # 반환된 회원 정보는 Frontend의
        # 로그인 회원 상태 갱신에 사용한다.

        return updated_member
