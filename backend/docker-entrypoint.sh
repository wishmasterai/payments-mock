#!/bin/sh

# Exit on error
set -e

echo "🔄 Running database migrations..."
npx prisma migrate deploy

echo "🔄 Generating Prisma Client..."
npx prisma generate

echo "🌱 Running seed..."
npm run prisma:seed || echo "⚠️  Seed failed or already exists"

echo ""
echo "✅ Database ready!"
echo ""
echo "========================================="
echo "🎉 Payments Mock is starting!"
echo "========================================="
echo ""
echo "📍 Services will be available at:"
echo "   Frontend:  http://localhost:5173"
echo "   Backend:   http://localhost:4000"
echo "   Swagger:   http://localhost:4000/api/docs"
echo ""
echo "========================================="
echo ""

# Execute the main command
exec "$@"
