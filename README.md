
# Python Full Stack Project

React + Next.js + Flask + MariaDB 기반 회원관리 시스템

## 1. 프로젝트 소개

본 프로젝트는 풀스택 애플리케이션 개발부터 Docker,
GitHub Actions, Kubernetes를 활용한 CI/CD 자동 배포까지
학습하기 위한 교육용 프로젝트입니다.

회원관리 시스템을 기반으로 프런트엔드, 백엔드,
데이터베이스의 연동 구조를 이해하고 향후 AI Vision 및
YOLO 기반 애플리케이션으로 확장하는 것을 목표로 합니다.

## 2. 주요 기능

- 회원 등록 (Create)
- 회원 목록 및 상세 조회 (Read)
- 회원 정보 수정 (Update)
- 회원 삭제 (Delete)
- 회원 이름 및 전화번호 검색
- 입력 데이터 유효성 검사
- 이메일 중복 검사
- REST API 기반 데이터 통신
- 데이터베이스 트랜잭션 관리
- 반응형 사용자 인터페이스

## 3. 기술 스택

### Frontend

- HTML
- CSS
- JavaScript
- React
- Next.js
- App Router
- Fetch API
- Node.js
- npm

### Backend

- Python
- Flask
- Flask Blueprint
- Object-Oriented Programming (OOP)
- PyMySQL
- python-dotenv
- REST API
- JSON

### Database

- MariaDB 11.4
- InnoDB
- SQL
- Transaction

### DevOps (향후 배포 구성)

- Git
- GitHub
- Docker
- Docker Compose
- Nginx
- Gunicorn
- Portainer
- GitHub Actions
- GitHub Container Registry (GHCR)
- Self-hosted Runner
- Kubernetes (K3s)

## 4. 개발 환경

| Technology | Version |
|------------|---------|
| Ubuntu | 24.04 |
| Python | 3.12.3 |
| pip | 24.0 |
| Flask | 3.1.3 |
| PyMySQL | 1.2.4 |
| python-dotenv | 1.2.4 |
| Node.js | 24.22.3 |
| npm | 11.19.1 |
| React | 19.3.0 |
| Next.js | 16.4.6 |
| MariaDB | 11.4.13 |
| Docker | 29.10.1 |

## 5. 시스템 구성

```text
Browser
  |
  | HTTP :3000
  v
Next.js Development Server
  |
  | HTTP :5000
  | API Rewrite
  v
Flask Application
  |
  +-- Blueprint
  +-- Service
  +-- Repository
  +-- Database
  |
  | PyMySQL :3306
  v
MariaDB Container
  |
  +-- member_db
      +-- members
```

React 컴포넌트는 브라우저에서 사용자 인터페이스를
구성하고 Next.js 서버를 통해 Flask API에 요청합니다.

Flask는 객체지향 계층 구조를 사용하며 ORM 없이
PyMySQL과 SQL을 이용하여 MariaDB에 접근합니다.

## 6. 프로젝트 구조

```text
python-fullstack/
├── backend/
│   ├── models/
│   │   ├── __init__.py
│   │   └── member.py
│   ├── repositories/
│   │   ├── __init__.py
│   │   └── member_repository.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── member_service.py
│   ├── routes/
│   │   ├── __init__.py
│   │   └── member_routes.py
│   ├── app.py
│   ├── config.py
│   ├── db.py
│   ├── exceptions.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.js
│   │   │   ├── page.js
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── MemberDashboard.js
│   │   │   ├── MemberForm.js
│   │   │   ├── MemberStats.js
│   │   │   └── MemberTable.js
│   │   ├── hooks/
│   │   │   └── useMembers.js
│   │   └── lib/
│   │       └── memberApi.js
│   ├── .gitignore
│   ├── .nvmrc
│   ├── next.config.mjs
│   ├── package.json
│   └── package-lock.json
├── database/
├── .env.example
├── .gitignore
└── README.md
```

위 구조는 주요 소스 코드 중심의 구성입니다.
자동 생성 파일과 로컬 실행 환경은 생략했습니다.

## 7. 데이터베이스

- Database: member_db
- Table: members
- Application User: app_user
- Character Set: utf8mb4

| Column | Type | Description |
|--------|------|-------------|
| id | INT | 회원 번호, Primary Key |
| name | VARCHAR(50) | 회원 이름 |
| email | VARCHAR(100) | 이메일, Unique |
| phone | VARCHAR(20) | 전화번호 |
| created_at | DATETIME | 등록 시간 |
| updated_at | DATETIME | 수정 시간 |

애플리케이션 DB 계정은 members 테이블에 대한
SELECT, INSERT, UPDATE, DELETE 권한을 사용합니다.

## 8. REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | 백엔드 상태 안내 |
| GET | /api/health | 애플리케이션 상태 확인 |
| GET | /api/members | 회원 목록 조회 |
| GET | /api/members/{id} | 회원 상세 조회 |
| POST | /api/members | 회원 등록 |
| PUT | /api/members/{id} | 회원 정보 수정 |
| DELETE | /api/members/{id} | 회원 삭제 |

### HTTP Status Code

| Code | Description |
|------|-------------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## 9. 환경변수 설정

프로젝트 루트의 .env.example 파일을 참고하여
backend/.env 파일을 구성합니다.

```bash
install -m 600 .env.example backend/.env
nano backend/.env
```

위 복사 명령은 신규 환경에서 backend/.env가
존재하지 않을 때만 실행합니다.

기존 backend/.env 파일이 있다면 덮어쓰지 않습니다.

DB_PASSWORD에는 데이터베이스 구축 과정에서 설정한
실제 애플리케이션 계정 비밀번호를 입력합니다.

프런트엔드 환경변수는 frontend/.env.local을 사용하며,
백엔드 API 연결 설정은 next.config.mjs를 참고합니다.

실제 인증 정보는 GitHub에 업로드하지 않습니다.

## 10. 개발 환경 실행

아래 명령은 프로젝트 루트에서 시작하는 것을 기준으로 합니다.

### Database

MariaDB 컨테이너와 member_db 데이터베이스가
먼저 구성되어 있어야 합니다.

기존 교육 서버에서는 python-fullstack-db 컨테이너를
사용합니다.

신규 환경의 데이터베이스 구축 및 초기화 과정은
별도의 데이터베이스 구축 실습을 참고합니다.

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Backend Address:

```text
http://127.0.0.1:5000
```

### Frontend

별도의 터미널에서 프로젝트 루트로 이동한 후 실행합니다.
NVM이 사전에 설치되어 있어야 합니다.

```bash
cd frontend
nvm install
nvm use
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Frontend Address:

```text
http://127.0.0.1:3000
```

원격 서버에서 개발할 경우 VS Code Remote SSH의
Port Forwarding 기능을 사용하여 3000번 포트에 접속합니다.

## 11. 포트 구성

| Service | Port | Purpose |
|---------|------|---------|
| Next.js | 3000 | Frontend |
| Flask | 5000 | Backend API |
| MariaDB | 3306 | Database |

개발 환경에서는 위 서비스의 호스트 접근 주소를
127.0.0.1로 제한합니다.

운영 환경에서는 Docker 내부 네트워크를 활용하며
데이터베이스 포트를 외부에 공개하지 않습니다.

## 12. 보안 설정

다음 파일 및 디렉터리는 Git 추적 대상에서 제외합니다.

- .env
- .env.local
- .env.production
- secrets/
- backups/
- .venv/
- node_modules/
- .next/
- __pycache__/

환경변수 템플릿인 .env.example은 추적할 수 있습니다.
단, 실제 비밀번호 및 인증 토큰을 포함하지 않아야 합니다.

현재 프로젝트는 교육용 애플리케이션으로,
사용자 인증 및 접근 제어 기능은 구현하지 않았습니다.

공개 운영 서비스로 전환하기 전에는 인증, 접근 제어,
HTTPS 및 추가 보안 설정이 필요합니다.

## 13. 개발 및 배포 로드맵

1. Full Stack Application Development
2. Git and GitHub
3. Docker Image Build
4. Docker Compose Deployment
5. Portainer Management
6. GitHub Actions CI/CD
7. GitHub Container Registry
8. Kubernetes (K3s)
9. Kubernetes CI/CD Deployment

Gunicorn 운영 서버와 Next.js Production Build는
Docker 이미지 빌드 및 운영 배포 단계에서 구성합니다.

## 14. 프로젝트 확장 방향

- 사용자 인증 및 권한 관리
- AI Vision 서비스 연동
- YOLO 객체 탐지
- 이미지 업로드 및 분석
- GPU 기반 AI 모델 추론
- Kubernetes 기반 서비스 확장

본 프로젝트는 교육용으로 작성되었으며
실제 운영 환경에 맞게 확장할 수 있습니다.

