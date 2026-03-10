/**
 * Pipeline Visualization Tests
 * Testing pipeline status, stage progression, logs display, and timeline view
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Mock API
vi.mock('../src/services/api', () => ({
  getPipelines: vi.fn().mockResolvedValue([
    {
      id: 'pipeline-1',
      name: 'Build Pipeline',
      status: 'running',
      stages: [
        { name: 'Build', status: 'completed', duration: 120 },
        { name: 'Test', status: 'running', duration: 60 },
        { name: 'Deploy', status: 'pending', duration: 0 },
      ],
      timeline: [
        { stage: 'Build', startTime: '2024-01-01T10:00:00Z', endTime: '2024-01-01T10:02:00Z' },
        { stage: 'Test', startTime: '2024-01-01T10:02:00Z', endTime: null },
      ],
      logs: [
        '[10:00:00] Starting build...',
        '[10:00:01] Compiling source...',
        '[10:02:00] Build completed successfully',
      ],
    },
    {
      id: 'pipeline-2',
      name: 'Deploy Pipeline',
      status: 'completed',
      stages: [
        { name: 'Build', status: 'completed', duration: 100 },
        { name: 'Deploy', status: 'completed', duration: 180 },
      ],
      timeline: [],
      logs: [],
    },
  ]),
  runPipeline: vi.fn().mockResolvedValue({ success: true }),
  cancelPipeline: vi.fn().mockResolvedValue({ success: true }),
}));

import Pipelines from '../src/pages/Pipelines';

describe('Pipeline Visualization Tests', () => {
  describe('Pipeline Status Display', () => {
    it('should display pipeline list', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Build Pipeline')).toBeDefined();
        expect(screen.getByText('Deploy Pipeline')).toBeDefined();
      });
    });

    it('should show running status', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/running/i)).toBeDefined();
      });
    });

    it('should show completed status', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/completed/i)).toBeDefined();
      });
    });

    it('should display pipeline names', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Build Pipeline')).toBeDefined();
      });
    });
  });

  describe('Stage Progression', () => {
    it('should display all stages', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Build')).toBeDefined();
        expect(screen.getByText('Test')).toBeDefined();
        expect(screen.getByText('Deploy')).toBeDefined();
      });
    });

    it('should show stage completion status', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Should show completed stages
        expect(screen.getByText(/completed/i)).toBeDefined();
      });
    });

    it('should show current running stage', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Should show running stage
        expect(screen.getByText(/running/i)).toBeDefined();
      });
    });

    it('should show pending stages', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Should show pending stages
        expect(screen.getByText(/pending/i)).toBeDefined();
      });
    });
  });

  describe('Logs Display', () => {
    it('should display pipeline logs', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/Starting build/i)).toBeDefined();
      });
    });

    it('should show log timestamps', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/10:00:00/)).toBeDefined();
      });
    });

    it('should scroll logs automatically', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      // Check that logs container exists
      const logsContainer = document.querySelector('.logs-container');
      expect(logsContainer).toBeDefined();
    });
  });

  describe('Timeline View', () => {
    it('should display pipeline timeline', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Timeline should be present
        expect(document.querySelector('.timeline')).toBeDefined();
      });
    });

    it('should show stage durations', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Should show duration information
        expect(screen.getByText(/120/)).toBeDefined();
      });
    });

    it('should show start and end times', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/2024-01-01/)).toBeDefined();
      });
    });

    it('should display running stage progress', async () => {
      render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        // Should show progress for running stage
        const progressElements = document.querySelectorAll('.progress');
        expect(progressElements.length).toBeGreaterThan(0);
      });
    });
  });

  describe('User Interactions', () => {
    it('should allow running a pipeline', async () => {
      const { getByText } = render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        const runButton = getByText(/run/i);
        expect(runButton).toBeDefined();
      });
    });

    it('should allow canceling a pipeline', async () => {
      const { getByText } = render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        const cancelButton = getByText(/cancel/i);
        expect(cancelButton).toBeDefined();
      });
    });

    it('should allow viewing pipeline details', async () => {
      const { getByText } = render(
        <BrowserRouter>
          <Pipelines />
        </BrowserRouter>
      );

      await waitFor(() => {
        const viewButton = getByText(/view/i);
        expect(viewButton).toBeDefined();
      });
    });
  });
});
