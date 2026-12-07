
// ============================================================
// authApi.js
// Frontend 회원 인증 API 통신 모듈
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 회원가입, 로그인, 인증 상태 확인, 로그아웃을 처리한다.
// ============================================================


// ------------------------------------------------------------
// 1. 기존 API 예외 클래스 재사용
// ------------------------------------------------------------

// memberApi.js에서 사용하는 ApiError 클래스를 가져온다.
//
// 인증 API와 회원관리 API에서 동일한 오류 처리 방식을
// 사용하도록 구성한다.

import { ApiError } from "./memberApi";


// ------------------------------------------------------------
// 2. 인증 API 기본 경로
// ------------------------------------------------------------

// Backend 서버의 IP와 포트를 직접 지정하지 않는다.
//
// 브라우저가 접속한 웹서비스의 동일한 출처를 사용하여
// Nginx 또는 Next.js를 통해 Backend로 요청을 전달한다.
//
// Docker Compose와 Kubernetes 환경에서
// 동일한 Frontend 소스 코드를 사용할 수 있다.

const BASE_URL = "/api/auth";


// ------------------------------------------------------------
// 3. 인증 API 공통 요청 함수
// ------------------------------------------------------------

async function request(path = "", options = {}) {

  // Backend에서 JSON 응답을 받도록 설정한다.
  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  // 회원가입 및 로그인처럼 요청 본문이 있는 경우
  // JSON 형식으로 데이터를 전달한다.
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  // ----------------------------------------------------------
  // 4. HTTP 요청 전송
  // ----------------------------------------------------------

  const response = await fetch(`${BASE_URL}${path}`, {

    // 호출 함수에서 전달한 HTTP Method와
    // 요청 본문 등의 설정을 적용한다.
    ...options,

    headers,

    // 동일한 출처의 요청에 인증 쿠키를 포함한다.
    //
    // HttpOnly 쿠키는 JavaScript에서 직접 읽지 않고
    // 브라우저가 자동으로 관리하고 전송한다.
    credentials: "same-origin",

    // 인증 정보 및 회원 정보에 대한
    // 캐시 사용을 방지한다.
    cache: "no-store",

  });

  // 응답 본문이 없는 HTTP 204 응답을 처리한다.
  if (response.status === 204) {
    return null;
  }

  // ----------------------------------------------------------
  // 5. Backend 응답 데이터 처리
  // ----------------------------------------------------------

  const contentType =
    response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  // ----------------------------------------------------------
  // 6. HTTP 오류 처리
  // ----------------------------------------------------------

  // 400: 입력값 검증 실패
  // 401: 로그인 실패 또는 세션 만료
  // 403: 접근 권한 또는 Origin 검사 실패
  // 409: 이메일 중복
  // 500: Backend 내부 오류

  if (!response.ok) {

    throw new ApiError(
      data?.message || "인증 요청에 실패했습니다.",
      response.status,
      data?.error || "auth_request_error"
    );

  }

  // 정상 응답이지만 JSON 데이터가 없는 경우
  // 올바르지 않은 서버 응답으로 처리한다.
  if (data === null) {

    throw new ApiError(
      "올바른 JSON 응답이 아닙니다.",
      response.status,
      "invalid_response"
    );

  }

  return data;

}


// ------------------------------------------------------------
// 7. 인증 API 객체
// ------------------------------------------------------------

// 다른 Frontend 모듈에서 authApi 객체를 가져와
// 필요한 인증 기능을 호출할 수 있도록 export한다.

export const authApi = {

  // ----------------------------------------------------------
  // 8. 회원가입
  //
  // POST /api/auth/register
  // ----------------------------------------------------------

  register(data) {

    // 이름, 이메일, 전화번호, 비밀번호를 전달한다.
    //
    // 사용자 권한은 Backend에서 member로 결정한다.
    // Frontend에서 관리자 권한을 지정하지 않는다.

    return request("/register", {

      method: "POST",

      body: JSON.stringify(data),

    });

  },


  // ----------------------------------------------------------
  // 9. 로그인
  //
  // POST /api/auth/login
  // ----------------------------------------------------------

  login(data) {

    // 이메일과 비밀번호를 Backend에 전달한다.
    //
    // 인증 성공 시 Backend가 Set-Cookie 헤더를 반환하고
    // 브라우저가 인증 쿠키를 저장한다.
    //
    // 인증 토큰을 localStorage 또는 sessionStorage에
    // 별도로 저장하지 않는다.

    return request("/login", {

      method: "POST",

      body: JSON.stringify(data),

    });

  },


  // ----------------------------------------------------------
  // 10. 현재 로그인 회원 정보 조회
  //
  // GET /api/auth/me
  // ----------------------------------------------------------

  getMe() {

    // 웹서비스에 처음 접속하거나 새로고침할 때
    // 현재 로그인 상태를 확인하기 위해 사용한다.
    //
    // 브라우저가 인증 쿠키를 자동으로 전달한다.
    //
    // 세션이 유효하면 회원 정보가 반환되고
    // 유효하지 않으면 HTTP 401 오류가 발생한다.

    return request("/me", {

      method: "GET",

    });

  },



  // ----------------------------------------------------------
  // 로그인 회원 개인정보 수정
  //
  // HTTP Method: PATCH
  // API: /api/auth/me
  //
  // data:
  //   name  : 변경할 회원 이름
  //   phone : 변경할 전화번호
  //
  // 회원 ID는 전달하지 않는다.
  // Backend가 인증 쿠키를 통해 회원을 식별한다.
  // ----------------------------------------------------------

  updateProfile(data) {

    // 기존 request() 공통 함수를 재사용한다.
    //
    // method:
    //   PATCH를 사용하여 회원 정보 일부를 수정한다.
    //
    // body:
    //   JavaScript 객체를 JSON 문자열로 변환한다.
    //
    // 인증 쿠키 전송 및 HTTP 오류 처리는
    // 기존 request() 함수에서 담당한다.

    return request("/me", {

      method: "PATCH",

      body: JSON.stringify({

        name: data.name,

        phone: data.phone,

      }),

    });

  },


  // ----------------------------------------------------------
  // 11. 로그아웃
  //
  // POST /api/auth/logout
  // ----------------------------------------------------------

  logout() {

    // Backend에서 DB 세션을 폐기하고
    // 브라우저의 인증 쿠키를 삭제하도록 요청한다.
    //
    // 서버 상태를 변경하는 작업이므로 GET이 아닌
    // POST Method를 사용한다.

    return request("/logout", {

      method: "POST",

    });

  },

};
