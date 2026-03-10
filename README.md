# Agentic DevOps AI

AI-powered DevOps automation platform for intelligent CI/CD pipeline monitoring, automation, and incident management.

## Features

- 🤖 AI-powered pipeline analysis and monitoring
- 🔄 Automated CI/CD workflows
- 📊 Real-time analytics and metrics
- 🔔 Smart notifications
- 🔐 Multi-provider CI/CD integration (GitHub, GitLab, Jenkins, Azure DevOps, ArgoCD)
- ☸️ Kubernetes integration
- 💬 AI Assistant for DevOps queries

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Redis for caching
- WebSocket for real-time updates
- JWT Authentication
- OpenAI/Groq for AI capabilities

### Frontend
- React + Vite
- Tailwind CSS
- Recharts for analytics

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Redis

### Installation

```
bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend/vite-project
npm install

# Configure environment
cp backend/.env.example backend/.env
# Edit .env with your credentials
```

### Running the Application

```
bash
# Development - Backend
cd backend
npm run dev

# Development - Frontend
cd frontend/vite-project
npm run dev

# Production
docker-compose up --build
```

## API Documentation

See [docs/API.md](docs/API.md) for full API documentation.

## License

ISC
