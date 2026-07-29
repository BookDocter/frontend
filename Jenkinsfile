pipeline {
    agent any

    tools {
        // Configures the Node.js version. 
        // Ensure that a NodeJS installation named 'node' is configured under 
        // Jenkins -> Manage Jenkins -> Global Tool Configuration.
        // If not using the NodeJS plugin, you can comment this block out.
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
                    def packageManager = 'npm'
                    try {
                        // Check if pnpm is available on the Jenkins agent
                        if (isUnix()) {
                            sh 'pnpm --version'
                        } else {
                            bat 'pnpm --version'
                        }
                        packageManager = 'pnpm'
                        echo "Found pnpm, using it for package installation and build."
                    } catch (Exception e) {
                        echo "pnpm not found, falling back to npm."
                    }

                    if (isUnix()) {
                        sh "${packageManager} install"
                        sh "${packageManager} run build"
                    } else {
                        bat "${packageManager} install"
                        bat "${packageManager} run build"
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
