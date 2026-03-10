/**
 * Webhook Routes
 * Handles incoming webhooks from GitHub, Jenkins, and other CI/CD systems
 */

const express = require('express');
const crypto = require('crypto');
const config = require('../config');
const ciPipelineMonitor = require('../services/ciPipelineMonitor.service');
const notificationService = require('../services/notification.service');

const router = express.Router();

/**
 * Verify GitHub webhook signature
 */
function verifyGitHubSignature(payload, signature) {
  if (!config.integrations?.github?.webhookSecret) {
    console.warn('⚠️  GitHub webhook secret not configured');
    return true; // Skip verification if no secret
  }
  
  const hmac = crypto.createHmac('sha256', config.integrations.github.webhookSecret);
  const digest = 'sha256=' + hmac.update(JSON.stringify(payload)).digest('hex');
  
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

/**
 * Process GitHub workflow_run event
 */
async function processWorkflowRunEvent(event, payload) {
  const { action, workflow_run, repository } = payload;
  
  console.log(`📥 GitHub Workflow Run Event: ${action}`);
  
  const pipelineData = {
    pipelineId: `github-${workflow_run.id}`,
    pipelineName: workflow_run.name || workflow_run.workflow_id,
    provider: 'github',
    runNumber: workflow_run.run_number,
    branch: workflow_run.head_branch,
    commit: workflow_run.head_sha?.substring(0, 7),
    status: mapGitHubStatus(workflow_run.status, workflow_run.conclusion),
    startedAt: new Date(workflow_run.run_started_at),
    finishedAt: workflow_run.updated_at ? new Date(workflow_run.updated_at) : null,
    duration: workflow_run.run_started_at && workflow_run.updated_at 
      ? new Date(workflow_run.updated_at) - new Date(workflow_run.run_started_at)
      : null,
    triggeredBy: workflow_run.actor?.login,
    triggerType: workflow_run.event,
    metadata: {
      repository: repository?.full_name,
      workflowId: workflow_run.workflow_id,
      url: workflow_run.html_url,
      conclusion: workflow_run.conclusion
    }
  };

  // Record in monitor
  if (action === 'completed' || workflow_run.status === 'completed') {
    await ciPipelineMonitor.recordRunComplete(workflow_run.id.toString(), pipelineData);
  } else if (action === 'started' || workflow_run.status === 'in_progress') {
    await ciPipelineMonitor.recordRunStart(pipelineData);
  }

  // Send notification on failure
  if (workflow_run.conclusion === 'failure') {
    await sendPipelineFailureNotification(pipelineData);
  }

  return { processed: true, action, runId: workflow_run.id };
}

/**
 * Process GitHub workflow_job event
 */
async function processWorkflowJobEvent(event, payload) {
  const { action, workflow_job, repository } = payload;
  
  console.log(`📥 GitHub Workflow Job Event: ${action}`);
  
  return {
    processed: true,
    action,
    jobId: workflow_job.id,
    jobName: workflow_job.name,
    status: workflow_job.status,
    conclusion: workflow_job.conclusion,
    repository: repository?.full_name
  };
}

/**
 * Process GitHub push event
 */
async function processPushEvent(event, payload) {
  const { ref, commits, repository, pusher } = payload;
  
  console.log(`📥 GitHub Push Event: ${ref}`);
  
  const branch = ref.replace('refs/heads/', '');
  
  return {
    processed: true,
    event: 'push',
    branch,
    repository: repository?.full_name,
    commitsCount: commits?.length || 0,
    pusher: pusher?.name,
    latestCommit: commits?.[0]?.id?.substring(0, 7)
  };
}

/**
 * Process GitHub check_run event
 */
async function processCheckRunEvent(event, payload) {
  const { action, check_run, repository } = payload;
  
  console.log(`📥 GitHub Check Run Event: ${action}`);
  
  return {
    processed: true,
    action,
    checkRunId: check_run.id,
    name: check_run.name,
    status: check_run.status,
    conclusion: check_run.conclusion,
    repository: repository?.full_name
  };
}

/**
 * Map GitHub status to standard status
 */
function mapGitHubStatus(status, conclusion) {
  if (status === 'queued') return 'pending';
  if (status === 'in_progress') return 'running';
  if (status === 'completed') {
    switch (conclusion) {
      case 'success': return 'success';
      case 'failure': return 'failed';
      case 'cancelled': return 'cancelled';
      case 'skipped': return 'skipped';
      default: return 'failed';
    }
  }
  return 'pending';
}

/**
 * Send pipeline failure notification
 */
async function sendPipelineFailureNotification(pipelineData) {
  try {
    const message = `Pipeline failed: ${pipelineData.pipelineName} on branch ${pipelineData.branch}`;
    
    // Send dashboard notification
    await notificationService.sendDashboardNotification('system', {
      type: 'pipeline_failure',
      title: 'Pipeline Failed',
      message,
      pipelineId: pipelineData.pipelineId,
      metadata: pipelineData.metadata
    });

    console.log(`📧 Notification sent for pipeline failure: ${pipelineData.pipelineId}`);
  } catch (error) {
    console.error('Failed to send notification:', error.message);
  }
}

/**
 * POST /api/webhooks/github
 * Handle GitHub webhook events
 */
router.post('/github', async (req, res) => {
  try {
    const signature = req.headers['x-hub-signature-256'];
    const event = req.headers['x-github-event'];
    
    // Verify webhook signature
    if (signature && !verifyGitHubSignature(req.body, signature)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Skip ping events
    if (event === 'ping') {
      return res.json({ success: true, message: 'Ping received' });
    }

    // Process based on event type
    let result;
    
    switch (event) {
      case 'workflow_run':
        result = await processWorkflowRunEvent(event, req.body);
        break;
        
      case 'workflow_job':
        result = await processWorkflowJobEvent(event, req.body);
        break;
        
      case 'push':
        result = await processPushEvent(event, req.body);
        break;
        
      case 'check_run':
        result = await processCheckRunEvent(event, req.body);
        break;
        
      default:
        console.log(`📥 Unhandled GitHub event: ${event}`);
        result = { processed: false, event, message: 'Event type not handled' };
    }

    res.json({ success: true, ...result });
  } catch (error) {
    console.error('GitHub webhook error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/webhooks/jenkins
 * Handle Jenkins webhook events
 */
router.post('/jenkins', async (req, res) => {
  try {
    const { build, name, url, build_status } = req.body;
    
    console.log(`📥 Jenkins Webhook: ${name} - ${build_status || build?.phase}`);

    const pipelineData = {
      pipelineId: `jenkins-${build?.number || Date.now()}`,
      pipelineName: name || 'Unknown Job',
      provider: 'jenkins',
      runNumber: build?.number,
      branch: build?.scm?.branch || 'main',
      commit: build?.scm?.commit || null,
      status: mapJenkinsStatus(build?.phase, build_status || build?.status),
      startedAt: build?.timestamp ? new Date(build.timestamp) : new Date(),
      finishedAt: build?.duration ? new Date(build.timestamp + build.duration) : null,
      duration: build?.duration,
      triggeredBy: build?.userId || build?.userName,
      triggerType: 'webhook',
      metadata: {
        jobUrl: url,
        buildUrl: build?.url,
        scm: build?.scm
      }
    };

    // Record in monitor
    if (build?.phase === 'COMPLETED' || build_status) {
      await ciPipelineMonitor.recordRunComplete(build?.number?.toString(), pipelineData);
    } else {
      await ciPipelineMonitor.recordRunStart(pipelineData);
    }

    // Send notification on failure
    if (build_status === 'FAILURE' || build?.status === 'FAILURE') {
      await sendPipelineFailureNotification(pipelineData);
    }

    res.json({ success: true, processed: true, job: name });
  } catch (error) {
    console.error('Jenkins webhook error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Map Jenkins status to standard status
 */
function mapJenkinsStatus(phase, status) {
  if (!phase && !status) return 'pending';
  
  if (phase === 'STARTED' || status === 'STARTED') return 'running';
  if (phase === 'COMPLETED') {
    if (status === 'SUCCESS') return 'success';
    if (status === 'FAILURE') return 'failed';
    if (status === 'ABORTED') return 'cancelled';
    return 'failed';
  }
  if (status === 'SUCCESS') return 'success';
  if (status === 'FAILURE') return 'failed';
  if (status === 'ABORTED') return 'cancelled';
  
  return 'pending';
}

/**
 * POST /api/webhooks/gitlab
 * Handle GitLab webhook events
 */
router.post('/gitlab', async (req, res) => {
  try {
    const event = req.headers['x-gitlab-event'];
    const { object_kind, object_attributes, project, user } = req.body;
    
    console.log(`📥 GitLab Webhook: ${event}`);

    if (object_kind === 'pipeline') {
      const pipelineData = {
        pipelineId: `gitlab-${object_attributes.id}`,
        pipelineName: object_attributes.ref,
        provider: 'gitlab',
        runNumber: object_attributes.id,
        branch: object_attributes.ref,
        commit: object_attributes.sha?.substring(0, 7),
        status: mapGitLabStatus(object_attributes.status),
        startedAt: new Date(object_attributes.created_at),
        finishedAt: object_attributes.finished_at ? new Date(object_attributes.finished_at) : null,
        duration: object_attributes.duration ? object_attributes.duration * 1000 : null,
        triggeredBy: user?.username,
        triggerType: object_attributes.source,
        metadata: {
          projectId: project?.id,
          projectPath: project?.path_with_namespace,
          url: object_attributes.url
        }
      };

      if (object_attributes.status === 'success' || object_attributes.status === 'failed') {
        await ciPipelineMonitor.recordRunComplete(object_attributes.id.toString(), pipelineData);
      } else {
        await ciPipelineMonitor.recordRunStart(pipelineData);
      }

      if (object_attributes.status === 'failed') {
        await sendPipelineFailureNotification(pipelineData);
      }
    }

    res.json({ success: true, processed: true });
  } catch (error) {
    console.error('GitLab webhook error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Map GitLab status to standard status
 */
function mapGitLabStatus(status) {
  switch (status) {
    case 'pending': return 'pending';
    case 'running': return 'running';
    case 'success': return 'success';
    case 'failed': return 'failed';
    case 'canceled': return 'cancelled';
    case 'skipped': return 'skipped';
    default: return 'pending';
  }
}

/**
 * POST /api/webhooks/azure
 * Handle Azure DevOps webhook events
 */
router.post('/azure', async (req, res) => {
  try {
    const { resource, eventType } = req.body;
    
    console.log(`📥 Azure DevOps Webhook: ${eventType}`);

    if (eventType === 'ms.vss-pipelines.run-state-changed') {
      const pipelineData = {
        pipelineId: `azure-${resource.definition?.id}-${resource.run?.id}`,
        pipelineName: resource.definition?.name,
        provider: 'azure',
        runNumber: resource.run?.id,
        branch: resource.sourceBranch?.replace('refs/heads/', ''),
        commit: resource.sourceVersion?.substring(0, 7),
        status: mapAzureStatus(resource.run?.state, resource.run?.result),
        startedAt: resource.run?.startTime ? new Date(resource.run.startTime) : new Date(),
        finishedAt: resource.run?.finishTime ? new Date(resource.run.finishTime) : null,
        duration: resource.run?.duration ? parseInt(resource.run.duration) * 1000 : null,
        triggeredBy: resource.requester?.displayName,
        triggerType: resource.triggerReason,
        metadata: {
          project: resource.project?.name,
          runUrl: resource.run?.url
        }
      };

      if (resource.run?.state === 'completed') {
        await ciPipelineMonitor.recordRunComplete(resource.run?.id?.toString(), pipelineData);
      } else {
        await ciPipelineMonitor.recordRunStart(pipelineData);
      }

      if (resource.run?.result === 'failed') {
        await sendPipelineFailureNotification(pipelineData);
      }
    }

    res.json({ success: true, processed: true });
  } catch (error) {
    console.error('Azure webhook error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Map Azure DevOps status to standard status
 */
function mapAzureStatus(state, result) {
  if (state === 'inProgress') return 'running';
  if (state === 'completed') {
    if (result === 'succeeded') return 'success';
    if (result === 'failed') return 'failed';
    if (result === 'canceled') return 'cancelled';
    return 'failed';
  }
  return 'pending';
}

/**
 * GET /api/webhooks/status
 * Get webhook handler status
 */
router.get('/status', async (req, res) => {
  res.json({
    success: true,
    endpoints: {
      github: '/api/webhooks/github',
      jenkins: '/api/webhooks/jenkins',
      gitlab: '/api/webhooks/gitlab',
      azure: '/api/webhooks/azure'
    },
    supportedEvents: {
      github: ['workflow_run', 'workflow_job', 'push', 'check_run', 'ping'],
      jenkins: ['build'],
      gitlab: ['pipeline'],
      azure: ['ms.vss-pipelines.run-state-changed']
    }
  });
});

module.exports = router;

