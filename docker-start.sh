#!/bin/bash

echo "🚀 Starting Payments Mock..."
echo ""

# Run docker-compose
docker-compose up --build "$@"

# This will only run when docker-compose stops (Ctrl+C)
EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
  echo ""
  echo "✅ Payments Mock stopped successfully"
else
  echo ""
  echo "❌ Payments Mock stopped with errors"
fi

exit $EXIT_CODE

