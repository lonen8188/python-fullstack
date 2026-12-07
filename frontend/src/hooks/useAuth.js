
// ============================================================
// useAuth.js
// React 회원 인증 상태 관리 Custom Hook
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 회원가입, 로그인, 로그아웃, 로그인 상태를 관리한다.
// ============================================================

"use client";


// ------------------------------------------------------------
// 1. React Hook 및 API 모듈 가져오기
// ------------------------------------------------------------

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import { authApi } from "@/lib/authApi";


// ------------------------------------------------------------
// 2. 오류 메시지 변환 함수
// ------------------------------------------------------------

// Backend에서 반환한 HTTP 상태 코드에 따라
// 사용자에게 표시할 한글 메시지를 생성한다.

function getErrorMessage(error) {

  switch (error?.status) {

    case 400:
      return "입력한 정보를 다시 확인해 주세요.";

    case 401:
      return "이메일 또는 비밀번호를 확인해 주세요.";

    case 403:
      return "허용되지 않은 요청입니다.";

    case 409:
      return "이미 등록된 이메일입니다.";

    case 429:
      return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";

    default:
      return "서버 요청에 실패했습니다. 다시 시도해 주세요.";

  }

}


// ------------------------------------------------------------
// 3. 인증 상태 관리 Custom Hook
// ------------------------------------------------------------

export function useAuth() {

  // 로그인한 회원 정보
  // null이면 현재 로그인하지 않은 상태이다.
  const [member, setMember] = useState(null);

  // 최초 웹서비스 접속 시 인증 확인 상태
  const [loading, setLoading] = useState(true);

  // 회원가입, 로그인, 로그아웃 요청 처리 상태
  const [busy, setBusy] = useState(false);

  // 사용자에게 표시할 오류 메시지
  const [error, setError] = useState("");

  // useRef를 사용하여 중복 요청을 즉시 차단한다.
  //
  // useState는 다음 렌더링에 반영되므로
  // 빠르게 연속 클릭하면 중복 요청이 발생할 수 있다.
  const requestLock = useRef(false);


// ------------------------------------------------------------
// 4. 최초 로그인 상태 확인
// ------------------------------------------------------------

  useEffect(() => {

    // 컴포넌트가 제거된 이후에는
    // 이전 API 응답으로 상태를 변경하지 않는다.
    let cancelled = false;

    async function initializeAuth() {

      try {

        // 브라우저에 저장된 HttpOnly 쿠키를 이용하여
        // Backend에 현재 로그인 상태를 확인한다.
        const data = await authApi.getMe();

        if (!cancelled) {

          setMember(data.member);

        }

      } catch (error) {

        if (!cancelled) {

          setMember(null);

          // HTTP 401은 로그인하지 않은 정상적인 상태이다.
          // 최초 접속 화면에 오류 메시지를 표시하지 않는다.
          if (error.status !== 401) {

            setError(getErrorMessage(error));

          }

        }

      } finally {

        // 성공 또는 실패 여부와 관계없이
        // 최초 인증 확인 작업을 종료한다.
        if (!cancelled) {

          setLoading(false);

        }

      }

    }

    initializeAuth();

    // 컴포넌트 제거 시 실행되는 Cleanup(정리) 함수
    return () => {

      cancelled = true;

    };

  }, []);


// ------------------------------------------------------------
// 5. 공통 인증 요청 처리 함수
// ------------------------------------------------------------

// 회원가입, 로그인, 로그아웃에서 반복되는
// 요청 상태 관리 및 오류 처리 코드를 공통화한다.

  const runAuthAction = useCallback(async (action) => {

    // 이미 인증 요청이 진행 중이면 중복 실행하지 않는다.
    if (requestLock.current) {

      return false;

    }

    requestLock.current = true;

    setBusy(true);
    setError("");

    try {

      await action();

      // 요청 성공
      return true;

    } catch (error) {

      // 요청 실패 시 사용자용 오류 메시지를 저장한다.
      setError(getErrorMessage(error));

      return false;

    } finally {

      // 성공 또는 실패 여부와 관계없이
      // 요청 잠금 및 처리 상태를 해제한다.
      requestLock.current = false;

      setBusy(false);

    }

  }, []);


// ------------------------------------------------------------
// 6. 회원가입
// ------------------------------------------------------------

  const register = useCallback(async (data) => {

    return runAuthAction(async () => {

      // 회원가입 API를 호출한다.
      await authApi.register(data);

      // 회원가입만으로 자동 로그인하지 않는다.
      // 호출한 화면에서 성공 여부를 확인하고
      // 로그인 화면으로 전환한다.

    });

  }, [runAuthAction]);


// ------------------------------------------------------------
// 7. 로그인
// ------------------------------------------------------------

  const login = useCallback(async (data) => {

    return runAuthAction(async () => {

      // 이메일과 비밀번호를 Backend로 전달한다.
      const result = await authApi.login(data);

      // Backend에서 반환한 회원 정보를 저장한다.
      //
      // 인증 토큰은 HttpOnly 쿠키로 관리되므로
      // React 상태에 별도로 저장하지 않는다.
      setMember(result.member);

    });

  }, [runAuthAction]);




  // ----------------------------------------------------------
  // 로그인 회원 개인정보 수정
  //
  // data:
  //   name  : 변경할 회원 이름
  //   phone : 변경할 전화번호
  //
  // Backend에서 반환한 최신 회원 정보를
  // React State에 저장하여 화면을 자동 갱신한다.
  // ----------------------------------------------------------

  const updateProfile = useCallback(

    async (data) => {

      // 기존 runAuthAction()을 재사용한다.
      //
      // 중복 요청 방지
      // 처리 중 상태 관리
      // 오류 메시지 관리
      // 성공 및 실패 여부 반환

      return runAuthAction(async () => {

        let result;

        try {

          // Backend 개인정보 수정 API 호출
          //
          // PATCH /api/auth/me

          result = await authApi.updateProfile(data);

        } catch (error) {

          // HTTP 401:
          // 세션이 만료되었거나 인증이 유효하지 않다.
          //
          // 로그인 회원 상태를 제거하여
          // 로그인 화면으로 돌아가도록 한다.

          if (error.status === 401) {

            setMember(null);

          }

          // 기존 공통 오류 처리 함수로 전달한다.

          throw error;

        }

        // Backend에서 반환한 최신 회원 정보 저장
        //
        // React가 상태 변경을 감지하여
        // 대시보드 및 회원 정보 화면을 다시 렌더링한다.

        setMember(result.member);

      });

    },

    // Dependency Array(의존성 배열)
    //
    // runAuthAction이 변경될 때만
    // updateProfile 함수를 다시 생성한다.

    [runAuthAction]

  );




// ------------------------------------------------------------
// 8. 로그아웃
// ------------------------------------------------------------

  const logout = useCallback(async () => {

    return runAuthAction(async () => {

      // Backend에서 세션을 폐기하고
      // 브라우저의 인증 쿠키를 삭제하도록 요청한다.
      await authApi.logout();

      // 서버의 로그아웃 성공 응답을 받은 이후에
      // React 회원 정보를 제거한다.
      //
      // 로그아웃 요청에 실패하면 로그인 상태를 유지하여
      // 사용자에게 다시 시도할 수 있도록 한다.
      setMember(null);

    });

  }, [runAuthAction]);


// ------------------------------------------------------------
// 9. 인증 상태 초기화
// ------------------------------------------------------------

// 다른 API에서 세션 만료에 따른 HTTP 401 응답을
// 받은 경우 화면의 인증 상태를 초기화할 수 있다.
//
// 이 함수 자체는 서버 세션을 폐기하지 않는다.
// 실제 로그아웃은 반드시 logout()을 사용한다.

  const clearAuth = useCallback(() => {

    setMember(null);
    setError("");

  }, []);


// ------------------------------------------------------------
// 10. 오류 메시지 초기화
// ------------------------------------------------------------

// 로그인 화면과 회원가입 화면을 전환할 때
// 이전 화면의 오류 메시지를 제거한다.

  const clearError = useCallback(() => {

    setError("");

  }, []);


// ------------------------------------------------------------
// 11. 인증 여부 및 관리자 권한 계산
// ------------------------------------------------------------

// 별도의 useState를 사용하지 않고
// 현재 회원 정보를 기준으로 상태를 계산한다.
//
// 이를 통해 회원 정보와 인증 상태가
// 서로 일치하지 않는 문제를 방지한다.

  const isAuthenticated = Boolean(member);

  const isAdmin = member?.role === "admin";


// ------------------------------------------------------------
// 12. 외부 컴포넌트에 인증 상태 및 함수 제공
// ------------------------------------------------------------

  return {

    // 인증 상태
    member,
    loading,
    busy,
    error,

    // 인증 여부 및 권한
    isAuthenticated,
    isAdmin,

    // 인증 관련 함수
    register,
    login,
    updateProfile,
    logout,

    // 상태 초기화 함수
    clearAuth,
    clearError,

  };

}
