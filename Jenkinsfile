pipeline {
    agent any
    tools {
        // Use the Node.js tool configured in Jenkins (under Manage Jenkins -> Tools)
        nodejs 'node'
    }

    environment {
        // Shared Netlify authentication token from Jenkins credentials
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
                    // Dynamically set VITE_API_BASE_URL depending on the target branch
                    def apiUrl = 'http://localhost:8080'
                    if (env.GIT_BRANCH?.endsWith('/dev') || env.GIT_BRANCH == 'dev' || env.BRANCH_NAME == 'dev') {
                        apiUrl = 'https://backend-x8ms.onrender.com'
                    } else if (env.GIT_BRANCH?.endsWith('/main') || env.GIT_BRANCH == 'main' || 
                               env.GIT_BRANCH?.endsWith('/master') || env.GIT_BRANCH == 'master' || 
                               env.BRANCH_NAME == 'main' || env.BRANCH_NAME == 'master') {
                        apiUrl = 'https://doctor-backend-prod.onrender.com'
                    }
                    
                    echo "Injecting backend API URL: ${apiUrl}"
                    
                    withEnv(["VITE_API_BASE_URL=${apiUrl}"]) {
                        if (isUnix()) {
                            sh "npm install"
                            sh "npm run build"
                        } else {
                            bat "npm install"
                            bat "npm run build"
                        }
                    }
                }
            }
        }

        stage('Deploy to Netlify (Dev)') {
            when {
                anyOf {
                    branch 'dev'
                    expression { return env.GIT_BRANCH?.endsWith('/dev') || env.GIT_BRANCH == 'dev' }
                }
            }
            environment {
                NETLIFY_SITE_ID = credentials('NETLIFY_SITE_ID_DEV')
            }
            steps {
                echo "Deploying dev branch to Netlify..."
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
                    expression { 
                        return env.GIT_BRANCH?.endsWith('/main') || env.GIT_BRANCH == 'main' || 
                               env.GIT_BRANCH?.endsWith('/master') || env.GIT_BRANCH == 'master'
                    }
                }
            }
            environment {
                NETLIFY_SITE_ID = credentials('NETLIFY_SITE_ID_MAIN')
            }
            steps {
                echo "Deploying production branch to Netlify..."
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
            // Clean up workspace to keep build agent storage clean
            cleanWs()
        }
    }
}
