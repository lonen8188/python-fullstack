
// ============================================================
// ProfileForm.js
// 로그인 회원 개인정보 수정 컴포넌트
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
// ============================================================

"use client";

import { useState } from "react";


// ------------------------------------------------------------
// 1. 개인정보 수정 컴포넌트
//
// member:
//   현재 로그인한 회원 정보
//
// onUpdateProfile:
//   useAuth.js의 개인정보 수정 함수
//
// busy:
//   API 요청 처리 중 상태
//
// error:
//   Backend 요청 실패 메시지
// ------------------------------------------------------------

export default function ProfileForm({

  member,
  onUpdateProfile,
  busy = false,
  error = "",

}) {

  // ----------------------------------------------------------
  // 2. 입력값 상태 관리
  //
  // 기존 회원 정보를 초기 입력값으로 사용한다.
  // 이메일, 회원 ID, 권한은 수정하지 않는다.
  // ----------------------------------------------------------

  const [name, setName] = useState(member.name);

  const [phone, setPhone] = useState(member.phone);

  const [validationError, setValidationError] = useState("");

  const [notice, setNotice] = useState("");


  // ----------------------------------------------------------
  // 3. 변경 여부 확인
  //
  // 기존 회원 정보와 입력값을 비교한다.
  // 변경된 내용이 없으면 저장 버튼을 비활성화한다.
  // ----------------------------------------------------------

  const isChanged =
    name !== member.name ||
    phone !== member.phone;


  // ----------------------------------------------------------
  // 4. 개인정보 수정 요청
  // ----------------------------------------------------------

  async function handleSubmit(event) {

    // HTML Form의 기본 페이지 이동을 방지한다.
    event.preventDefault();

    // 중복 요청 또는 변경되지 않은 요청을 방지한다.
    if (busy || !isChanged) {
      return;
    }

    setValidationError("");
    setNotice("");

    // 입력값 앞뒤 공백 제거
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();


    // --------------------------------------------------------
    // 5. Frontend 입력값 검증
    //
    // 사용자에게 입력 오류를 즉시 안내한다.
    //
    // 실제 보안 검증은 Backend에서도 수행한다.
    // Frontend 검증만으로는 보안을 보장할 수 없다.
    // --------------------------------------------------------

    if (!trimmedName || trimmedName.length > 50) {

      setValidationError(
        "이름은 1자 이상 50자 이하로 입력해 주세요."
      );

      return;

    }

    if (!trimmedPhone || trimmedPhone.length > 20) {

      setValidationError(
        "전화번호는 1자 이상 20자 이하로 입력해 주세요."
      );

      return;

    }


    // --------------------------------------------------------
    // 6. 개인정보 수정 API 호출
    //
    // ProfileForm
    //   → useAuth
    //   → authApi
    //   → Flask
    //   → MariaDB
    //
    // 회원 ID나 권한은 요청 데이터에 포함하지 않는다.
    // --------------------------------------------------------

    const success = await onUpdateProfile({

      name: trimmedName,

      phone: trimmedPhone,

    });


    // --------------------------------------------------------
    // 7. 수정 결과 처리
    //
    // 성공하면 useAuth에서 회원 상태를 갱신한다.
    // 대시보드의 회원 이름도 자동으로 변경된다.
    // --------------------------------------------------------

    if (success) {

      setName(trimmedName);
      setPhone(trimmedPhone);

      setNotice(
        "개인정보가 수정되었습니다."
      );

    }

  }


  // ----------------------------------------------------------
  // 8. 변경 취소
  //
  // 아직 저장하지 않은 입력값을 제거하고
  // 현재 저장된 회원 정보로 복원한다.
  //
  // Backend에는 별도의 요청을 보내지 않는다.
  // ----------------------------------------------------------

  function handleReset() {

    setName(member.name);
    setPhone(member.phone);

    setValidationError("");
    setNotice("");

  }


  // ----------------------------------------------------------
  // 9. 개인정보 수정 화면 렌더링
  // ----------------------------------------------------------

  return (

    <section className="service-panel">

      <h2>내 정보 수정</h2>

      <p>
        회원 개인정보를 확인하고 수정할 수 있습니다.
      </p>


      {/* 개인정보 수정 성공 메시지 */}

      {notice && (

        <div className="auth-notice" role="status">
          {notice}
        </div>

      )}


      {/* 입력값 검증 및 API 오류 메시지 */}

      {(validationError || error) && (

        <div className="auth-error" role="alert">
          {validationError || error}
        </div>

      )}


      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        {/* 회원 ID: 읽기 전용 */}

        <div className="auth-field">

          <label htmlFor="profile-id">
            회원 ID
          </label>

          <input
            id="profile-id"
            type="text"
            value={member.id}
            readOnly
          />

        </div>


        {/* 이메일: 읽기 전용 */}

        <div className="auth-field">

          <label htmlFor="profile-email">
            이메일
          </label>

          <input
            id="profile-email"
            type="email"
            value={member.email}
            readOnly
          />

        </div>


        {/* 이름: 수정 가능 */}

        <div className="auth-field">

          <label htmlFor="profile-name">
            이름
          </label>

          <input
            id="profile-name"
            type="text"
            value={name}
            maxLength={50}
            autoComplete="name"
            disabled={busy}
            required
            onChange={(event) => {

              setName(event.target.value);
              setNotice("");
              setValidationError("");

            }}
          />

        </div>


        {/* 전화번호: 수정 가능 */}

        <div className="auth-field">

          <label htmlFor="profile-phone">
            전화번호
          </label>

          <input
            id="profile-phone"
            type="tel"
            value={phone}
            maxLength={20}
            autoComplete="tel"
            disabled={busy}
            required
            onChange={(event) => {

              setPhone(event.target.value);
              setNotice("");
              setValidationError("");

            }}
          />

        </div>


        {/* 회원 권한: 읽기 전용 */}

        <div className="auth-field">

          <label htmlFor="profile-role">
            회원 권한
          </label>

          <input
            id="profile-role"
            type="text"
            value={
              member.role === "admin"
                ? "관리자"
                : "일반 회원"
            }
            readOnly
          />

        </div>


        {/* 개인정보 수정 및 취소 버튼 */}

        <div className="profile-actions">

          <button
            type="submit"
            className="auth-submit"
            disabled={busy || !isChanged}
          >

            {busy
              ? "저장 중..."
              : "개인정보 수정 저장"}

          </button>

          <button
            type="button"
            className="profile-reset"
            disabled={busy}
            onClick={handleReset}
          >

            변경 취소

          </button>

        </div>

      </form>

    </section>

  );

}
