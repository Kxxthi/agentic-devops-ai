# Agentic DevOps AI

An intelligent DevOps automation platform that leverages AI agents to manage CI/CD pipelines, analyze failures, and automate remediation tasks.

## Features

- **AI-Powered Automation**: Intelligent agents that can analyze, decide, and act on DevOps tasks
- **Multi-Platform Integration**: Support for GitHub Actions, Azure DevOps, Jenkins, ArgoCD, Terraform, and Kubernetes
- **Real-time Monitoring**: Live pipeline monitoring with WebSocket support
- **Chat Interface**: Natural language interface for interacting with DevOps systems
- **RAG-powered Knowledge Base**: Context-aware responses using retrieval-augmented generation

## Architecture

### Backend (Node.js/Express)
- RESTful API with Express.js
- MongoDB for data persistence
- WebSocket for real-time communication
- JWT authentication with OAuth support (Google, Microsoft, GitHub)
- Rate limiting and security middleware

### Frontend (React/Vite)
- Modern React application with Vite
- Tailwind CSS for styling
- Real-time updates via WebSocket
- Interactive dashboard with analytics

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB
- Docker & Docker Compose (optional)

### Installation

1. Clone the repository
2. Install backend dependencies:
   
```
bash
   cd backend
   npm install
   
```

3. Install frontend dependencies:
   
```
bash
   cd frontend/vite-project
   npm install
   
```

4. Configure environment variables:
   
```bash
   cp backend/.env.example backend/.env
   
```

5. Start the development servers:
   
```
bash
   # Backend
   npm run dev
   
   # Frontend (in another terminal)
   cd frontend/vite-project
   npm run dev
   
```

### Docker Deployment

```
bash
docker-compose up -d
```

## Documentation

- [API Documentation](API.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Deployment Guide](DEPLOYMENT.md)

## License

MIT License
