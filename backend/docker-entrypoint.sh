#!/bin/sh
set -e

echo "🚀 Starting backend container..."

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
until nc -z ${DATABASE_HOST} ${DATABASE_PORT}; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done
echo "✅ PostgreSQL is ready!"

# Wait for Redis to be ready
echo "⏳ Waiting for Redis to be ready..."
until nc -z ${REDIS_HOST} ${REDIS_PORT}; do
  echo "Redis is unavailable - sleeping"
  sleep 2
done
echo "✅ Redis is ready!"

# Run migrations
echo "🔄 Running database migrations..."
npm run migration:run || echo "⚠️  No migrations to run or migration failed"

# Run seeders
echo "🌱 Running database seeders..."
npm run seed:run || echo "⚠️  Seeder failed or already populated"

# Start the application
echo "🎯 Starting the application..."
exec node dist/main
