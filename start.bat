@echo off
chcp 65001 >nul
echo.
echo 🚗 Starting Vehicle Management System...
echo.
echo 📦 Building and starting all services...
docker compose up --build -d

echo.
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo 🚀 Starting all services...
docker-compose up -d

echo.
echo ✅ Services started successfully!
echo.
echo 📋 Available URLs:
echo   🔹 Backend API:        http://localhost:3001
echo   🔹 Backend API (SSL):  https://localhost:3443
echo   🔹 Frontend:           http://localhost:4201
echo   🔹 Frontend (SSL):     https://localhost:4443
echo   🔹 Swagger API Docs:   http://localhost:3001/api
echo   🔹 RabbitMQ Admin:     http://localhost:15673 ^(user/password^)
echo   🔹 Grafana Logs:       http://localhost:3002 ^(admin/admin^)
echo.
echo 💡 Tip: Use 'docker-compose logs -f' to see real-time logs
echo 💡 Tip: Use 'docker-compose down' to stop all services
echo.
pause