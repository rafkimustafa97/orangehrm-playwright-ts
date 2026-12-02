pipeline {
    agent {
        docker {
            image 'mcr.microsoft.com/playwright:v1.65.2-noble'
            args '--ipc=host -u root'
        }
    }

    parameters {
        choice(
            name: 'SUITE',
            choices: ['smoke', 'regression', 'auth', 'pim', 'api', 'e2e'],
            description: 'Select Playwright test suite to execute'
        )
        choice(
            name: 'TEST_ENV',
            choices: ['staging', 'dev', 'prod'],
            description: 'Target environment profile'
        )
    }

    environment {
        CI = 'true'
        TEST_ENV = "${params.TEST_ENV}"
        BASE_URL = credentials('ORANGEHRM_BASE_URL')
        API_BASE_URL = credentials('ORANGEHRM_BASE_URL')
        TEST_USER = credentials('ORANGEHRM_TEST_USER')
        TEST_PASSWORD = credentials('ORANGEHRM_TEST_PASSWORD')
    }

    options {
        timestamps()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Execute Playwright Tests') {
            steps {
                script {
                    if (params.SUITE == 'smoke') {
                        sh 'npm run test:smoke'
                    } else if (params.SUITE == 'auth') {
                        sh 'npm run test:auth'
                    } else if (params.SUITE == 'pim') {
                        sh 'npm run test:pim'
                    } else if (params.SUITE == 'api') {
                        sh 'npm run test:api'
                    } else if (params.SUITE == 'e2e') {
                        sh 'npm run test:e2e'
                    } else {
                        sh 'npm test'
                    }
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'reports/**/*', allowEmptyArchive: true

            allure([
                includeProperties: false,
                jdk: '',
                properties: [],
                reportBuildPolicy: 'ALWAYS',
                results: [[path: 'reports/allure-results']]
            ])
        }
    }
}
