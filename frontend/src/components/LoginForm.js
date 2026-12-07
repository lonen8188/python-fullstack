
// ============================================================
// LoginForm.js
// 회원 로그인 화면 컴포넌트
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 이메일과 비밀번호를 입력받아 로그인 요청을 처리한다.
// ============================================================

"use client";

import { useState } from "react";


// ------------------------------------------------------------
// 1. 로그인 화면 컴포넌트
// ------------------------------------------------------------

// 부모 컴포넌트에서 Props(전달 속성)를 받는다.
//
// onLogin:
//   useAuth.js의 login() 함수
//
// onSwitchToRegister:
//   회원가입 화면으로 전환하는 함수
//
// busy:
//   인증 요청 처리 여부
//
// error:
//   Backend 인증 실패 시 표시할 오류 메시지
//
// notice:
//   회원가입 성공 등의 안내 메시지

export default function LoginForm({
  onLogin,
  onSwitchToRegister,
  busy = false,
  error = "",
  notice = "",
}) {

  // ----------------------------------------------------------
  // 2. 사용자 입력 상태 관리
  // ----------------------------------------------------------

  // 이메일 입력값
  const [email, setEmail] = useState("");

  // 비밀번호 입력값
  const [password, setPassword] = useState("");

  // 비밀번호 표시 여부
  const [showPassword, setShowPassword] = useState(false);

  // Frontend 입력값 검증 오류
  const [validationError, setValidationError] = useState("");


  // ----------------------------------------------------------
  // 3. 로그인 요청 처리
  // ----------------------------------------------------------

  async function handleSubmit(event) {

    // HTML Form의 기본 제출 동작을 방지한다.
    //
    // 페이지 전체를 새로고침하지 않고
    // JavaScript를 통해 Backend API를 호출한다.
    event.preventDefault();

    // 인증 요청이 처리 중이면 중복 실행하지 않는다.
    if (busy) {
      return;
    }

    // 이전 입력값 검증 오류를 초기화한다.
    setValidationError("");

    // 이메일의 앞뒤 공백을 제거하고 소문자로 변환한다.
    const normalizedEmail = email.trim().toLowerCase();

    // 필수 입력값을 확인한다.
    if (!normalizedEmail || !password) {

      setValidationError(
        "이메일과 비밀번호를 입력해 주세요."
      );

      return;

    }

    // 비밀번호 최대 길이는 Backend 정책과 동일하게
    // 128자로 제한한다.
    if (password.length > 128) {

      setValidationError(
        "비밀번호는 128자 이하로 입력해 주세요."
      );

      return;

    }

    // --------------------------------------------------------
    // 4. useAuth.js 로그인 함수 호출
    // --------------------------------------------------------

    // onLogin()은 인증 성공 시 true,
    // 인증 실패 시 false를 반환한다.
    //
    // 비밀번호는 공백도 실제 비밀번호의 일부일 수 있으므로
    // trim()을 적용하지 않는다.

    const success = await onLogin({

      email: normalizedEmail,

      password,

    });

    // 로그인 성공 여부와 관계없이
    // 입력한 비밀번호를 화면 상태에서 제거한다.
    setPassword("");

    // 비밀번호 표시 상태도 초기화한다.
    setShowPassword(false);

    if (success) {

      setValidationError("");

    }

    // 로그인 성공 후 화면 전환은
    // 부모 컴포넌트에서 인증 상태를 기준으로 처리한다.

  }


  // ----------------------------------------------------------
  // 5. 화면에 표시할 오류 메시지 결정
  // ----------------------------------------------------------

  // Frontend 입력값 검증 오류를 우선 표시하고,
  // 해당 오류가 없으면 Backend 오류를 표시한다.

  const displayError = validationError || error;


  // ----------------------------------------------------------
  // 6. 로그인 화면 렌더링
  // ----------------------------------------------------------

  return (

    <main className="auth-page">

      <section className="auth-container">

        {/* 서비스 브랜드 영역 */}

        <header className="auth-brand">

          <div className="auth-brand-icon" aria-hidden="true">
            AI
          </div>

          <div>

            <h1>Python Fullstack</h1>

            <p>AI Vision Platform</p>

          </div>

        </header>


        {/* 로그인 카드 영역 */}

        <div className="auth-card">

          <div className="auth-heading">

            <h2>로그인</h2>

            <p>
              서비스를 이용하려면 로그인해 주세요.
            </p>

          </div>


          {/* 회원가입 성공 등 안내 메시지 */}

          {notice && (

            <div
              className="auth-notice"
              role="status"
            >

              {notice}

            </div>

          )}


          {/* 입력값 검증 및 인증 오류 메시지 */}

          {displayError && (

            <div
              className="auth-error"
              role="alert"
            >

              {displayError}

            </div>

          )}


          {/* 로그인 입력 Form */}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            aria-busy={busy}
          >

            {/* 이메일 입력 영역 */}

            <div className="auth-field">

              <label htmlFor="login-email">
                이메일
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="example@email.com"
                autoComplete="username"
                maxLength={100}
                value={email}
                onChange={(event) => {

                  setEmail(event.target.value);
                  setValidationError("");

                }}
                disabled={busy}
                required
              />

            </div>


            {/* 비밀번호 입력 영역 */}

            <div className="auth-field">

              <label htmlFor="login-password">
                비밀번호
              </label>

              <div className="auth-password-field">

                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="비밀번호를 입력하세요"
                  autoComplete="current-password"
                  maxLength={128}
                  value={password}
                  onChange={(event) => {

                    setPassword(event.target.value);
                    setValidationError("");

                  }}
                  disabled={busy}
                  required
                />


                {/* 비밀번호 표시 및 숨기기 버튼 */}

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => {

                    setShowPassword((previous) => !previous);

                  }}
                  aria-controls="login-password"
                  aria-label="비밀번호 표시"
                  aria-pressed={showPassword}
                  disabled={busy}
                >

                  {showPassword ? "숨기기" : "보기"}

                </button>

              </div>

            </div>


            {/* 로그인 요청 버튼 */}

            <button
              type="submit"
              className="auth-submit"
              disabled={busy}
            >

              {busy ? "로그인 처리 중..." : "로그인"}

            </button>

          </form>


          {/* 회원가입 화면 전환 영역 */}

          <div className="auth-switch">

            <p>아직 회원이 아니신가요?</p>

            <button
              type="button"
              className="auth-link"
              onClick={onSwitchToRegister}
              disabled={busy}
            >

              회원가입

            </button>

          </div>

        </div>


        {/* 서비스 하단 안내 */}

        <footer className="auth-footer">

          Python Fullstack · AI Vision Service

        </footer>

      </section>

    </main>

  );

}
