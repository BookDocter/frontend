pipeline {
    agent any

    tools {
        // Must match the name configured in Manage Jenkins → Tools
        nodejs 'NodeJS'
    }

    environment {
        NETLIFY_AUTH_TOKEN = credentials('NETLIFY_AUTH_TOKEN')
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies & Build') {
            steps {
                script {

                    def apiUrl = 'http://localhost:8080'

                    if (env.BRANCH_NAME == 'dev') {
                        apiUrl = 'https://backend-x8ms.onrender.com'
                    } else if (env.BRANCH_NAME == 'main' || env.BRANCH_NAME == 'master') {
                        apiUrl = 'https://doctor-backend-prod.onrender.com'
                    }

                    echo "Using API URL: ${apiUrl}"

                    withEnv(["VITE_API_BASE_URL=${apiUrl}"]) {

                        if (isUnix()) {
                            sh 'npm install'
                            sh 'npm run build'
                        } else {
                            bat 'npm install'
                            bat 'npm run build'
                        }
                    }
                }
            }
        }

        stage('Deploy to Netlify (Dev)') {
            when {
                branch 'dev'
            }

            environment {
                NETLIFY_SITE_ID = credentials('NETLIFY_SITE_ID_DEV')
            }

            steps {
                echo 'Deploying Dev...'

                script {
                    if (isUnix()) {
                        sh 'npx netlify-cli deploy --dir=dist --prod --site=$NETLIFY_SITE_ID --auth=$NETLIFY_AUTH_TOKEN'
                    } else {
                        bat 'npx netlify-cli deploy --dir=dist --prod --site=%NETLIFY_SITE_ID% --auth=%NETLIFY_AUTH_TOKEN%'
                    }
                }
            }
        }

        stage('Deploy to Netlify (Production)') {
            when {
                anyOf {
                    branch 'main'
                    branch 'master'
                }
            }

            environment {
                NETLIFY_SITE_ID = credentials('NETLIFY_SITE_ID_MAIN')
            }

            steps {
                echo 'Deploying Production...'

                script {
                    if (isUnix()) {
                        sh 'npx netlify-cli deploy --dir=dist --prod --site=$NETLIFY_SITE_ID --auth=$NETLIFY_AUTH_TOKEN'
                    } else {
                        bat 'npx netlify-cli deploy --dir=dist --prod --site=%NETLIFY_SITE_ID% --auth=%NETLIFY_AUTH_TOKEN%'
                    }
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
    }
}
