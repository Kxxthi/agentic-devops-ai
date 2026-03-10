# Deployment Guide

This guide covers deploying Agentic DevOps AI to various environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Docker Deployment](#docker-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Environment Variables](#environment-variables)
- [Production Checklist](#production-checklist)
- [Monitoring](#monitoring)

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Kubernetes 1.24+ (for K8s deployment)
- MongoDB 6.0+ (external or managed)

## Docker Deployment

### Quick Start

1. Clone the repository:
   
```
bash
   git clone https://github.com/your-org/agentic-devops-ai.git
   cd agentic-devops-ai
   
```

2. Configure environment variables:
   
```
bash
   cp backend/.env.example backend/.env
   # Edit .env with your configuration
   
```

3. Start the services:
   
```
bash
   docker-compose up -d
   
```

4. Verify the deployment:
   
```
bash
   docker-compose ps
   curl http://localhost:3000/health
   
```

### Docker Compose Services

The `docker-compose.yml` includes:

- **backend**: Node.js API server
- **frontend**: React frontend with Nginx
- **mongodb**: MongoDB database
- **redis**: Redis cache (optional)

### Building Images

```
bash
# Build all images
docker-compose build

# Build specific service
docker-compose build backend
docker-compose build frontend
```

## Kubernetes Deployment

### Prerequisites

- kubectl configured with your cluster
- Helm 3 (optional)

### Deploy Backend

```
bash
kubectl apply -f k8s/backend-deployment.yaml
```

### Deploy Frontend

```
bash
kubectl apply -f k8s/frontend-deployment.yaml
```

### Configuration

Update the Kubernetes manifests with your specific configuration:

```
yaml
env:
  - name: MONGODB_URI
    value: "mongodb://mongo-service:27017/agentic-devops"
  - name: JWT_SECRET
    valueFrom:
      secretKeyRef:
        name: app-secrets
        key: jwt-secret
```

## Environment Variables

### Backend Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/agentic-devops` |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRE` | JWT expiration time | `7d` |
| `REDIS_URL` | Redis connection string | - |
| `AI_PROVIDER` | AI provider (openai, anthropic) | `openai` |
| `AI_API_KEY` | AI API key | - |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | - |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | - |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | - |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | - |
| `MICROSOFT_CLIENT_ID` | Microsoft OAuth client ID | - |
| `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth client secret | - |
| `RATE_LIMIT_WINDOW` | Rate limit window (ms) | `60000` |
| `RATE_LIMIT_MAX` | Max requests per window | `1000` |
| `LOG_LEVEL` | Logging level | `info` |

### Frontend Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3000/api/v1` |
| `VITE_WS_URL` | WebSocket URL | `ws://localhost:3000` |

## Production Checklist

### Security

- [ ] Change all default secrets
- [ ] Enable HTTPS/TLS
- [ ] Configure firewall rules
- [ ] Enable authentication
- [ ] Set up RBAC
- [ ] Configure CORS properly

### Performance

- [ ] Enable caching (Redis)
- [ ] Configure connection pooling
- [ ] Set up load balancing
- [ ] Enable compression
- [ ] Configure static file serving

### Monitoring

- [ ] Set up logging
- [ ] Configure metrics collection
- [ ] Enable health checks
- [ ] Set up alerting
- [ ] Configure log aggregation

### Backup & Recovery

- [ ] Configure database backups
- [ ] Test backup restoration
- [ ] Document recovery procedures

## Monitoring

### Health Checks

The application exposes health check endpoints:

```
GET /health
GET /health/ready
GET /health/live
```

### Metrics

Prometheus-compatible metrics are available at:

```
GET /metrics
```

### Logs

Configure log aggregation with:

```
bash
# Docker
docker-compose logs -f backend

# Kubernetes
kubectl logs -f deployment/backend
```

## Scaling

### Horizontal Scaling

```
bash
# Scale backend replicas
kubectl scale deployment backend --replicas=3

# Scale with HPA
kubectl autoscale deployment backend --min=2 --max=10 --cpu-percent=70
```

### Database Scaling

- Use MongoDB replica set for high availability
- Consider sharding for large datasets
- Use read replicas for read-heavy workloads

## Troubleshooting

### Common Issues

1. **Service not starting**
   - Check environment variables
   - Verify database connectivity
   - Check logs for errors

2. **Authentication failures**
   - Verify JWT_SECRET is set
   - Check OAuth credentials
   - Review token expiration settings

3. **Performance issues**
   - Check database connection pool
   - Review cache configuration
   - Monitor resource usage

### Getting Help

- Check logs: `docker-compose logs`
- Restart services: `docker-compose restart`
- Rebuild: `docker-compose up --build`

## CI/CD Integration

Example GitHub Actions workflow:

```
yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build and push Docker images
        run: |
          docker-compose build
          docker-compose push
      - name: Deploy to Kubernetes
        run: |
          kubectl apply -f k8s/
