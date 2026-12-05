
# ============================================================
# 프로젝트: python-fullstack
# 파일명: frontend/Dockerfile
# 목적: React + Next.js 프런트엔드 운영용 이미지 제작
#
# Multi-stage Build(다단계 빌드) 구성
#
#   Stage 1: deps    - npm 의존성 패키지 설치
#   Stage 2: builder - Next.js 운영용 빌드
#   Stage 3: runner  - 운영용 컨테이너 실행 환경 구성
#
# 최종 이미지에는 빌드 환경 전체를 복사하지 않고
# 실제 서비스 실행에 필요한 결과물만 복사한다.
# ============================================================


# ============================================================
# STAGE 1. Dependencies(의존성 설치 단계)
# ============================================================

# FROM: Docker 이미지 제작에 사용할 기반 이미지를 지정한다.
#
# node:
#   Node.js 공식 Docker 이미지이다.
#
# 24.22.3:
#   프로젝트의 .nvmrc에 설정된 Node.js 버전과 일치시킨다.
#   개발 환경과 컨테이너 환경의 버전 차이를 줄이기 위함이다.
#
# bookworm-slim:
#   Debian Bookworm 기반의 경량 Linux 이미지이다.
#   Next.js에서 사용하는 네이티브 패키지의 호환성을 고려한다.
#
# AS deps:
#   현재 빌드 단계의 이름을 deps로 지정한다.
#   이후 COPY --from=deps 명령어에서 참조할 수 있다.

FROM node:24.22.3-bookworm-slim AS deps


# WORKDIR: 컨테이너 내부 작업 디렉터리를 지정한다.
#
# 이후 RUN, COPY, CMD 등의 상대 경로는 /app을 기준으로 한다.
# /app 디렉터리가 존재하지 않으면 Docker가 생성한다.
# 호스트의 프로젝트 디렉터리와는 별개의 경로이다.

WORKDIR /app


# COPY: 호스트의 빌드 컨텍스트에서 파일을 복사한다.
#
# package.json:
#   프로젝트에서 사용하는 패키지와 실행 명령어를 정의한다.
#
# package-lock.json:
#   실제 설치할 패키지 버전과 의존성 관계를 기록한다.
#
# 전체 소스 코드보다 의존성 설정 파일을 먼저 복사하면
# 소스 코드만 변경되었을 때 기존 npm 설치 캐시를
# 재사용할 수 있다.

COPY package.json package-lock.json ./


# RUN: 이미지 빌드 과정에서 명령어를 실행한다.
#
# npm ci:
#   package-lock.json을 기준으로 패키지를 설치한다.
#   package.json과 잠금 파일이 일치해야 한다.
#
# npm install과 달리 잠금 파일을 새로 갱신하지 않는다.
# 반복 가능한 빌드 환경을 구성하는 데 적합하다.
#
# 이 단계에서는 Next.js 빌드에 필요한 개발용 패키지도
# 설치하므로 --omit=dev 옵션을 사용하지 않는다.
#
# 설치 결과는 /app/node_modules에 저장된다.

RUN npm ci


# ============================================================
# STAGE 2. Builder(애플리케이션 빌드 단계)
# ============================================================

# 새로운 FROM 명령어로 두 번째 빌드 단계를 시작한다.
#
# deps 단계의 전체 파일시스템을 상속하지 않고
# 동일한 Node.js 기반 이미지에서 새로 시작한다.
#
# AS builder:
#   운영용 빌드 결과물을 생성하는 단계의 이름이다.

FROM node:24.22.3-bookworm-slim AS builder


# Next.js 프로젝트의 빌드 작업 디렉터리를 지정한다.

WORKDIR /app


# ARG: 이미지 빌드 시 전달할 수 있는 빌드 인수를 정의한다.
#
# BACKEND_URL:
#   Next.js Rewrite 기능이 사용할 Flask 서버 주소이다.
#
# 기본값은 http://backend:5000으로 설정한다.
#
# backend:
#   Docker Compose 및 Kubernetes에서 사용할
#   백엔드 서비스 이름이다.
#
# 5000:
#   Gunicorn이 컨테이너 내부에서 사용하는 포트이다.
#
# docker build --build-arg 옵션으로 값을 변경할 수 있다.
#
# ARG에는 비밀번호, 토큰 등의 비밀정보를 전달하지 않는다.
# 빌드 기록이나 결과물에 값이 남을 수 있기 때문이다.

ARG BACKEND_URL=http://backend:5000


# ENV: 빌드 단계에서 사용할 환경 변수를 설정한다.
#
# BACKEND_URL:
#   ARG로 전달받은 값을 Next.js 빌드 프로세스에 전달한다.
#
# next.config.mjs의 process.env.BACKEND_URL에서 읽는다.
#
# Rewrite 설정은 운영용 빌드 결과물에 반영되므로
# 컨테이너 실행 시 환경 변수만 변경한다고 해서
# 기존 Rewrite 주소가 변경되는 것은 아니다.

ENV BACKEND_URL=${BACKEND_URL}


# NEXT_TELEMETRY_DISABLED:
#   Next.js의 익명 사용 통계 수집 기능을 비활성화한다.
#   애플리케이션의 기능에는 영향을 주지 않는다.

ENV NEXT_TELEMETRY_DISABLED=1


# COPY --from:
#   다른 빌드 단계에서 생성한 파일을 복사한다.
#
# --from=deps:
#   첫 번째 deps 단계를 복사 원본으로 지정한다.
#
# /app/node_modules:
#   deps 단계에서 npm ci로 설치한 패키지 경로이다.
#
# builder 단계에서 npm ci를 다시 실행하지 않고
# 이미 설치한 패키지를 재사용한다.

COPY --from=deps /app/node_modules ./node_modules


# 프런트엔드 프로젝트 소스 코드를 복사한다.
#
# 첫 번째 점(.):
#   호스트의 현재 빌드 컨텍스트를 의미한다.
#
# 두 번째 점(.):
#   현재 이미지의 WORKDIR인 /app을 의미한다.
#
# .dockerignore에서 지정한 파일과 디렉터리는 제외된다.
#
# 호스트의 node_modules와 .next 디렉터리를 제외하여
# 컨테이너 내부에서 생성한 결과물이 덮어써지지 않게 한다.
#
# 실제 환경 변수 파일과 비밀정보도 복사하지 않는다.

COPY . .


# npm run build:
#   package.json의 build 스크립트를 실행한다.
#
# 실제 실행 명령어:
#   next build
#
# Next.js 소스 코드를 운영용으로 변환한다.
#
# next.config.mjs의 output: "standalone" 설정에 따라
# 독립 실행에 필요한 서버 파일과 의존성을 생성한다.
#
# 주요 결과물:
#
#   /app/.next/standalone
#     독립 실행용 server.js 및 추적된 의존성 파일
#
#   /app/.next/static
#     브라우저에서 사용하는 JavaScript 및 CSS 결과물
#
#   /app/public
#     이미지, 아이콘 등 프로젝트의 공개 정적 파일
#
# public은 기존 소스 디렉터리이며 빌드로 새로 생성되는
# 디렉터리는 아니다.
#
# standalone 결과물에는 public과 .next/static이
# 자동으로 포함되지 않으므로 runner 단계에서 별도로 복사한다.

RUN npm run build


# ============================================================
# STAGE 3. Runner(운영용 실행 단계)
# ============================================================

# 실제 배포에 사용할 최종 이미지 제작 단계이다.
#
# builder 단계의 전체 소스 코드와 빌드 도구를
# 그대로 가져오지 않는다.
#
# 운영에 필요한 standalone 결과물과 정적 파일만 복사한다.

FROM node:24.22.3-bookworm-slim AS runner


# 운영용 애플리케이션 작업 디렉터리를 지정한다.

WORKDIR /app


# NODE_ENV=production:
#   Node.js 애플리케이션이 운영 환경으로 동작하도록 설정한다.
#
# NEXT_TELEMETRY_DISABLED=1:
#   실행 환경에서도 Next.js 통계 수집을 비활성화한다.
#
# HOSTNAME=0.0.0.0:
#   Next.js 서버가 컨테이너 내부의 모든 네트워크
#   인터페이스에서 HTTP 요청을 받을 수 있도록 설정한다.
#
# PORT=3000:
#   Next.js 서버가 사용할 내부 포트를 지정한다.
#
# 0.0.0.0은 서버의 수신 주소이며 브라우저에서 접속할
# 목적지 IP 주소를 의미하지 않는다.

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000


# ============================================================
# 일반 사용자 및 그룹 생성
# ============================================================
#
# groupadd:
#   Linux 사용자 그룹을 생성한다.
#
# --gid 10001:
#   그룹 식별 번호를 10001로 지정한다.
#
# nextgroup:
#   프런트엔드 애플리케이션 실행용 그룹 이름이다.
#
# useradd:
#   Linux 사용자 계정을 생성한다.
#
# --uid 10001:
#   사용자 식별 번호를 10001로 지정한다.
#
# --gid nextgroup:
#   사용자의 기본 그룹을 nextgroup으로 지정한다.
#
# --no-create-home:
#   별도의 홈 디렉터리를 생성하지 않는다.
#
# nextjs:
#   실제 Next.js 서버를 실행할 사용자 이름이다.
#
# 백엔드 컨테이너와 동일한 UID/GID 정책을 적용한다.
# root가 아닌 일반 사용자로 서비스를 실행하여
# 애플리케이션의 실행 권한을 제한한다.

RUN groupadd --gid 10001 nextgroup && \
    useradd --uid 10001 --gid nextgroup --no-create-home nextjs


# ============================================================
# 운영용 Standalone 결과물 복사
# ============================================================
#
# --from=builder:
#   두 번째 빌드 단계의 파일을 가져온다.
#
# --chown=nextjs:nextgroup:
#   복사하는 파일의 소유자와 그룹을 지정한다.
#
# /app/.next/standalone:
#   Next.js가 생성한 독립 실행용 결과물이다.
#
# ./:
#   최종 이미지의 /app 디렉터리로 복사한다.
#
# 복사 후 주요 파일:
#   /app/server.js
#   /app/node_modules
#   /app/.next/server
#
# standalone 결과물에 포함된 node_modules는
# Next.js가 실행에 필요하다고 추적한 의존성이다.
# 전체 개발용 node_modules를 다시 복사하지 않는다.

COPY --from=builder --chown=nextjs:nextgroup /app/.next/standalone ./


# ============================================================
# Next.js 정적 빌드 결과물 복사
# ============================================================
#
# .next/static에는 브라우저에서 사용하는
# JavaScript, CSS 등의 정적 빌드 결과물이 저장된다.
#
# standalone 결과물만 복사하면 이러한 파일이
# 누락될 수 있으므로 별도로 복사한다.
#
# 최종 저장 위치:
#   /app/.next/static

COPY --from=builder --chown=nextjs:nextgroup /app/.next/static ./.next/static


# ============================================================
# Public(공개 정적 파일) 디렉터리 복사
# ============================================================
#
# public에는 이미지, 아이콘 등의 공개 파일이 저장된다.
#
# Next.js standalone 서버가 이러한 파일을 제공할 수
# 있도록 기존 public 디렉터리를 복사한다.
#
# 최종 저장 위치:
#   /app/public

COPY --from=builder --chown=nextjs:nextgroup /app/public ./public


# ============================================================
# 운영 중 사용할 캐시 디렉터리 구성
# ============================================================
#
# Next.js는 이미지 최적화 등의 기능에서
# 실행 중 캐시 디렉터리를 사용할 수 있다.
#
# mkdir -p:
#   필요한 디렉터리를 생성한다.
#   이미 존재하는 경우에도 오류 없이 처리한다.
#
# chown:
#   캐시 디렉터리의 소유권을 실행 사용자에게 부여한다.
#
# 일반 사용자 nextjs가 필요한 캐시 파일을
# 생성할 수 있도록 준비한다.

RUN mkdir -p /app/.next/cache && \
    chown -R nextjs:nextgroup /app/.next/cache


# ============================================================
# USER(실행 사용자) 설정
# ============================================================
#
# 이후 실행되는 명령어와 컨테이너의 기본 프로세스는
# nextjs 사용자의 권한으로 실행된다.
#
# UID: 10001
# GID: 10001
#
# 사용자 생성 및 소유권 설정은 root 권한이 필요한
# 작업이므로 USER 명령어 이전에 처리한다.

USER nextjs


# ============================================================
# EXPOSE(내부 서비스 포트 명시)
# ============================================================
#
# Next.js 서버가 사용하는 컨테이너 내부 포트이다.
#
# EXPOSE는 포트 사용 정보를 이미지에 기록한다.
# 이 명령어만으로 호스트의 포트가 공개되지는 않는다.
#
# 실제 호스트 포트 연결은 docker run -p 또는
# Docker Compose의 ports 설정을 통해 구성한다.

EXPOSE 3000


# ============================================================
# HEALTHCHECK(컨테이너 상태 검사)
# ============================================================
#
# Docker가 일정한 간격으로 Next.js 서버의 HTTP 응답을
# 검사하여 컨테이너의 상태를 판단하도록 설정한다.
#
# --interval=30s:
#   상태 검사 실행 간격을 30초로 설정한다.
#
# --timeout=5s:
#   상태 검사 명령어의 최대 실행 시간을 설정한다.
#
# --start-period=20s:
#   서버 초기 시작 과정에서 발생하는 검사 실패를
#   일정 시간 동안 실패 횟수에 포함하지 않는다.
#
# --retries=3:
#   연속된 상태 검사 실패를 기준으로 unhealthy를 판단한다.
#
# 별도의 curl 패키지를 설치하지 않고 Node.js에
# 내장된 fetch 기능을 이용하여 HTTP 요청을 전송한다.
#
# response.ok:
#   HTTP 200~299 응답인지 확인한다.
#
# process.exit(0):
#   상태 검사 성공을 Docker에 전달한다.
#
# process.exit(1):
#   상태 검사 실패를 Docker에 전달한다.
#
# AbortSignal.timeout(4000):
#   HTTP 요청에 4초 제한 시간을 적용한다.
#
# 검사 대상은 Next.js의 메인 페이지이다.
# 백엔드 및 MariaDB 전체의 정상 동작까지 보장하지 않는다.

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:3000/', {signal: AbortSignal.timeout(4000)}).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]


# ============================================================
# CMD(컨테이너 기본 실행 명령어)
# ============================================================
#
# 컨테이너가 시작될 때 실행할 기본 명령어를 지정한다.
#
# node:
#   Node.js 실행 프로그램이다.
#
# server.js:
#   Next.js standalone 빌드에서 생성된 서버 파일이다.
#
# npm run dev:
#   개발용 서버이므로 운영 환경에서 사용하지 않는다.
#
# npm run start:
#   일반 Next.js 실행 방식이며 이번 standalone 구성에서는
#   생성된 server.js를 직접 실행한다.
#
# JSON 배열 형태인 Exec Form(직접 실행 방식)을 사용한다.
# 별도의 셸을 거치지 않고 Node.js 프로세스를 실행한다.
#
# Docker의 종료 신호를 Node.js 프로세스가 직접
# 전달받을 수 있도록 구성한다.

CMD ["node", "server.js"]
