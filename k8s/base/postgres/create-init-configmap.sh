#!/bin/bash

# Script to create PostgreSQL init ConfigMap from SQL files
# This avoids duplicating SQL content in YAML files

set -e

NAMESPACE=${1:-journal}
SCRIPT_DIR="api/scripts"

echo "Creating postgres-init-scripts ConfigMap in namespace: $NAMESPACE"

kubectl create configmap postgres-init-scripts \
  --from-file=01-init-db.sql="$SCRIPT_DIR/init-db.sql" \
  --from-file=02-seed-db.sql="$SCRIPT_DIR/seed-db.sql" \
  --from-file=03-add-oauth-fields.sql="$SCRIPT_DIR/add-oauth-fields.sql" \
  --from-file=04-create-journal-table.sql="$SCRIPT_DIR/create-journal-table.sql" \
  --from-file=05-create-user-analysis-table.sql="$SCRIPT_DIR/create-user-analysis-table.sql" \
  --namespace="$NAMESPACE" \
  --dry-run=client \
  -o yaml | kubectl apply -f -

echo "✓ ConfigMap created successfully"
