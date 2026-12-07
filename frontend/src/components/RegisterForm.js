
// ============================================================
// RegisterForm.js
// 회원가입 화면 컴포넌트
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 사용자 정보를 입력받아 신규 회원 계정을 생성한다.
// ============================================================

"use client";

import { useState } from "react";


// ------------------------------------------------------------
// 1. 회원가입 컴포넌트
// ------------------------------------------------------------

// 부모 컴포넌트에서 Props(전달 속성)를 받는다.
//
// onRegister:
//   useAuth.js의 register() 함수
//
// onRegistered:
//   회원가입 성공 후 로그인 화면으로 전환하는 함수
//
// onSwitchToLogin:
//   회원가입을 취소하고 로그인 화면으로 전환하는 함수
//
// busy:
//   회원가입 요청 처리 여부
//
// error:
//   Backend에서 발생한 인증 오류 메시지

export default function RegisterForm({
  onRegister,
  onRegistered,
  onSwitchToLogin,
  busy = false,
  error = "",
}) {

  // ----------------------------------------------------------
  // 2. 회원가입 입력 상태 관리
  // ----------------------------------------------------------

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  // 비밀번호 표시 및 숨기기 상태
  const [showPassword, setShowPassword] = useState(false);

  // Frontend 입력값 검증 오류 메시지
  const [validationError, setValidationError] = useState("");


  // ----------------------------------------------------------
  // 3. 회원가입 요청 처리
  // ----------------------------------------------------------

  async function handleSubmit(event) {

    // HTML Form의 기본 제출 동작을 방지한다.
    // 페이지 새로고침 없이 API 요청을 수행한다.
    event.preventDefault();

    // 요청 처리 중에는 중복 실행하지 않는다.
    if (busy) {
      return;
    }

    // 이전 입력값 검증 오류를 제거한다.
    setValidationError("");


    // --------------------------------------------------------
    // 4. 입력 데이터 정규화
    // --------------------------------------------------------

    // 이름과 전화번호의 앞뒤 공백을 제거한다.
    const normalizedName = name.trim();

    const normalizedPhone = phone.trim();

    // 이메일은 앞뒤 공백을 제거하고 소문자로 변환한다.
    const normalizedEmail = email.trim().toLowerCase();

    // 비밀번호는 공백도 실제 비밀번호의 일부일 수 있으므로
    // trim()을 사용하지 않는다.


    // --------------------------------------------------------
    // 5. 필수 입력값 검사
    // --------------------------------------------------------

    if (
      !normalizedName ||
      !normalizedEmail ||
      !normalizedPhone ||
      !password ||
      !confirmPassword
    ) {

      setValidationError(
        "모든 항목을 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 6. 이름 길이 검사
    // --------------------------------------------------------

    // MariaDB members 테이블의 name 컬럼은
    // VARCHAR(50)으로 정의되어 있다.

    if (normalizedName.length > 50) {

      setValidationError(
        "이름은 50자 이하로 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 7. 이메일 검사
    // --------------------------------------------------------

    // Backend와 동일한 기본 이메일 형식 검사를 수행한다.
    // 실제 이메일 소유권을 확인하는 기능은 아니다.

    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

    if (
      normalizedEmail.length > 100 ||
      !emailPattern.test(normalizedEmail)
    ) {

      setValidationError(
        "올바른 이메일 주소를 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 8. 전화번호 길이 검사
    // --------------------------------------------------------

    // MariaDB members 테이블의 phone 컬럼은
    // VARCHAR(20)으로 정의되어 있다.

    if (normalizedPhone.length > 20) {

      setValidationError(
        "전화번호는 20자 이하로 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 9. 비밀번호 길이 검사
    // --------------------------------------------------------

    // Backend의 AuthService 정책과 동일하게
    // 최소 12자, 최대 128자로 제한한다.

    if (
      password.length < 12 ||
      password.length > 128
    ) {

      setValidationError(
        "비밀번호는 12자 이상 128자 이하로 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 10. 비밀번호 일치 여부 검사
    // --------------------------------------------------------

    if (password !== confirmPassword) {

      setValidationError(
        "비밀번호와 비밀번호 확인이 일치하지 않습니다."
      );

      return;

    }


    // --------------------------------------------------------
    // 11. 회원가입 API 호출
    // --------------------------------------------------------

    // 비밀번호 확인값은 Frontend에서만 사용한다.
    // Backend에는 실제 회원가입에 필요한 정보만 전달한다.
    //
    // role, is_active 등의 권한 관련 데이터는
    // Frontend에서 전달하지 않는다.
    //
    // Backend에서 일반 회원 권한을 부여하고
    // 비밀번호를 해시하여 MariaDB에 저장한다.

    const success = await onRegister({

      name: normalizedName,

      email: normalizedEmail,

      phone: normalizedPhone,

      password,

    });


    // --------------------------------------------------------
    // 12. 민감한 입력값 초기화
    // --------------------------------------------------------

    // 요청 처리 후 비밀번호를 화면 상태에서 제거한다.
    setPassword("");

    setConfirmPassword("");

    setShowPassword(false);


    // --------------------------------------------------------
    // 13. 회원가입 성공 처리
    // --------------------------------------------------------

    if (success) {

      setName("");

      setEmail("");

      setPhone("");

      setValidationError("");

      // 부모 컴포넌트에 회원가입 성공을 알린다.
      //
      // 자동 로그인하지 않고 로그인 화면으로 이동한다.
      onRegistered();

    }

  }


  // ----------------------------------------------------------
  // 14. 오류 메시지 선택
  // ----------------------------------------------------------

  const displayError = validationError || error;


  // ----------------------------------------------------------
  // 15. 회원가입 화면 렌더링
  // ----------------------------------------------------------

  return (

    <main className="auth-page">

      <section className="auth-container">

        {/* 서비스 브랜드 영역 */}

        <header className="auth-brand">

          <div
            className="auth-brand-icon"
            aria-hidden="true"
          >
            AI
          </div>

          <div>

            <h1>Python Fullstack</h1>

            <p>AI Vision Platform</p>

          </div>

        </header>


        {/* 회원가입 카드 */}

        <div className="auth-card">

          <div className="auth-heading">

            <h2>회원가입</h2>

            <p>
              새로운 계정을 생성하고 서비스를 이용하세요.
            </p>

          </div>


          {/* 입력값 검증 및 Backend 오류 표시 */}

          {displayError && (

            <div
              className="auth-error"
              role="alert"
            >

              {displayError}

            </div>

          )}


          {/* 회원가입 입력 Form */}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            aria-busy={busy}
          >


            {/* 이름 입력 */}

            <div className="auth-field">

              <label htmlFor="register-name">
                이름
              </label>

              <input
                id="register-name"
                name="name"
                type="text"
                placeholder="이름을 입력하세요"
                autoComplete="name"
                maxLength={50}
                value={name}
                onChange={(event) => {

                  setName(event.target.value);
                  setValidationError("");

                }}
                disabled={busy}
                required
              />

            </div>


            {/* 이메일 입력 */}

            <div className="auth-field">

              <label htmlFor="register-email">
                이메일
              </label>

              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="example@email.com"
                autoComplete="email"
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


            {/* 전화번호 입력 */}

            <div className="auth-field">

              <label htmlFor="register-phone">
                전화번호
              </label>

              <input
                id="register-phone"
                name="phone"
                type="tel"
                placeholder="010-0000-0000"
                autoComplete="tel"
                maxLength={20}
                value={phone}
                onChange={(event) => {

                  setPhone(event.target.value);
                  setValidationError("");

                }}
                disabled={busy}
                required
              />

            </div>


            {/* 비밀번호 입력 */}

            <div className="auth-field">

              <label htmlFor="register-password">
                비밀번호
              </label>

              <div className="auth-password-field">

                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="12자 이상 입력하세요"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  value={password}
                  onChange={(event) => {

                    setPassword(event.target.value);
                    setValidationError("");

                  }}
                  aria-describedby="register-password-help"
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
                  aria-controls="register-password register-confirm-password"
                  aria-label="비밀번호 표시"
                  aria-pressed={showPassword}
                  disabled={busy}
                >

                  {showPassword ? "숨기기" : "보기"}

                </button>

              </div>

              {/* 비밀번호 정책 안내 */}

              <small
                id="register-password-help"
                className="auth-help"
              >

                비밀번호는 12자 이상 128자 이하로 설정하세요.

              </small>

            </div>


            {/* 비밀번호 확인 입력 */}

            <div className="auth-field">

              <label htmlFor="register-confirm-password">
                비밀번호 확인
              </label>

              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="비밀번호를 다시 입력하세요"
                autoComplete="new-password"
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => {

                  setConfirmPassword(event.target.value);
                  setValidationError("");

                }}
                disabled={busy}
                required
              />

            </div>


            {/* 회원가입 요청 버튼 */}

            <button
              type="submit"
              className="auth-submit"
              disabled={busy}
            >

              {busy ? "회원가입 처리 중..." : "회원가입"}

            </button>

          </form>


          {/* 로그인 화면 전환 */}

          <div className="auth-switch">

            <p>이미 계정이 있으신가요?</p>

            <button
              type="button"
              className="auth-link"
              onClick={onSwitchToLogin}
              disabled={busy}
            >

              로그인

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
