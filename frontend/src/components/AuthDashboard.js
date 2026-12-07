
// ============================================================
// AuthDashboard.js
// 로그인 후 통합 서비스 대시보드
//
// 프로젝트: python-fullstack
// GitHub Issue: #5
// 개발 담당자: kim8188
// 개발 브랜치: feature/auth
//
// 회원관리 서비스와 AI Vision 서비스를 통합한다.
// 로그인 회원의 개인정보 조회 및 수정 기능을 제공한다.
// ============================================================

"use client";

import { useState } from "react";

// 기존 관리자 회원관리 컴포넌트
import MemberDashboard from "@/components/MemberDashboard";

// 로그인 회원 개인정보 조회 및 수정 컴포넌트
import ProfileForm from "@/components/ProfileForm";


// ------------------------------------------------------------
// 1. AI Vision 서비스 메뉴 정의
// ------------------------------------------------------------

// 향후 YOLO 모델을 사용하는 객체 탐지 기능을
// 각각의 독립적인 화면으로 확장한다.
//
// 현재는 메뉴와 안내 화면만 구현한다.

const visionMenus = [

  {
    id: "image",
    icon: "🖼️",
    title: "사진 객체 탐지",
    description: "사진을 업로드하여 객체를 탐지합니다.",
  },

  {
    id: "video",
    icon: "🎬",
    title: "동영상 객체 탐지",
    description: "동영상에서 객체를 탐지합니다.",
  },

  {
    id: "youtube",
    icon: "▶️",
    title: "YouTube 객체 탐지",
    description: "처리가 허용된 영상의 객체를 탐지합니다.",
  },

  {
    id: "history",
    icon: "📊",
    title: "분석 이력",
    description: "이전에 수행한 분석 결과를 조회합니다.",
  },

];


// ------------------------------------------------------------
// 2. 통합 대시보드 컴포넌트
// ------------------------------------------------------------

// member:
//   현재 로그인한 회원 정보
//
// isAdmin:
//   관리자 권한 여부
//
// onUpdateProfile:
//   useAuth.js의 updateProfile() 함수
//   로그인 회원의 이름과 전화번호를 수정한다.
//
// onLogout:
//   useAuth.js의 logout() 함수와 연결된 로그아웃 처리 함수
//
// busy:
//   개인정보 수정 및 로그아웃 등의 요청 처리 상태
//
// error:
//   인증 및 개인정보 수정 요청 오류 메시지

export default function AuthDashboard({

  member,
  isAdmin = false,

  // 개인정보 수정 함수
  // page.js를 통해 useAuth.js에서 전달받는다.
  onUpdateProfile,

  onLogout,
  busy = false,
  error = "",

}) {

  // ----------------------------------------------------------
  // 3. 현재 선택한 메뉴 상태
  // ----------------------------------------------------------

  // 로그인 직후에는 기본 대시보드를 표시한다.
  const [activeMenu, setActiveMenu] = useState("home");


  // ----------------------------------------------------------
  // 4. 로그인 회원 정보 확인
  // ----------------------------------------------------------

  // 회원 정보가 없으면 대시보드를 표시하지 않는다.
  // 실제 인증 상태 관리는 부모 컴포넌트가 담당한다.

  if (!member) {
    return null;
  }


  // ----------------------------------------------------------
  // 5. 사용자 권한에 따른 메뉴 구성
  // ----------------------------------------------------------

  const menus = [

    {
      id: "home",
      icon: "🏠",
      title: "대시보드",
    },

    {
      id: "profile",
      icon: "👤",
      title: "내 정보",
    },

    // 관리자에게만 기존 회원관리 메뉴를 표시한다.
    //
    // 일반 회원은 자신의 개인정보만 수정할 수 있다.
    //
    // 화면에서 메뉴를 숨기는 것은 사용자 편의를 위한
    // 처리이며 실제 접근 권한은 Flask에서 검사한다.

    ...(isAdmin
      ? [
          {
            id: "members",
            icon: "👥",
            title: "회원관리",
          },
        ]
      : []),

    // AI Vision 관련 메뉴 추가
    ...visionMenus,

  ];


  // ----------------------------------------------------------
  // 6. 선택한 메뉴의 유효성 확인
  // ----------------------------------------------------------

  // 현재 사용자에게 허용되지 않은 메뉴라면
  // 기본 대시보드 화면으로 처리한다.

  const selectedMenu = menus.some(
    (menu) => menu.id === activeMenu
  )
    ? activeMenu
    : "home";


  // ----------------------------------------------------------
  // 7. 메뉴별 콘텐츠 렌더링 함수
  // ----------------------------------------------------------

  function renderContent() {

    // --------------------------------------------------------
    // 7-1. 기존 관리자 회원관리 화면
    // --------------------------------------------------------

    if (selectedMenu === "members" && isAdmin) {

      // 기존 MemberDashboard 컴포넌트를 재사용한다.
      // 기존 회원 CRUD 코드를 중복 작성하지 않는다.

      return <MemberDashboard />;

    }


    // --------------------------------------------------------
    // 7-2. 로그인 회원 개인정보 조회 및 수정 화면
    // --------------------------------------------------------

    // 기존 읽기 전용 개인정보 화면을
    // ProfileForm 컴포넌트로 교체한다.
    //
    // 일반 회원과 관리자 모두 자신의 개인정보를
    // 조회하고 수정할 수 있다.
    //
    // 수정 가능한 항목:
    //   이름, 전화번호
    //
    // 수정할 수 없는 항목:
    //   회원 ID, 이메일, 회원 권한

    if (selectedMenu === "profile") {

      return (

        <ProfileForm

          // 현재 로그인한 회원 정보 전달
          member={member}

          // 개인정보 수정 함수 전달
          //
          // ProfileForm에서 저장 버튼을 누르면
          // useAuth.js의 updateProfile()이 실행된다.
          onUpdateProfile={onUpdateProfile}

          // API 요청 처리 상태 전달
          //
          // 요청 중에는 입력 및 저장 버튼을 제한한다.
          busy={busy}

          // Backend 요청 오류 메시지 전달
          error={error}

        />

      );

    }


    // --------------------------------------------------------
    // 7-3. AI Vision 서비스 화면
    // --------------------------------------------------------

    const visionMenu = visionMenus.find(
      (menu) => menu.id === selectedMenu
    );

    if (visionMenu) {

      // 현재는 안내 화면만 표시한다.
      //
      // 향후 사진, 동영상, YouTube 객체 탐지
      // 컴포넌트를 각각 연결한다.

      return (

        <section className="service-panel">

          <div
            className="service-feature-icon"
            aria-hidden="true"
          >
            {visionMenu.icon}
          </div>

          <h2>{visionMenu.title}</h2>

          <p>{visionMenu.description}</p>

          <div className="service-coming-soon">

            AI Vision 개발 단계에서 구현할 기능입니다.

          </div>

        </section>

      );

    }


    // --------------------------------------------------------
    // 7-4. 기본 대시보드 화면
    // --------------------------------------------------------

    return (

      <section className="service-home">

        {/* 로그인 회원 환영 메시지 */}

        {/* 개인정보 수정 후 member 상태가 변경되면
            환영 메시지의 이름도 자동으로 변경된다. */}

        <div className="service-welcome">

          <h2>{member.name}님, 환영합니다.</h2>

          <p>
            Python Fullstack AI Vision 서비스입니다.
          </p>

        </div>


        {/* AI Vision 기능 카드 */}

        <div className="service-feature-grid">

          {visionMenus.map((menu) => (

            <button
              key={menu.id}
              type="button"
              className="service-feature-card"
              onClick={() => setActiveMenu(menu.id)}
            >

              <span
                className="service-feature-icon"
                aria-hidden="true"
              >
                {menu.icon}
              </span>

              <h3>{menu.title}</h3>

              <p>{menu.description}</p>

              <span className="service-feature-status">
                개발 예정
              </span>

            </button>

          ))}

        </div>

      </section>

    );

  }


  // ----------------------------------------------------------
  // 8. 통합 대시보드 화면 렌더링
  // ----------------------------------------------------------

  return (

    <div className="service-shell">


      {/* 상단 서비스 헤더 */}

      <header className="service-header">

        <div className="service-brand">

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

        </div>


        {/* 로그인 회원 및 로그아웃 영역 */}

        <div className="service-user">

          <div className="service-user-info">

            {/* 개인정보 수정 후 React State가 갱신되면
                상단 회원 이름도 자동으로 변경된다. */}

            <strong>{member.name}</strong>

            <span>
              {isAdmin ? "관리자" : "일반 회원"}
            </span>

          </div>

          <button
            type="button"
            className="service-logout"
            onClick={onLogout}
            disabled={busy}
          >

            {busy ? "처리 중..." : "로그아웃"}

          </button>

        </div>

      </header>


      {/* 인증 요청 오류 메시지 */}

      {/* 내 정보 메뉴에서는 ProfileForm이
          오류 메시지를 직접 표시한다.

          동일한 오류 메시지가 상단과 개인정보
          수정 화면에 중복 표시되지 않도록 한다. */}

      {error && selectedMenu !== "profile" && (

        <div
          className="auth-error"
          role="alert"
        >

          {error}

        </div>

      )}


      {/* 사이드바 및 콘텐츠 영역 */}

      <div className="service-layout">


        {/* 왼쪽 메뉴 영역 */}

        <aside className="service-sidebar">

          <nav aria-label="서비스 메뉴">

            {menus.map((menu) => (

              <button
                key={menu.id}
                type="button"
                className={
                  selectedMenu === menu.id
                    ? "service-menu active"
                    : "service-menu"
                }
                aria-current={
                  selectedMenu === menu.id
                    ? "page"
                    : undefined
                }

                // 개인정보 수정 등의 요청이 진행 중이면
                // 다른 메뉴로 이동하지 않도록 제한한다.
                disabled={busy}

                onClick={() => setActiveMenu(menu.id)}
              >

                <span aria-hidden="true">
                  {menu.icon}
                </span>

                <span>{menu.title}</span>

              </button>

            ))}

          </nav>

        </aside>


        {/* 선택한 메뉴의 콘텐츠 표시 */}

        <main className="service-content">

          {renderContent()}

        </main>

      </div>


      {/* 서비스 하단 영역 */}

      <footer className="service-footer">

        Python Fullstack · AI Vision Service

      </footer>

    </div>

  );

}
