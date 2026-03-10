/**
 * AI Agent Tests
 * Testing AI agents for log analysis and auto-fix
 */

// Mock AI service
jest.mock('../../src/services/ai.service', () => ({
  analyzeLogs: jest.fn().mockResolvedValue({
    rootCause: 'Memory leak in worker process',
    severity: 'high',
    recommendation: 'Increase memory limit and add restart policy',
    confidence: 0.92,
  }),
  generateResponse: jest.fn().mockResolvedValue('AI generated response'),
}));

const aiService = require('../../src/services/ai.service');
const logAnalysisAgent = require('../../src/agents/logAnalysis.agent');
const decisionAgent = require('../../src/agents/decision.agent');
const actionAgent = require('../../src/agents/action.agent');

describe('AI Agent Tests', () => {
  describe('Log Analysis Agent', () => {
    it('should analyze log errors', async () => {
      const logs = `Error: Connection refused at line 42
  at Process.on(...)
  at emit(...)
`;

      const result = await logAnalysisAgent.analyze(logs, 'ci');

      expect(result).toBeDefined();
      expect(result.rootCause).toBeDefined();
      expect(result.severity).toBeDefined();
      expect(result.recommendation).toBeDefined();
      expect(result.confidence).toBeDefined();
    });

    it('should detect error patterns', async () => {
      const errorLogs = `Error: TypeError: Cannot read property 'x' of undefined
Error: ENOENT: no such file or directory`;

      const result = await logAnalysisAgent.detectPatterns(errorLogs);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should categorize severity', async () => {
      const criticalLog = 'FATAL: System crash';
      const warningLog = 'WARN: Memory usage high';
      const infoLog = 'INFO: Server started';

      expect(logAnalysisAgent.getSeverity(criticalLog)).toBe('critical');
      expect(logAnalysisAgent.getSeverity(warningLog)).toBe('warning');
      expect(logAnalysisAgent.getSeverity(infoLog)).toBe('info');
    });
  });

  describe('Decision Agent', () => {
    it('should make decisions based on analysis', async () => {
      const analysis = {
        rootCause: 'Database connection pool exhausted',
        severity: 'high',
        recommendation: 'Increase pool size',
        confidence: 0.85,
      };

      const decision = await decisionAgent.decide(analysis);

      expect(decision).toBeDefined();
      expect(decision.action).toBeDefined();
      expect(decision.priority).toBeDefined();
    });

    it('should evaluate confidence threshold', async () => {
      const highConfidence = { confidence: 0.9 };
      const lowConfidence = { confidence: 0.4 };

      expect(decisionAgent.shouldAutoFix(highConfidence)).toBe(true);
      expect(decisionAgent.shouldAutoFix(lowConfidence)).toBe(false);
    });
  });

  describe('Action Agent', () => {
    it('should execute auto-fix actions', async () => {
      const action = {
        type: 'scale',
        target: 'worker-service',
        config: { replicas: 3 },
      };

      const result = await actionAgent.execute(action);

      expect(result).toBeDefined();
      expect(result.success).toBeDefined();
    });

    it('should verify fixes', async () => {
      const fix = { type: 'restart', target: 'worker' };
      const verification = await actionAgent.verify(fix);

      expect(verification).toBeDefined();
      expect(verification.verified).toBeDefined();
    });

    it('should rollback failed fixes', async () => {
      const failedAction = { type: 'scale', target: 'service' };
      const rollback = await actionAgent.rollback(failedAction);

      expect(rollback).toBeDefined();
      expect(rollback.rolledBack).toBeDefined();
    });
  });
});
