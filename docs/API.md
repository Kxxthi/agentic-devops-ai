# API Documentation

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Authentication Endpoints

#### POST /api/v1/auth/register
Register a new user.

**Request Body:**
```
json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```
json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt_token"
  }
}
```

#### POST /api/v1/auth/login
Login with email and password.

**Request Body:**
```
json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```
json
{
  "success": true,
  "data": {
    "user": {...},
    "token": "jwt_token"
  }
}
```

#### POST /api/v1/auth/google
Login/Register with Google OAuth.

#### POST /api/v1/auth/microsoft
Login/Register with Microsoft OAuth.

#### POST /api/v1/auth/github
Login/Register with GitHub OAuth.

---

## Chat Endpoints

### POST /api/v1/chat/message
Send a message to the AI assistant.

**Request Body:**
```
json
{
  "message": "What is the status of pipeline #123?",
  "sessionId": "optional_session_id"
}
```

**Response:**
```
json
{
  "success": true,
  "data": {
    "response": "The pipeline #123 is currently running...",
    "sessionId": "session_id",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET /api/v1/chat/history
Get chat history for the authenticated user.

**Query Parameters:**
- `sessionId` (optional): Filter by session
- `limit` (optional, default: 50): Number of messages
- `skip` (optional, default: 0): Pagination offset

### GET /api/v1/chat/sessions
Get all chat sessions for the authenticated user.

---

## Pipeline Endpoints

### GET /api/v1/pipelines
List all pipelines.

**Query Parameters:**
- `status` (optional): Filter by status
- `page` (optional, default: 1)
- `limit` (optional, default: 20)

### GET /api/v1/pipelines/:id
Get pipeline details by ID.

### POST /api/v1/pipelines
Create a new pipeline.

**Request Body:**
```
json
{
  "name": "my-pipeline",
  "repository": "org/repo",
  "branch": "main",
  "config": {
    "stages": ["build", "test", "deploy"]
  }
}
```

### POST /api/v1/pipelines/:id/run
Trigger a pipeline run.

### DELETE /api/v1/pipelines/:id
Delete a pipeline.

---

## CI/CD Endpoints

### GET /api/v1/ci/status
Get CI/CD status for all projects.

### GET /api/v1/ci/projects/:projectId/builds
Get builds for a specific project.

### GET /api/v1/ci/projects/:projectId/builds/:buildId
Get details of a specific build.

---

## Automation Endpoints

### GET /api/v1/automations
List all automations.

### POST /api/v1/automations
Create a new automation.

**Request Body:**
```
json
{
  "name": "Auto-restart on failure",
  "trigger": {
    "type": "pipeline_failure",
    "pipelineId": "pipeline_123"
  },
  "action": {
    "type": "restart_pipeline",
    "pipelineId": "pipeline_123"
  }
}
```

### PUT /api/v1/automations/:id
Update an automation.

### DELETE /api/v1/automations/:id
Delete an automation.

---

## Analysis Endpoints

### POST /api/v1/analyze/logs
Analyze logs using AI.

**Request Body:**
```
json
{
  "logs": "Error: Connection refused...",
  "context": {
    "service": "api-gateway"
  }
}
```

**Response:**
```
json
{
  "success": true,
  "data": {
    "analysis": {
      "rootCause": "Database connection pool exhausted",
      "severity": "high",
      "recommendations": [
        "Increase database connection pool size",
        "Check for memory leaks"
      ]
    }
  }
}
```

### POST /api/v1/analyze/failure
Analyze a pipeline failure.

**Request Body:**
```
json
{
  "pipelineId": "pipeline_123",
  "buildId": "build_456"
}
```

---

## History Endpoints

### GET /api/v1/history
Get execution history.

**Query Parameters:**
- `type` (optional): Filter by type (pipeline, automation, etc.)
- `startDate` (optional)
- `endDate` (optional)
- `page` (optional)
- `limit` (optional)

---

## Metrics Endpoints

### GET /api/v1/metrics
Get system metrics.

### GET /api/v1/metrics/pipelines
Get pipeline-specific metrics.

### GET /api/v1/metrics/automations
Get automation-specific metrics.

---

## Webhook Endpoints

### POST /api/v1/webhooks/github
Handle GitHub webhooks.

### POST /api/v1/webhooks/jenkins
Handle Jenkins webhooks.

### POST /api/v1/webhooks/generic
Handle generic webhooks.

---

## Organization Endpoints

### GET /api/v1/organizations
List organizations (admin only).

### POST /api/v1/organizations
Create a new organization.

### GET /api/v1/organizations/:id
Get organization details.

### PUT /api/v1/organizations/:id
Update organization.

---

## Memory Endpoints

### GET /api/v1/memory
Get AI memory/knowledge base.

### POST /api/v1/memory
Add to AI memory.

**Request Body:**
```
json
{
  "content": "Important information about the system",
  "tags": ["important", "system"]
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```
json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| UNAUTHORIZED | Invalid or missing authentication token |
| FORBIDDEN | Insufficient permissions |
| NOT_FOUND | Resource not found |
| VALIDATION_ERROR | Invalid request body |
| RATE_LIMIT_EXCEEDED | Too many requests |
| INTERNAL_ERROR | Server error |

---

## Rate Limiting

API requests are rate-limited:
- **Authenticated users**: 1000 requests per minute
- **Unauthenticated users**: 60 requests per minute

Rate limit headers are included in all responses:
- `X-RateLimit-Limit`: Maximum requests per minute
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Unix timestamp when the limit resets
