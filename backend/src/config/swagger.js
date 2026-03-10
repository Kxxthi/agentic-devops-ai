/**
 * Swagger/OpenAPI Configuration
 * API documentation for the Agentic DevOps AI Backend
 */

const config = require('./index');
const swaggerJsdoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Agentic DevOps AI API',
      version: '1.0.0',
      description: `
## Overview
AI-powered DevOps automation backend that provides:
- Log analysis with AI
- CI/CD pipeline automation
- Real-time monitoring
- Webhook integrations
- Chat with AI assistant

## Authentication
Some endpoints require authentication. Use the \`Authorization\` header with a Bearer token.
      `,
      contact: {
        name: 'API Support',
        email: 'support@agentic-devops-ai.local'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: `http://localhost:${config.server.port}`,
        description: 'Local development server'
      },
      {
        url: '{baseUrl}/api',
        description: 'API Base URL',
        variables: {
          baseUrl: {
            default: 'http://localhost:5000'
          }
        }
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        },
        apiKeyHeader: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API Key for authentication'
        }
      },
      schemas: {
        // Error schema
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'ERROR_CODE'
                },
                message: {
                  type: 'string',
                  example: 'Error message'
                }
              }
            }
          }
        },
        // Success response
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        },
        // Analysis request
        AnalysisRequest: {
          type: 'object',
          required: ['logs'],
          properties: {
            logs: {
              type: 'string',
              description: 'Log content to analyze',
              example: 'Error: Connection refused at line 42'
            },
            source: {
              type: 'string',
              enum: ['manual', 'ci', 'webhook'],
              default: 'manual',
              description: 'Source of the logs'
            }
          }
        },
        // Analysis response
        AnalysisResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            analysis: {
              type: 'object',
              properties: {
                rootCause: { type: 'string' },
                severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
                recommendation: { type: 'string' },
                confidence: { type: 'number' }
              }
            }
          }
        },
        // Chat request
        ChatRequest: {
          type: 'object',
          required: ['question'],
          properties: {
            question: {
              type: 'string',
              description: 'Question to ask the AI assistant',
              maxLength: 1000,
              example: 'How can I optimize my CI/CD pipeline?'
            },
            sessionId: {
              type: 'string',
              description: 'Optional session ID for conversation continuity'
            }
          }
        },
        // Chat response
        ChatResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            sessionId: { type: 'string' }
          }
        },
        // Automation rule
        AutomationRule: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            enabled: { type: 'boolean' },
            trigger: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                condition: { type: 'object' }
              }
            },
            action: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                config: { type: 'object' }
              }
            },
            stats: {
              type: 'object',
              properties: {
                totalExecutions: { type: 'number' },
                successfulExecutions: { type: 'number' },
                failedExecutions: { type: 'number' },
                lastExecutedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        },
        // Pipeline run
        PipelineRun: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            status: {
              type: 'string',
              enum: ['pending', 'running', 'success', 'failed', 'cancelled']
            },
            stages: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  status: { type: 'string' },
                  duration: { type: 'number' }
                }
              }
            },
            createdAt: { type: 'string', format: 'date-time' },
            completedAt: { type: 'string', format: 'date-time' }
          }
        },
        // Metrics
        SystemMetrics: {
          type: 'object',
          properties: {
            cpu: {
              type: 'object',
              properties: {
                usage: { type: 'number' },
                cores: { type: 'number' }
              }
            },
            memory: {
              type: 'object',
              properties: {
                total: { type: 'number' },
                used: { type: 'number' },
                free: { type: 'number' },
                usagePercent: { type: 'number' }
              }
            },
            disk: {
              type: 'object',
              properties: {
                total: { type: 'number' },
                used: { type: 'number' },
                free: { type: 'number' },
                usagePercent: { type: 'number' }
              }
            },
            network: {
              type: 'object',
              properties: {
                rx: { type: 'number' },
                tx: { type: 'number' }
              }
            },
            timestamp: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    tags: [
      {
        name: 'Analysis',
        description: 'AI-powered log analysis endpoints'
      },
      {
        name: 'Chat',
        description: 'AI Assistant chat endpoints'
      },
      {
        name: 'History',
        description: 'Analysis history and analytics'
      },
      {
        name: 'CI/CD',
        description: 'CI/CD pipeline management'
      },
      {
        name: 'Automations',
        description: 'Automation rules management'
      },
      {
        name: 'Webhooks',
        description: 'Webhook integrations'
      },
      {
        name: 'Metrics',
        description: 'System monitoring and metrics'
      },
      {
        name: 'Health',
        description: 'Health check endpoints'
      }
    ]
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = {
  swaggerSpec,
  swaggerUi: require('swagger-ui-express')
};
