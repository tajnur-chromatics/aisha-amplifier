#!/bin/sh
set -e

# Default API URL — used if no override is provided at runtime
DEFAULT_API_URL="https://bento-api.chromatics.ai/api"
API_URL="${NEXT_PUBLIC_API_URL:-$DEFAULT_API_URL}"

# Replace the build-time placeholder with the runtime API URL
# This allows backend devs to point the frontend at any API:
#   docker run -e NEXT_PUBLIC_API_URL=http://localhost:5000/api bento-fe
echo "Injecting NEXT_PUBLIC_API_URL: $API_URL"
find /app/.next -name "*.js" -exec sed -i "s|__NEXT_PUBLIC_API_URL_PLACEHOLDER__|$API_URL|g" {} +
find /app/.next -name "*.html" -exec sed -i "s|__NEXT_PUBLIC_API_URL_PLACEHOLDER__|$API_URL|g" {} +

# Start the Next.js server
exec node server.js
