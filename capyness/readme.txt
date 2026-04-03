# Deployment Guide #

1. Build web-portal docker image

build -y capyness-web-staging:v1 -f apps\web-portal\dockerfile .

2. Save web-portal image as .

2. Build admin-portal docker image

build -y capyness-admin-staging:v1 -f apps\admin-portal\dockerfile .

