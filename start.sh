#!/bin/bash

echo "🚗 Starting Vehicle Management System..."
echo ""
echo "📦 Building and starting all services..."
docker compose up --build -d .

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

echo "🚀 Iniciando todos os serviços..."
docker-compose up -d

echo ""
echo "✅ Serviços iniciados com sucesso!"
echo ""
echo "📋 URLs disponíveis:"
echo "  🔹 Backend API:        http://localhost:3001"
echo "  🔹 Backend API (SSL):  https://localhost:3443"
echo "  🔹 Frontend:           http://localhost:4201"
echo "  🔹 Frontend (SSL):     https://localhost:4443"
echo "  🔹 Swagger API Docs:   http://localhost:3001/api"
echo "  🔹 RabbitMQ Admin:     http://localhost:15673 (user/password)"
echo "  🔹 Grafana Logs:       http://localhost:3002 (admin/admin)"
echo ""
echo "� Dica: Use 'docker-compose logs -f' para ver os logs em tempo real"
echo "💡 Dica: Use 'docker-compose down' para parar todos os serviços"
