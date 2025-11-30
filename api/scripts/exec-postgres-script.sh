#!/bin/bash

# Script to execute SQL scripts against PostgreSQL in Docker
# Usage: ./api/scripts/exec-postgres-script.sh <path-to-sql-file>

set -e  # Exit on error

# Check if script path provided
if [ -z "$1" ]; then
  echo "❌ Error: No SQL script provided"
  echo "Usage: ./api/scripts/exec-postgres-script.sh <path-to-sql-file>"
  echo "Example: ./api/scripts/exec-postgres-script.sh api/scripts/add-oauth-fields.sql"
  exit 1
fi

SQL_FILE="$1"

# Check if file exists
if [ ! -f "$SQL_FILE" ]; then
  echo "❌ Error: File not found: $SQL_FILE"
  exit 1
fi

# Check if docker-compose is running
if ! docker-compose ps postgres | grep -q "Up"; then
  echo "❌ Error: PostgreSQL container is not running"
  echo "Start it with: docker-compose up -d postgres"
  exit 1
fi

echo "📝 Executing SQL script: $SQL_FILE"
echo "🗄️  Target: PostgreSQL (journal database)"
echo ""

# Execute the SQL script
if docker-compose exec -T postgres psql -U postgres -d journal < "$SQL_FILE"; then
  echo ""
  echo "✅ Script executed successfully!"
else
  echo ""
  echo "❌ Script execution failed"
  exit 1
fi
