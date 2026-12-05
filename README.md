
# Python Full Stack Project

React + Next.js + Flask + MariaDB 기반 회원관리 시스템

Docker Compose를 활용한 풀스택 애플리케이션 운영 배포 및 CI/CD 교육 프로젝트

---

## 1. 프로젝트 소개

본 프로젝트는 풀스택 애플리케이션 개발부터 Docker,
GitHub Actions, Kubernetes를 활용한 CI/CD 자동 배포까지
학습하기 위한 교육용 프로젝트입니다.

회원관리 시스템을 기반으로 프런트엔드, 백엔드,
데이터베이스의 연동 구조를 이해하고 향후 AI Vision 및
YOLO 기반 애플리케이션으로 확장하는 것을 목표로 합니다.

현재 Docker 이미지 구축과 Docker Compose 통합 배포,
서비스 상태 검증 및 데이터 영속성 검증을 완료했습니다.

## 2. 주요 기능

- 회원 등록 (Create)
- 회원 목록 및 상세 조회 (Read)
- 회원 정보 수정 (Update)
- 회원 삭제 (Delete)
- 이름, 이메일, 전화번호 기반 다중 키워드 검색
- 입력 데이터 유효성 검사
- 이메일 중복 검사
- REST API 기반 데이터 통신
- 데이터베이스 트랜잭션 관리
- 반응형 사용자 인터페이스
- Docker 기반 운영 이미지 구축
- Docker Compose 기반 통합 배포
- Nginx Reverse Proxy 기반 요청 분기
- Health Check 기반 서비스 상태 확인
- Named Volume 기반 데이터 영속성 관리
- Secret 파일 기반 데이터베이스 인증정보 관리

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
- Gunicorn
- REST API
- JSON

### Database

- MariaDB 11.4
- InnoDB
- SQL
- Transaction

### DevOps

현재 구축 완료:

- Git
- GitHub
- Docker
- Docker Compose
- Nginx
- Gunicorn

향후 구축 예정:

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
| Docker Compose | 5.8.0 |
| Gunicorn | 23.0.0 |

위 버전은 교육 서버에서 사용한 개발 및 배포 환경을 기준으로 합니다.

Docker 기본 이미지의 세부 패키지 버전은 이미지 갱신에 따라
달라질 수 있습니다.

## 5. 개발 환경 시스템 구성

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
│   ├── requirements.txt
│   ├── requirements-prod.txt
│   ├── Dockerfile
│   └── .dockerignore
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
│   ├── package-lock.json
│   ├── Dockerfile
│   └── .dockerignore
├── database/
│   └── init/
│       ├── 01-schema.sql
│       ├── 02-seed.sql
│       └── 03-privileges.sql
├── nginx/
│   └── default.conf
├── compose.yaml
├── .env.example
├── .gitignore
└── README.md
```

위 구조는 Git에서 관리하는 주요 소스코드 및 운영 배포
설정 파일을 중심으로 구성했습니다.

자동 생성 파일과 로컬 실행 환경은 생략했습니다.

다음 디렉터리는 서버에서 별도로 관리하며 Git에 등록하지 않습니다.

```text
secrets/
└── compose/
    ├── mariadb_root_password
    └── mariadb_app_password

backups/
```

## 7. 데이터베이스

- Database: member_db
- Table: members
- Application User: app_user
- Character Set: utf8mb4
- Collation: utf8mb4_unicode_ci
- Storage Engine: InnoDB

| Column | Type | Description |
|--------|------|-------------|
| id | INT | 회원 번호, Primary Key, AUTO_INCREMENT |
| name | VARCHAR(50) | 회원 이름 |
| email | VARCHAR(100) | 이메일, Unique |
| phone | VARCHAR(20) | 전화번호 |
| created_at | DATETIME | 등록 시간 |
| updated_at | DATETIME | 수정 시간 |

애플리케이션 DB 계정은 members 테이블에 대한
SELECT, INSERT, UPDATE, DELETE 권한을 사용합니다.

### 초기화 SQL

| File | Description |
|------|-------------|
| 01-schema.sql | 데이터베이스 및 테이블 구조 생성 |
| 02-seed.sql | 교육용 초기 회원 데이터 등록 |
| 03-privileges.sql | 애플리케이션 계정의 최소 권한 설정 |

초기화 SQL은 MariaDB 데이터 디렉터리가 최초 초기화될 때
실행됩니다.

기존 데이터베이스 볼륨을 재사용하면 초기화 SQL은
일반적으로 다시 실행되지 않습니다.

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

GET /은 백엔드에 직접 접근할 때의 엔드포인트입니다.

Docker Compose 운영 환경에서는 Nginx가 / 요청을
Frontend 서비스로 전달하고 /api/ 요청을 Backend 서비스로
전달합니다.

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

## 9. 개발 환경변수 설정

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

실제 인증정보는 GitHub에 업로드하지 않습니다.

## 10. 개발 환경 실행

아래 명령은 프로젝트 루트에서 시작하는 것을 기준으로 합니다.

개발 환경과 Docker Compose 운영 환경은 동일한 호스트의
3000번 포트를 사용하므로 동시에 실행하지 않습니다.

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

### Development

| Service | Host Address | Purpose |
|---------|--------------|---------|
| Next.js | 127.0.0.1:3000 | Frontend |
| Flask | 127.0.0.1:5000 | Backend API |
| MariaDB | 127.0.0.1:3306 | Database |

### Docker Compose

| Service | Container Port | Published Port |
|---------|----------------|----------------|
| Nginx | 80 | 127.0.0.1:3000 |
| Next.js | 3000 | None |
| Gunicorn / Flask | 5000 | None |
| MariaDB | 3306 | None |

Docker Compose 운영 환경에서는 Nginx만 호스트 포트를
공개합니다.

Frontend, Backend, Database는 Docker 내부 네트워크를
통해 통신합니다.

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

### 운영 환경 보안 정책

- Backend 및 Frontend의 Non-root User 실행
- 애플리케이션 DB 계정의 최소 권한 적용
- Secret 파일 기반 비밀번호 전달
- MariaDB root 계정의 원격 접속 제한
- 애플리케이션 네트워크와 DB 네트워크 분리
- DB 네트워크의 internal 설정
- Backend 및 Database 호스트 포트 미공개
- Nginx 설정 파일의 읽기 전용 마운트
- Flask Production Debug 모드 비활성화
- Nginx 호스트 공개 주소를 127.0.0.1로 제한

Docker Compose의 파일 기반 Secret은 호스트 파일을
컨테이너에 전달하는 방식입니다.

Secret 파일 자체의 접근 권한과 호스트 보안 정책은
관리자가 별도로 관리해야 합니다.

Docker 내부 네트워크 및 expose 설정만으로 모든 접근이
차단되는 것은 아닙니다.

현재 프로젝트는 교육용 애플리케이션으로,
사용자 인증 및 접근 제어 기능은 구현하지 않았습니다.

공개 운영 서비스로 전환하기 전에는 인증, 접근 제어,
HTTPS, 의존성 취약점 검토 및 추가 보안 설정이 필요합니다.

Docker 및 sudo 권한은 관리자 정책에 따라 사용합니다.

## 13. 개발 및 배포 로드맵

| Stage | Description | Status |
|-------|-------------|--------|
| 1 | Full Stack Application Development | Completed |
| 2 | Git and GitHub | Completed |
| 3 | Docker Image Build | Completed |
| 4 | Docker Compose Deployment | Completed |
| 5 | Portainer Management | Planned |
| 6 | GitHub Actions CI/CD | Planned |
| 7 | GitHub Container Registry | Planned |
| 8 | Kubernetes (K3s) | Planned |
| 9 | Kubernetes CI/CD Deployment | Planned |

Docker 운영 이미지와 Compose 통합 배포 환경을 구축했습니다.

이후 Portainer를 이용한 운영 관리와 GitHub Actions,
GHCR, Kubernetes 기반 자동 배포로 확장할 예정입니다.

## 14. 프로젝트 확장 방향

- 사용자 인증 및 권한 관리
- AI Vision 서비스 연동
- YOLO 객체 탐지
- 이미지 업로드 및 분석
- GPU 기반 AI 모델 추론
- Kubernetes 기반 서비스 확장

본 프로젝트는 교육용으로 작성되었으며
실제 운영 환경에 맞게 확장할 수 있습니다.

## 15. Docker 운영 아키텍처

```mermaid
flowchart TD
    Browser["Browser"]
    SSH["SSH Port Forwarding"]
    Browser --> SSH

    subgraph Host["Docker Host"]
        subgraph App["app-network"]
            Proxy["Nginx Proxy :80"]
            Frontend["Next.js :3000"]
            Backend["Gunicorn / Flask :5000"]

            Proxy -->|"/"| Frontend
            Proxy -->|"/api/"| Backend
        end

        subgraph DBNet["db-network / internal"]
            Database["MariaDB :3306"]
        end

        Backend -->|PyMySQL| Database
        Database --> Volume[("db-data")]
        AppSecret["Application Secret"]
        RootSecret["Root Secret"]

        AppSecret -.-> Backend
        AppSecret -.-> Database
        RootSecret -.-> Database
    end

    SSH -->|"127.0.0.1:3000"| Proxy
```

Backend 서비스는 app-network와 db-network에 모두
연결됩니다.

Frontend와 Proxy 서비스는 app-network에 연결되고,
MariaDB는 db-network에 연결됩니다.

Nginx는 브라우저의 요청 경로를 기준으로 Frontend 또는
Backend 서비스에 요청을 전달합니다.

## 16. Docker 이미지 구성

### Backend Image

```text
python-fullstack-backend:1.0.1
```

- Base Image: python:3.12-slim
- Flask Application
- PyMySQL
- Gunicorn 23.0.0
- Non-root User: appuser
- UID/GID: 10001
- Internal Port: 5000
- Health Check: /api/health

Gunicorn은 Flask 애플리케이션을 실행하는 WSGI 서버입니다.

운영 이미지에서는 Flask 개발 서버 대신 Gunicorn을 사용합니다.

requirements-prod.txt는 기존 requirements.txt와
Gunicorn 운영 의존성을 함께 설치합니다.

### Frontend Image

```text
python-fullstack-frontend:1.0.0
```

- Base Image: node:24.22.3-bookworm-slim
- Multi-stage Build
- Next.js Standalone Output
- Non-root User: nextjs
- UID/GID: 10001
- Internal Port: 3000
- Health Check: /

Frontend Dockerfile은 다음 세 단계로 구성됩니다.

```text
deps
  |
  | npm ci
  v
builder
  |
  | npm run build
  v
runner
  |
  | Standalone Output
  v
node server.js
```

빌드 단계와 실행 단계를 분리하고 실행에 필요한
결과물을 최종 이미지에 복사합니다.

### External Images

| Service | Image |
|---------|-------|
| Proxy | nginx:alpine |
| Database | mariadb:11.4 |

외부 이미지 태그는 갱신될 수 있으므로 동일한 이미지의
완전한 재현성이 필요한 운영 환경에서는 Digest 고정 및
이미지 업데이트 정책을 추가로 적용해야 합니다.

## 17. Docker Compose 서비스 구성

Compose Project Name:

```text
python-fullstack
```

### Services

| Service | Role |
|---------|------|
| proxy | Nginx Reverse Proxy |
| frontend | Next.js Production Server |
| backend | Gunicorn / Flask REST API |
| db | MariaDB Database |

### Networks

| Network | Driver | Internal | Services |
|---------|--------|----------|----------|
| app-network | bridge | false | proxy, frontend, backend |
| db-network | bridge | true | backend, db |

실제 Docker 네트워크 이름:

```text
python-fullstack_app-network
python-fullstack_db-network
```

서비스 간 연결은 컨테이너 IP 주소를 직접 지정하지 않고
Docker DNS를 이용한 서비스 이름으로 구성합니다.

### Volume

```text
python-fullstack_db-data
```

MariaDB 컨테이너의 /var/lib/mysql 경로에 마운트합니다.

컨테이너가 제거되거나 재생성되더라도 Named Volume을
유지하면 기존 데이터베이스를 재사용할 수 있습니다.

### Startup Dependency

```mermaid
flowchart LR
    DB["MariaDB Healthy"] --> Backend["Backend Healthy"]
    Backend --> Proxy["Nginx Proxy"]
    Frontend["Frontend Healthy"] --> Proxy
```

depends_on과 service_healthy 조건을 이용하여
의존 서비스의 시작 순서를 제어합니다.

이 조건은 서비스 시작 시점의 준비 상태를 확인하는 기능이며,
운영 중 장애를 자동 복구하는 기능은 아닙니다.

## 18. Docker Compose Secret 설정

### 18.1 Secret 디렉터리 생성

다음 과정은 신규 배포 환경에서만 수행합니다.

기존 교육 서버에 Secret 파일이 이미 존재하면
새로 생성하거나 덮어쓰지 않습니다.

프로젝트 루트에서 실행합니다.

```bash
mkdir -p secrets/compose
chmod 700 secrets/compose
```

### 18.2 Secret 파일 생성

```bash
(umask 077; set -C; openssl rand -hex 24 > secrets/compose/mariadb_root_password)
```

```bash
(umask 077; set -C; openssl rand -hex 24 > secrets/compose/mariadb_app_password)
```

umask는 신규 파일의 접근 권한을 제한합니다.

set -C는 기존 파일의 덮어쓰기를 방지합니다.

비밀번호는 터미널에 출력하지 않고 파일에 직접 저장합니다.

### 18.3 파일 접근 권한 설정

```bash
chmod 600 secrets/compose/mariadb_root_password
sudo chgrp 10001 secrets/compose/mariadb_app_password
chmod 640 secrets/compose/mariadb_app_password
```

Backend 컨테이너는 UID/GID 10001로 실행되므로
애플리케이션 비밀번호 파일을 읽을 수 있도록 그룹 권한을
설정합니다.

위 권한 구성은 현재 교육 서버의 일반적인 Rootful Docker
환경을 기준으로 합니다.

Rootless Docker 또는 사용자 네임스페이스를 사용하는
환경에서는 권한 구성이 달라질 수 있습니다.

### 18.4 권한 확인

```bash
stat -c '%a %u:%g %n' secrets/compose secrets/compose/mariadb_root_password secrets/compose/mariadb_app_password
```

| Path | Permission |
|------|------------|
| secrets/compose | 700 |
| mariadb_root_password | 600 |
| mariadb_app_password | 640 |

### 18.5 Secret 전달 구조

| Secret | Backend | Database |
|--------|---------|----------|
| mariadb_root_password | No | Yes |
| mariadb_app_password | Yes | Yes |

컨테이너 내부 Secret 파일 경로:

```text
/run/secrets/mariadb_root_password
/run/secrets/mariadb_app_password
```

Backend는 DB_PASSWORD_FILE 환경변수를 이용하여
애플리케이션 비밀번호 파일을 읽습니다.

MariaDB는 MARIADB_ROOT_PASSWORD_FILE 및
MARIADB_PASSWORD_FILE 환경변수를 사용합니다.

기존 개발 환경에서는 DB_PASSWORD를 사용할 수 있습니다.

DB_PASSWORD와 DB_PASSWORD_FILE에 동시에 값을
설정하지 않습니다.

기존 데이터베이스 볼륨을 사용하는 경우 Secret 파일만
변경해도 실제 DB 계정 비밀번호가 자동 변경되지는 않습니다.

비밀번호 변경은 데이터베이스 계정 변경 절차와 함께
수행해야 합니다.

## 19. Docker Compose 통합 배포

### 19.1 사전 준비

- Docker Engine 설치
- Docker Compose Plugin 설치
- Git 저장소 준비
- OpenSSL 설치
- Secret 파일 생성 및 접근 권한 설정
- 호스트 3000번 포트 사용 가능 여부 확인

신규 서버에서는 GitHub에서 프로젝트를 복제합니다.

```bash
git clone https://github.com/lonen8188/python-fullstack.git
cd python-fullstack
```

운영 배포 파일이 GitHub에 병합된 이후 사용할 수 있습니다.

기존 프로젝트 디렉터리가 있는 교육 서버에서는
다시 복제하지 않습니다.

### 19.2 Compose 설정 검증

```bash
sudo docker compose config -q
```

정상적인 경우 별도의 출력 없이 종료됩니다.

서비스 구성 확인:

```bash
sudo docker compose config --services
```

이미지 구성 확인:

```bash
sudo docker compose config --images
```

### 19.3 Docker 이미지 빌드

```bash
sudo docker compose --progress plain build
```

Backend와 Frontend 운영 이미지를 빌드합니다.

### 19.4 Compose 통합 배포

```bash
sudo docker compose up -d --no-build --wait --wait-timeout 180
```

- -d: 백그라운드 실행
- --no-build: 기존 빌드 이미지 사용
- --wait: 서비스 실행 및 상태 확인
- --wait-timeout: 최대 대기 시간 지정

### 19.5 애플리케이션 접속

```text
http://127.0.0.1:3000
```

원격 서버에서는 VS Code Remote SSH의 Ports 기능을
이용하여 서버의 3000번 포트를 로컬로 전달합니다.

포트 전달은 Private 상태로 유지합니다.

## 20. 서비스 검증

### 20.1 컨테이너 실행 상태

```bash
sudo docker compose ps
```

정상 상태에서는 네 개의 서비스가 실행되며
Health Check 결과가 healthy로 표시됩니다.

### 20.2 Frontend 응답 확인

```bash
curl -I http://127.0.0.1:3000/
```

### 20.3 Backend Health Check

```bash
curl -fsS http://127.0.0.1:3000/api/health
```

Expected Response:

```json
{
  "service": "python-fullstack",
  "status": "ok"
}
```

이 Health Check는 Backend API 응답 상태를 확인합니다.

데이터베이스 연결 및 실제 데이터 조회 상태는
회원 목록 API를 통해 별도로 확인합니다.

### 20.4 회원 데이터 확인

```bash
curl -fsS http://127.0.0.1:3000/api/members | python3 -m json.tool --no-ensure-ascii
```

신규 볼륨의 최초 배포에서는 초기 회원 데이터가
등록되어 있습니다.

기존 볼륨을 사용하는 경우 회원 수는 실제 저장 상태에
따라 달라집니다.

### 20.5 서비스 로그 확인

```bash
sudo docker compose logs --tail 50 proxy backend db
```

### 20.6 실제 교육 서버 검증 결과

- Docker Compose 서비스 4개 정상 실행
- Health Check 4개 정상
- 회원 등록 API HTTP 201
- 회원 조회 API HTTP 200
- 회원 수정 API HTTP 200
- 회원 삭제 API HTTP 204
- 삭제된 회원 조회 API HTTP 404
- MariaDB 애플리케이션 계정 최소 권한 확인
- Secret 파일 접근 권한 확인
- Backend root Secret 미마운트 확인
- 컨테이너 재생성 이후 데이터 유지 확인

## 21. 데이터 영속성 및 재배포

### 21.1 서비스 종료

```bash
sudo docker compose down
```

Compose 프로젝트의 컨테이너와 네트워크를 제거합니다.

Named Volume은 유지됩니다.

서비스는 일시적으로 중단됩니다.

데이터 보존이 필요한 환경에서는 down 명령에
-v 옵션을 추가하지 않습니다.

### 21.2 볼륨 확인

```bash
sudo docker volume inspect python-fullstack_db-data --format 'Name={{.Name}} CreatedAt={{.CreatedAt}}'
```

### 21.3 서비스 재배포

```bash
sudo docker compose up -d --no-build --wait --wait-timeout 180
```

### 21.4 실제 영속성 검증 결과

교육 서버에서 다음 과정으로 데이터 영속성을 검증했습니다.

1. 영속성 검증용 회원 등록
2. 재배포 이전 회원 API 응답 저장
3. Compose 컨테이너 및 네트워크 제거
4. 기존 Named Volume 유지 확인
5. Compose 서비스 재배포
6. 새로운 컨테이너 ID 확인
7. 기존 볼륨 생성 시각 유지 확인
8. 재배포 이후 회원 API 응답 저장
9. diff 명령어를 이용한 응답 비교
10. 실습 회원 삭제 및 초기 회원 보존 확인

| Verification | Result |
|--------------|--------|
| Removed Containers | 4 |
| Removed Networks | 2 |
| Recreated Containers | 4 |
| Recreated Networks | 2 |
| Healthy Containers | 4 |
| Existing Volume | Preserved |
| Member Data | Identical |
| diff Exit Code | 0 |
| Final Test Data Cleanup | Completed |

Named Volume은 컨테이너와 독립적인 생명주기를 가집니다.

다만 Named Volume 자체가 데이터베이스 백업을 대신하지는
않습니다.

실제 운영 환경에서는 별도의 정기 백업 및 복구 정책이
필요합니다.

## 22. 운영 관리 명령어

| Command | Description |
|---------|-------------|
| docker compose ps | 서비스 상태 확인 |
| docker compose ls | Compose 프로젝트 목록 확인 |
| docker compose logs | 서비스 로그 확인 |
| docker compose config | Compose 설정 확인 |
| docker compose build | 운영 이미지 빌드 |
| docker compose up -d | 서비스 생성 및 실행 |
| docker compose stop | 서비스 중지 |
| docker compose start | 기존 서비스 시작 |
| docker compose restart | 기존 서비스 재시작 |
| docker compose down | 서비스 및 네트워크 제거 |
| docker network ls | 네트워크 목록 확인 |
| docker volume ls | 볼륨 목록 확인 |

현재 교육 서버에서는 Docker 명령어 실행 시
관리자 권한 정책에 따라 sudo를 사용합니다.

소스코드 변경 이후 운영 이미지 갱신:

```bash
sudo docker compose --progress plain build
sudo docker compose up -d --no-build --wait --wait-timeout 180
sudo docker compose restart proxy
sudo docker compose ps
```

Backend 또는 Frontend 컨테이너가 재생성되면
컨테이너 IP 주소가 변경될 수 있습니다.

현재 Nginx 설정은 서비스 이름을 시작 시점에 해석하므로
필요한 경우 Proxy를 재시작하여 주소를 다시 해석하도록 합니다.

이후 GitHub Actions와 GHCR을 이용하여 이미지 빌드 및
배포 과정을 자동화하고 Kubernetes 기반 운영 환경으로
확장할 예정입니다.
