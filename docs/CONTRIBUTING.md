# Contributing to Agentic DevOps AI

Thank you for your interest in contributing to Agentic DevOps AI!

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Environment](#development-environment)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [提交Pull Request](#提交pull-request)
- [Style Guidelines](#style-guidelines)

## Code of Conduct

By participating in this project, you are expected to uphold our [Code of Conduct](https://github.com/your-org/agentic-devops-ai/blob/main/CODE_OF_CONDUCT.md). Please report unacceptable behavior to maintainers@yourorg.com.

## Getting Started

1. Fork the repository
2. Clone your fork:
   
```
bash
   git clone https://github.com/<your-username>/agentic-devops-ai.git
   cd agentic-devops-ai
   
```

3. Add the original repository as upstream:
   
```
bash
   git remote add upstream https://github.com/your-org/agentic-devops-ai.git
   
```

4. Create a feature branch:
   
```
bash
   git checkout -b feature/your-feature-name
   
```

## Development Environment

### Prerequisites

- Node.js 18+
- MongoDB 6+
- Docker (optional)

### Setup

1. Install backend dependencies:
   
```
bash
   cd backend
   npm install
   
```

2. Install frontend dependencies:
   
```
bash
   cd frontend/vite-project
   npm install
   
```

3. Copy the environment configuration:
   
```
bash
   cp backend/.env.example backend/.env
   
```

4. Start MongoDB:
   
```
bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:6
   
   # Or using local installation
   mongod --dbpath /path/to/data
   
```

5. Start the development servers:
   
```
bash
   # Backend (from backend directory)
   npm run dev
   
   # Frontend (from frontend/vite-project directory)
   npm run dev
   
```

## Making Changes

1. Keep your changes focused and atomic
2. Write meaningful commit messages
3. Follow the coding style guidelines
4. Add tests for new features
5. Update documentation as needed

### Project Structure

```
agentic-devops-ai/
├── backend/                 # Node.js backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── middlewares/   # Express middlewares
│   │   ├── agents/        # AI agents
│   │   ├── integrations/  # Third-party integrations
│   │   └── utils/         # Utility functions
│   └── tests/             # Test files
│
├── frontend/               # React frontend
│   └── vite-project/
│       └── src/
│           ├── components/
│           ├── pages/
│           ├── hooks/
│           └── services/
│
└── k8s/                   # Kubernetes configurations
```

## Testing

### Running Tests

```
bash
# Backend tests
cd backend
npm test

# Run specific test file
npm test -- tests/services/pipeline.service.test.js

# Run tests with coverage
npm run test:coverage

# Frontend tests
cd frontend/vite-project
npm test
```

### Writing Tests

- Use Jest for backend testing
- Use React Testing Library for frontend testing
- Follow the AAA pattern (Arrange, Act, Assert)
- Include meaningful test descriptions

Example:
```
javascript
describe('PipelineService', () => {
  describe('createPipeline', () => {
    it('should create a new pipeline with valid data', async () => {
      // Arrange
      const pipelineData = { name: 'test-pipeline', repo: 'org/repo' };
      
      // Act
      const result = await PipelineService.create(pipelineData);
      
      // Assert
      expect(result).toHaveProperty('id');
      expect(result.name).toBe('test-pipeline');
    });
  });
});
```

## 提交Pull Request

1. Sync your fork with upstream:
   
```
bash
   git fetch upstream
   git merge upstream/main
   
```

2. Run tests to ensure everything passes:
   
```
bash
   npm test
   
```

3. Commit your changes:
   
```
bash
   git add .
   git commit -m "feat: add new feature"
   
```

4. Push to your fork:
   
```
bash
   git push origin feature/your-feature-name
   
```

5. Open a Pull Request:
   - Fill out the PR template
   - Link related issues
   - Request reviewers

### PR Title Format

Use conventional commits format:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Tests
- `chore:` Build process, dependencies

## Style Guidelines

### JavaScript/Node.js

- Use ES6+ features
- Use `const` and `let`, avoid `var`
- Use meaningful variable names
- Keep functions small and focused
- Add JSDoc comments for public APIs

### React

- Use functional components with hooks
- Follow React best practices
- Use PropTypes or TypeScript for type safety
- Keep components small and reusable

### Git

- Use meaningful commit messages
- Keep commits atomic
- Write in imperative mood

## Questions?

- Open an issue for bugs or feature requests
- Join our Discord community
- Email maintainers@yourorg.com

Thank you for contributing!
