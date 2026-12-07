
// ============================================================
// page.js
// Python Fullstack 웹서비스 메인 페이지
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 로그인, 회원가입, 통합 대시보드를 연결한다.
// 사용자 인증 상태에 따라 화면을 전환한다.
// 로그인 회원의 개인정보 수정 기능을 연결한다.
// ============================================================


// ------------------------------------------------------------
// 1. Client Component(클라이언트 컴포넌트) 선언
// ------------------------------------------------------------

// Next.js App Router에서는 기본적으로 Server Component를
// 사용한다.
//
// 현재 페이지는 React Hook과 브라우저 이벤트를
// 사용하므로 Client Component로 선언한다.

"use client";


// ------------------------------------------------------------
// 2. React Hook 및 컴포넌트 가져오기
// ------------------------------------------------------------

import { useState } from "react";

// 회원 인증 상태 관리 Custom Hook
import { useAuth } from "@/hooks/useAuth";

// 로그인 화면
import LoginForm from "@/components/LoginForm";

// 회원가입 화면
import RegisterForm from "@/components/RegisterForm";

// 로그인 후 통합 서비스 대시보드
import AuthDashboard from "@/components/AuthDashboard";


// ------------------------------------------------------------
// 3. 메인 페이지 컴포넌트
// ------------------------------------------------------------

export default function Home() {

  // ----------------------------------------------------------
  // 4. 인증 상태 및 인증 함수 가져오기
  // ----------------------------------------------------------

  // useAuth()는 인증 API와 통신하고
  // 현재 로그인 상태를 관리한다.

  const {

    member,
    loading,
    busy,
    error,

    isAuthenticated,
    isAdmin,

    register,
    login,

    // --------------------------------------------------------
    // 개인정보 수정 함수
    //
    // useAuth.js에서 반환하는 updateProfile()을 가져온다.
    //
    // Backend에서 수정된 회원 정보를 반환하면
    // useAuth.js의 setMember()가 실행된다.
    //
    // 이를 통해 로그인 회원 정보와 대시보드 화면이
    // 자동으로 갱신된다.
    // --------------------------------------------------------

    updateProfile,

    logout,

    clearError,

  } = useAuth();


  // ----------------------------------------------------------
  // 5. 미인증 사용자 화면 상태 관리
  // ----------------------------------------------------------

  // login:
  //   로그인 화면
  //
  // register:
  //   회원가입 화면
  //
  // 최초 접속 시 기본 화면은 로그인이다.

  const [authView, setAuthView] = useState("login");


  // 회원가입 성공 등의 안내 메시지를 저장한다.
  const [notice, setNotice] = useState("");


  // ----------------------------------------------------------
  // 6. 회원가입 화면으로 전환
  // ----------------------------------------------------------

  function switchToRegister() {

    // 이전 로그인 오류를 제거한다.
    clearError();

    // 이전 안내 메시지를 제거한다.
    setNotice("");

    // 회원가입 화면으로 변경한다.
    setAuthView("register");

  }


  // ----------------------------------------------------------
  // 7. 로그인 화면으로 전환
  // ----------------------------------------------------------

  function switchToLogin() {

    clearError();

    setNotice("");

    setAuthView("login");

  }


  // ----------------------------------------------------------
  // 8. 회원가입 성공 처리
  // ----------------------------------------------------------

  function handleRegistered() {

    // 회원가입 성공 후 이전 오류를 제거한다.
    clearError();

    // 로그인 화면에서 회원가입 성공 메시지를 표시한다.
    setNotice(
      "회원가입이 완료되었습니다. 로그인해 주세요."
    );

    // 회원가입 성공 후 로그인 화면으로 이동한다.
    setAuthView("login");

  }


  // ----------------------------------------------------------
  // 9. 로그인 처리
  // ----------------------------------------------------------

  async function handleLogin(data) {

    // useAuth.js의 로그인 함수를 실행한다.
    const success = await login(data);

    if (success) {

      // 이전 회원가입 안내 메시지를 제거한다.
      setNotice("");

      // 이후 로그아웃 시 로그인 화면을 표시하도록
      // 미인증 화면 상태를 초기화한다.
      setAuthView("login");

    }

    // LoginForm에 로그인 성공 여부를 반환한다.
    return success;

  }


  // ----------------------------------------------------------
  // 10. 로그아웃 처리
  // ----------------------------------------------------------

  async function handleLogout() {

    // Backend에 로그아웃을 요청한다.
    //
    // Backend에서 세션을 폐기하고
    // 브라우저의 인증 쿠키를 삭제한다.

    const success = await logout();

    if (success) {

      // 로그인 화면으로 돌아갈 때
      // 이전 오류 및 안내 메시지를 제거한다.

      clearError();

      setNotice("");

      setAuthView("login");

    }

    // 로그아웃에 실패하면 기존 대시보드를 유지하고
    // 오류 메시지를 표시한다.

  }


  // ----------------------------------------------------------
  // 11. 최초 인증 상태 확인 화면
  // ----------------------------------------------------------

  // 웹서비스에 접속하거나 새로고침하면
  // useAuth.js에서 GET /api/auth/me를 호출한다.
  //
  // 인증 확인이 끝나기 전에는 로그인 화면이나
  // 회원관리 화면을 표시하지 않는다.
  //
  // 이를 통해 불필요한 화면 깜빡임을 방지한다.

  if (loading) {

    return (

      <main className="auth-page">

        <section
          className="auth-container"
          aria-busy="true"
        >

          <div
            className="auth-card auth-loading"
            role="status"
          >

            <div
              className="auth-spinner"
              aria-hidden="true"
            />

            <h2>인증 상태 확인 중</h2>

            <p>
              로그인 정보를 확인하고 있습니다.
            </p>

          </div>

        </section>

      </main>

    );

  }


  // ----------------------------------------------------------
  // 12. 인증된 사용자 화면
  // ----------------------------------------------------------

  // 로그인에 성공했거나 기존 세션이 유효하면
  // 통합 서비스 대시보드를 표시한다.
  //
  // 관리자 여부는 Backend에서 반환한
  // 회원 권한 정보를 기준으로 결정한다.
  //
  // 개인정보 수정 함수도 Props를 통해 전달한다.
  //
  // page.js
  //   → AuthDashboard.js
  //   → ProfileForm.js
  //
  // ProfileForm에서 개인정보를 수정하면
  // useAuth.js의 updateProfile()이 실행된다.

  if (isAuthenticated) {

    return (

      <AuthDashboard

        // 회원 ID가 변경되면 대시보드를 새로 생성한다.
        // 이름이나 전화번호만 변경되는 경우에는
        // 기존 대시보드 상태를 유지한다.
        key={member.id}

        // 현재 로그인한 회원 정보
        member={member}

        // 관리자 권한 여부
        isAdmin={isAdmin}

        // 개인정보 수정 함수 전달
        //
        // AuthDashboard에서 ProfileForm으로 전달한다.
        //
        // 개인정보 수정 성공 시 최신 회원 정보가
        // React State에 저장되고 화면이 자동 갱신된다.
        onUpdateProfile={updateProfile}

        // 로그아웃 처리 함수
        onLogout={handleLogout}

        // API 요청 처리 상태
        busy={busy}

        // 인증 및 개인정보 수정 오류 메시지
        error={error}

      />

    );

  }


  // ----------------------------------------------------------
  // 13. 회원가입 화면
  // ----------------------------------------------------------

  // 로그인하지 않은 사용자가 회원가입을 선택하면
  // RegisterForm 컴포넌트를 표시한다.

  if (authView === "register") {

    return (

      <RegisterForm

        onRegister={register}

        onRegistered={handleRegistered}

        onSwitchToLogin={switchToLogin}

        busy={busy}

        error={error}

      />

    );

  }


  // ----------------------------------------------------------
  // 14. 기본 로그인 화면
  // ----------------------------------------------------------

  // 인증되지 않은 사용자의 기본 화면이다.
  //
  // 로그인 성공 시 useAuth.js의 member 상태가 변경되고
  // React가 페이지를 다시 렌더링한다.
  //
  // 이후 위의 인증 조건에 따라
  // AuthDashboard가 자동으로 표시된다.

  return (

    <LoginForm

      onLogin={handleLogin}

      onSwitchToRegister={switchToRegister}

      busy={busy}

      error={error}

      notice={notice}

    />

  );

}
