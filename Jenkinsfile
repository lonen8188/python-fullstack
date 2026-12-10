// ============================================================
// python-fullstack Jenkins CI/CD Pipeline
// GitHub → Jenkins → Docker → GHCR → Kubernetes
// ============================================================

pipeline {

    // 현재 Jenkins 실행 환경에서 작업 수행
    agent any

    options {
        // 여러 배포 작업의 동시 실행 방지
        disableConcurrentBuilds()

        // Checkout 단계에서 직접 소스 코드를 가져옴
        skipDefaultCheckout(true)

        // 최근 빌드 기록 10개 유지
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        // 컨테이너 이미지 저장소
        REGISTRY = 'ghcr.io'

        // Backend 및 Frontend 이미지 이름
        BACKEND_IMAGE = 'ghcr.io/lonen8188/python-fullstack-backend'
        FRONTEND_IMAGE = 'ghcr.io/lonen8188/python-fullstack-frontend'

        // Kubernetes 배포 대상 Namespace
        K8S_NAMESPACE = 'python-fullstack'
    }

    stages {

        // ====================================================
        // 1. Checkout — GitHub 소스 코드 가져오기
        // ====================================================
        stage('Checkout') {
            steps {
                // 이전 작업 공간 정리
                deleteDir()

                // Jenkins 프로젝트에 설정된 GitHub 인증 사용
                checkout scm

                script {
                    // 현재 Git 커밋의 짧은 ID 확인
                    env.SHORT_COMMIT = sh(
                        script: 'git rev-parse --short HEAD',
                        returnStdout: true
                    ).trim()

                    // 빌드 번호와 커밋 ID를 이용한 이미지 태그
                    env.IMAGE_TAG =
                        "jenkins-${env.BUILD_NUMBER}-${env.SHORT_COMMIT}"
                }

                sh 'git log -1 --oneline'
                sh 'printf "Image Tag: %s\\n" "$IMAGE_TAG"'
            }
        }

        // ====================================================
        // 2. Backend Validation — Python 코드 검증
        // ====================================================
        stage('Backend Validation') {
            steps {
                // Python을 Jenkins에 직접 설치하지 않고
                // 공식 Python 이미지를 이용하여 검증
                sh '''
                    docker build --no-cache -f - ./backend <<'EOF'
FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN python -m pip install -r requirements-prod.txt
RUN python -m compileall -q .
RUN python -m pip check
EOF
                '''
            }
        }

        // ====================================================
        // 3. Frontend Validation — JavaScript 코드 검증
        // ====================================================
        stage('Frontend Validation') {
            steps {
                // 기존 프로젝트와 동일한 Node.js 버전 사용
                // ESLint를 이용하여 소스 코드 검사
                sh '''
                    docker build --no-cache -f - ./frontend <<'EOF'
FROM node:24.22.3-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV BACKEND_URL=http://backend:5000
COPY . .
RUN npm ci
RUN npm run lint
EOF
                '''
            }
        }

        // ====================================================
        // 4. Docker Build — 운영용 이미지 제작
        // ====================================================
        stage('Docker Build') {
            steps {
                // 기존 Backend Dockerfile 재사용
                sh '''
                    docker build \\
                        -t "$BACKEND_IMAGE:$IMAGE_TAG" \\
                        ./backend
                '''

                // 기존 Frontend Dockerfile 재사용
                // Next.js 운영용 빌드도 이 단계에서 수행
                sh '''
                    docker build \\
                        -t "$FRONTEND_IMAGE:$IMAGE_TAG" \\
                        ./frontend
                '''
            }
        }

        // ====================================================
        // 5. GHCR Push — 이미지 저장소 등록
        // ====================================================
        stage('GHCR Push') {
            steps {
                // Jenkins에 등록된 GHCR 인증 정보 사용
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ghcr-push',
                        usernameVariable: 'GHCR_USER',
                        passwordVariable: 'GHCR_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        # 빌드 전용 Docker 인증 디렉터리 생성
                        export DOCKER_CONFIG=$(mktemp -d)

                        # 작업 종료 시 인증 정보 삭제
                        trap 'rm -rf "$DOCKER_CONFIG"' EXIT

                        # 토큰을 명령행 인자로 노출하지 않음
                        printf '%s' "$GHCR_TOKEN" | \\
                            docker login "$REGISTRY" \\
                            -u "$GHCR_USER" --password-stdin

                        # Backend 및 Frontend 이미지 등록
                        docker push "$BACKEND_IMAGE:$IMAGE_TAG"
                        docker push "$FRONTEND_IMAGE:$IMAGE_TAG"
                    '''
                }
            }
        }

        // ====================================================
        // 6. Approval — 팀장 배포 승인
        // ====================================================
        stage('Approval') {
            steps {
                // 최대 30분 동안 팀장 승인 대기
                timeout(time: 30, unit: 'MINUTES') {
                    input(
                        message: "Deploy image: ${env.IMAGE_TAG}?",
                        ok: 'Deploy',
                        submitter: 'lonen8188'
                    )
                }
            }
        }

        // ====================================================
        // 7. Kubernetes Deploy — 서비스 자동 배포
        // ====================================================
        stage('Kubernetes Deploy') {
            steps {
                // Jenkins에 등록된 kubeconfig 인증 파일 사용
                withCredentials([
                    file(
                        credentialsId: 'k8s-deploy',
                        variable: 'KUBECONFIG'
                    )
                ]) {
                    // Backend Deployment 이미지 변경
                    sh '''
                        kubectl -n "$K8S_NAMESPACE" \\
                            set image deployment/backend \\
                            backend="$BACKEND_IMAGE:$IMAGE_TAG"

                        kubectl -n "$K8S_NAMESPACE" \\
                            rollout status deployment/backend \\
                            --timeout=300s
                    '''

                    // Frontend Deployment 이미지 변경
                    sh '''
                        kubectl -n "$K8S_NAMESPACE" \\
                            set image deployment/frontend \\
                            frontend="$FRONTEND_IMAGE:$IMAGE_TAG"

                        kubectl -n "$K8S_NAMESPACE" \\
                            rollout status deployment/frontend \\
                            --timeout=300s
                    '''
                }
            }
        }

        // ====================================================
        // 8. Verification — 최종 배포 상태 확인
        // ====================================================
        stage('Verification') {
            steps {
                withCredentials([
                    file(
                        credentialsId: 'k8s-deploy',
                        variable: 'KUBECONFIG'
                    )
                ]) {
                    sh '''
                        kubectl -n "$K8S_NAMESPACE" get deployments
                        kubectl -n "$K8S_NAMESPACE" get pods
                    '''
                }
            }
        }
    }

    // ========================================================
    // Pipeline 종료 후 처리
    // ========================================================
    post {
        success {
            echo 'CI/CD Pipeline SUCCESS'
        }

        failure {
            echo 'CI/CD Pipeline FAILED'
        }

        aborted {
            echo 'CI/CD Pipeline ABORTED'
        }

        always {
            // 작업 공간 정리
            deleteDir()
        }
    }
}
