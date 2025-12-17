# Kubernetes Deployment Guide

This guide explains how to deploy the journal application to Kubernetes (local minikube or production GKE).

## Quick Start - Local Deployment with minikube

### Prerequisites

- Docker installed
- minikube installed (`brew install minikube` on macOS)
- kubectl installed (comes with minikube)

### Step 1: Start minikube

```bash
# Start minikube with adequate resources
minikube start --cpus=4 --memory=8192 --driver=docker

# Enable required addons
minikube addons enable ingress
minikube addons enable metrics-server
```

### Step 2: Build Docker Images in minikube

```bash
# Point Docker CLI to minikube's Docker daemon
eval $(minikube docker-env)

# Build all images (from project root)
docker build -t journal-api:local -f api/Dockerfile .
docker build -t journal-web:local -f web/Dockerfile .
docker build -t journal-event-consumer:local -f event-consumer/Dockerfile .

# Verify images are built
minikube image ls | grep journal
```

### Step 3: Create Namespace and Secrets

```bash
# Create namespace
kubectl create namespace journal

# Create secrets (replace with your actual values)
kubectl create secret generic journal-secrets \
  --from-literal=postgres-password='postgres' \
  --from-literal=jwt-secret='your-jwt-secret-256-bits-long' \
  --from-literal=access-token-secret='your-access-token-secret' \
  --from-literal=refresh-token-secret='your-refresh-token-secret' \
  --from-literal=google-client-id='your-google-client-id' \
  --from-literal=google-client-secret='your-google-client-secret' \
  --from-literal=openai-api-key='sk-your-openai-api-key' \
  -n journal
```

### Step 4: Deploy Infrastructure (PostgreSQL, Kafka)

```bash
# Deploy ConfigMap
kubectl apply -f k8s/base/configmap.yaml

# Deploy PostgreSQL
./k8s/base/postgres/create-init-configmap.sh journal
kubectl apply -f k8s/base/postgres/statefulset.yaml
kubectl apply -f k8s/base/postgres/service.yaml

# Wait for PostgreSQL to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n journal --timeout=300s

# Deploy Zookeeper
kubectl apply -f k8s/base/kafka/zookeeper-statefulset.yaml
kubectl apply -f k8s/base/kafka/zookeeper-service.yaml

# Wait for Zookeeper to be ready
kubectl wait --for=condition=ready pod -l app=zookeeper -n journal --timeout=300s

# Deploy Kafka
kubectl apply -f k8s/base/kafka/kafka-statefulset.yaml
kubectl apply -f k8s/base/kafka/kafka-service.yaml

# Wait for Kafka to be ready
kubectl wait --for=condition=ready pod -l app=kafka -n journal --timeout=300s
```

### Step 5: Deploy Applications

```bash
# Deploy API
kubectl apply -f k8s/base/api/deployment.yaml
kubectl apply -f k8s/base/api/service.yaml

# Deploy Web
kubectl apply -f k8s/base/web/deployment.yaml
kubectl apply -f k8s/base/web/service.yaml

# Deploy Event Consumer
kubectl apply -f k8s/base/event-consumer/deployment.yaml
kubectl apply -f k8s/base/event-consumer/service.yaml

# Check all pods
kubectl get pods -n journal
```

### Step 6: Setup Ingress and Access

```bash
# Deploy ingress
kubectl apply -f k8s/local/ingress.yaml

# Start minikube tunnel (run in separate terminal, keep running)
minikube tunnel

# Add journal.local to /etc/hosts
echo "127.0.0.1 journal.local" | sudo tee -a /etc/hosts

# Access the application
open http://journal.local
```

## Verification

```bash
# Check all resources
kubectl get all -n journal

# Check pod logs
kubectl logs -f deployment/api -n journal
kubectl logs -f deployment/web -n journal
kubectl logs -f deployment/event-consumer -n journal

# Check PostgreSQL
kubectl exec -it postgres-0 -n journal -- psql -U postgres -d journal -c '\dt'

# Test API health
curl http://journal.local/api/health

# Port forwarding (alternative to ingress)
kubectl port-forward svc/api-service 3000:3000 -n journal
kubectl port-forward svc/web-service 8080:80 -n journal
```

## Troubleshooting

### Pods in CrashLoopBackOff

```bash
# Check logs
kubectl logs <pod-name> -n journal --previous

# Describe pod for events
kubectl describe pod <pod-name> -n journal

# Common issues:
# - Missing secrets: verify kubectl get secrets -n journal
# - Dependencies not ready: check postgres and kafka pods
# - Image not found: verify images with minikube image ls | grep journal
```

### PostgreSQL Init Scripts Not Running

```bash
# Check ConfigMap
kubectl get configmap postgres-init-scripts -n journal -o yaml

# Check PostgreSQL logs
kubectl logs postgres-0 -n journal | grep "init-db.sql"

# Restart PostgreSQL (delete pod, StatefulSet will recreate)
kubectl delete pod postgres-0 -n journal
```

### Kafka Connection Issues

```bash
# Check Kafka and Zookeeper pods
kubectl get pods -l app=kafka -n journal
kubectl get pods -l app=zookeeper -n journal

# Test Kafka from inside cluster
kubectl run kafka-test -it --rm --image=confluentinc/cp-kafka:7.6.0 -n journal -- \
  kafka-topics --list --bootstrap-server kafka-service:9092
```

### Ingress Not Working

```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress resource
kubectl describe ingress journal-ingress -n journal

# Verify minikube tunnel is running
# It must run continuously in a separate terminal
```

## Cleanup

```bash
# Delete all resources
kubectl delete namespace journal

# Stop minikube
minikube stop

# Delete minikube cluster
minikube delete
```

## Directory Structure

```
k8s/
├── base/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml.example
│   ├── postgres/
│   │   ├── init-configmap.yaml
│   │   ├── statefulset.yaml
│   │   └── service.yaml
│   ├── kafka/
│   │   ├── zookeeper-statefulset.yaml
│   │   ├── zookeeper-service.yaml
│   │   ├── kafka-statefulset.yaml
│   │   └── kafka-service.yaml
│   ├── api/
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   ├── web/
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   └── event-consumer/
│       ├── deployment.yaml
│       └── service.yaml
├── local/
│   └── ingress.yaml
└── gke/
    └── (future production manifests)
```

## Next Steps

- [ ] Test complete end-to-end flow
- [ ] Create GitHub Actions workflows
- [ ] Set up GKE production cluster
- [ ] Implement HorizontalPodAutoscaler
- [ ] Add monitoring and alerting
