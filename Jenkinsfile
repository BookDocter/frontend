pipeline {
    agent any

    tools {
        nodejs 'NodeJS'
    }

    environment {
        NETLIFY_AUTH_TOKEN = credentials('NETLIFY_AUTH_TOKEN')
        NETLIFY_SITE_ID    = credentials('NETLIFY_SITE_ID_MAIN')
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

                    // Since this job builds main, use production backend.
                    def apiUrl = 'https://doctor-backend-prod.onrender.com'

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

        stage('Deploy to Netlify') {
            steps {
                echo 'Deploying to Netlify...'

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
