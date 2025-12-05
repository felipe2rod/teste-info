#!/bin/bash

echo "🔐 Testing SSL Certificates with mkcert"
echo ""

# Test backend SSL
echo "Testing Backend SSL (https://localhost:3443)..."
BACKEND_RESULT=$(curl -s -o /dev/null -w "%{http_code}" https://localhost:3443/api)
if [ "$BACKEND_RESULT" = "200" ]; then
    echo "✅ Backend SSL: OK (HTTP $BACKEND_RESULT)"
else
    echo "❌ Backend SSL: FAILED (HTTP $BACKEND_RESULT)"
fi

# Test frontend SSL
echo "Testing Frontend SSL (https://localhost:4443)..."
FRONTEND_RESULT=$(curl -s -o /dev/null -w "%{http_code}" https://localhost:4443)
if [ "$FRONTEND_RESULT" = "200" ]; then
    echo "✅ Frontend SSL: OK (HTTP $FRONTEND_RESULT)"
else
    echo "❌ Frontend SSL: FAILED (HTTP $FRONTEND_RESULT)"
fi

# Test certificate validity
echo ""
echo "📜 Certificate Information:"
echo ""
echo "Backend Certificate:"
openssl x509 -in backend/ssl/certificate.crt -noout -subject -issuer -dates | head -3

echo ""
echo "Frontend Certificate:"
openssl x509 -in frontend/ssl/certificate.crt -noout -subject -issuer -dates | head -3

echo ""
echo "🌐 Access URLs:"
echo "   Frontend HTTPS: https://localhost:4443"
echo "   Backend HTTPS:  https://localhost:3443/api"
echo ""
echo "✨ No certificate warnings should appear in your browser!"
