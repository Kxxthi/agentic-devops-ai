/**
 * Deployment & Docker Tests
 * Testing deployment configurations and Docker setup
 */

const fs = require('fs');
const path = require('path');

describe('Deployment Tests', () => {
  describe('Docker Configuration', () => {
    it('should have backend Dockerfile', () => {
      const dockerfilePath = path.join(__dirname, '../../Dockerfile');
      expect(fs.existsSync(dockerfilePath)).toBe(true);
    });

    it('should have frontend Dockerfile', () => {
      const dockerfilePath = path.join(__dirname, '../../../frontend/vite-project/Dockerfile');
      expect(fs.existsSync(dockerfilePath)).toBe(true);
    });

    it('should have docker-compose.yml', () => {
      const composePath = path.join(__dirname, '../../../docker-compose.yml');
      expect(fs.existsSync(composePath)).toBe(true);
    });
  });

  describe('Dockerfile Content', () => {
    it('backend Dockerfile should use node base image', () => {
      const dockerfilePath = path.join(__dirname, '../../Dockerfile');
      const content = fs.readFileSync(dockerfilePath, 'utf8');
      expect(content).toContain('node');
    });

    it('backend Dockerfile should expose port', () => {
      const dockerfilePath = path.join(__dirname, '../../Dockerfile');
      const content = fs.readFileSync(dockerfilePath, 'utf8');
      expect(content).toContain('EXPOSE');
    });

    it('frontend Dockerfile should use node base image', () => {
      const dockerfilePath = path.join(__dirname, '../../frontend/vite-project/Dockerfile');
      const content = fs.readFileSync(dockerfilePath, 'utf8');
      expect(content).toContain('node');
    });
  });

  describe('Docker Compose Configuration', () => {
    it('should define backend service', () => {
      const composePath = path.join(__dirname, '../../docker-compose.yml');
      const content = fs.readFileSync(composePath, 'utf8');
      expect(content).toContain('backend');
    });

    it('should define frontend service', () => {
      const composePath = path.join(__dirname, '../../docker-compose.yml');
      const content = fs.readFileSync(composePath, 'utf8');
      expect(content).toContain('frontend');
    });

    it('should define mongodb service', () => {
      const composePath = path.join(__dirname, '../../docker-compose.yml');
      const content = fs.readFileSync(composePath, 'utf8');
      expect(content).toContain('mongo');
    });

    it('should have port mappings', () => {
      const composePath = path.join(__dirname, '../../docker-compose.yml');
      const content = fs.readFileSync(composePath, 'utf8');
      expect(content).toContain('ports');
    });
  });

  describe('Environment Configuration', () => {
    it('should have environment template', () => {
      const envPath = path.join(__dirname, '../.env.example');
      expect(fs.existsSync(envPath)).toBe(true);
    });
  });

  describe('Health Checks', () => {
    it('should define health check in compose', () => {
      const composePath = path.join(__dirname, '../../docker-compose.yml');
      const content = fs.readFileSync(composePath, 'utf8');
      expect(content).toContain('healthcheck');
    });
  });
});
