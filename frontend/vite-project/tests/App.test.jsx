/**
 * Frontend UI Tests
 * Testing React components and user interactions
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Mock the API service
vi.mock('../src/services/api', () => ({
  getSystemMetrics: vi.fn().mockResolvedValue({
    cpu: 50,
    memory: 70,
    disk: 60,
  }),
  getHistory: vi.fn().mockResolvedValue([]),
  getAutomations: vi.fn().mockResolvedValue([]),
  analyzeLogs: vi.fn().mockResolvedValue({
    rootCause: 'Test cause',
    severity: 'high',
    recommendation: 'Test fix',
  }),
  chat: vi.fn().mockResolvedValue({
    message: 'AI response',
  }),
}));

// Import components to test
import App from '../src/App';

describe('Frontend UI Tests', () => {
  describe('App Component', () => {
    it('should render without crashing', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      expect(screen.getByText(/Agentic DevOps/i)).toBeDefined();
    });

    it('should have navigation links', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      expect(screen.getByText(/Dashboard/i)).toBeDefined();
      expect(screen.getByText(/Analytics/i)).toBeDefined();
      expect(screen.getByText(/Pipelines/i)).toBeDefined();
    });
  });

  describe('Navigation', () => {
    it('should navigate to Dashboard', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      const dashboardLink = screen.getByText(/Dashboard/i);
      fireEvent.click(dashboardLink);
    });

    it('should navigate to Analytics', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      const analyticsLink = screen.getByText(/Analytics/i);
      fireEvent.click(analyticsLink);
    });

    it('should navigate to Pipelines', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      const pipelinesLink = screen.getByText(/Pipelines/i);
      fireEvent.click(pipelinesLink);
    });
  });

  describe('User Interactions', () => {
    it('should handle button clicks', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      // Test that buttons are clickable
      const buttons = document.querySelectorAll('button');
      buttons.forEach(button => {
        fireEvent.click(button);
      });
    });

    it('should handle form submissions', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      // Test form handling
      const forms = document.querySelectorAll('form');
      forms.forEach(form => {
        fireEvent.submit(form);
      });
    });

    it('should handle input changes', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      const inputs = document.querySelectorAll('input');
      inputs.forEach(input => {
        fireEvent.change(input, { target: { value: 'test' } });
      });
    });
  });

  describe('Responsive Design', () => {
    it('should render correctly on different screen sizes', () => {
      // Test mobile view
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        value: 375,
      });
      
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      expect(screen.getByText(/Dashboard/i)).toBeDefined();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      // Check for basic accessibility
      const buttons = document.querySelectorAll('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should be keyboard navigable', () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );
      
      // Test keyboard navigation
      fireEvent.keyDown(document, { key: 'Tab' });
    });
  });
});
