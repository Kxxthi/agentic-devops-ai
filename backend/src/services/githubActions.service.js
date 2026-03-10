const axios = require("axios");

const {
  GITHUB_TOKEN,
  GITHUB_OWNER,
  GITHUB_REPO
} = process.env;

/**
 * Check if GitHub credentials are configured
 */
function checkCredentials() {
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
    const missing = [];
    if (!GITHUB_TOKEN) missing.push("GITHUB_TOKEN");
    if (!GITHUB_OWNER) missing.push("GITHUB_OWNER");
    if (!GITHUB_REPO) missing.push("GITHUB_REPO");
    throw new Error(`GitHub credentials not configured. Missing: ${missing.join(", ")}`);
  }
  return true;
}

/**
 * Get headers for GitHub API requests
 */
function getHeaders() {
  return {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
}

/**
 * Trigger a workflow dispatch event
 * @param {Object} options - Trigger options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.workflow_id - Workflow file name or ID
 * @param {string} options.ref - Git reference (branch or tag)
 * @param {Object} options.inputs - Workflow inputs (optional)
 */
async function triggerWorkflow({ owner, repo, workflow_id, ref = 'main', inputs = {} }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow_id}/dispatches`;

  const response = await axios.post(
    url,
    {
      ref,
      inputs
    },
    { headers: getHeaders() }
  );

  return {
    success: true,
    workflow_id,
    ref,
    message: `Workflow '${workflow_id}' triggered successfully`
  };
}

/**
 * Get workflow run details
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.run_id - Run ID
 */
async function getWorkflowRun({ owner, repo, run_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run_id}`;

  const response = await axios.get(url, { headers: getHeaders() });

  return response.data;
}

/**
 * Get list of workflow runs
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {Object} options.params - Query parameters (status, branch, etc.)
 */
async function getWorkflowRuns({ owner, repo, params = {} }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs`;

  const response = await axios.get(url, {
    headers: getHeaders(),
    params: {
      per_page: params.per_page || 30,
      page: params.page || 1,
      status: params.status,
      branch: params.branch,
      event: params.event
    }
  });

  return response.data;
}

/**
 * Cancel a workflow run
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.run_id - Run ID
 */
async function cancelWorkflowRun({ owner, repo, run_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run_id}/cancel`;

  const response = await axios.post(url, {}, { headers: getHeaders() });

  return {
    success: true,
    run_id,
    message: `Workflow run ${run_id} cancellation requested`
  };
}

/**
 * Rerun a workflow
 * @param {string} runId - Run ID to rerun
 */
async function rerunWorkflow(runId) {
  checkCredentials();

  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runs/${runId}/rerun`;

  const response = await axios.post(
    url,
    {},
    { headers: getHeaders() }
  );

  return {
    success: true,
    run_id: runId,
    message: `Workflow rerun initiated for run ${runId}`
  };
}

/**
 * List all workflows in a repository
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 */
async function listWorkflows({ owner, repo }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/workflows`;

  const response = await axios.get(url, { headers: getHeaders() });

  return response.data;
}

/**
 * Get workflow jobs
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.run_id - Run ID
 */
async function getWorkflowJobs({ owner, repo, run_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run_id}/jobs`;

  const response = await axios.get(url, { headers: getHeaders() });

  return response.data;
}

/**
 * Get workflow run logs (download URL)
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.run_id - Run ID
 */
async function getWorkflowRunLogs({ owner, repo, run_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run_id}/logs`;

  const response = await axios.get(url, {
    headers: getHeaders(),
    followRedirect: true
  });

  // Returns the logs as a zip file URL or logs content
  return {
    logs_url: response.data,
    message: `Logs available at: ${url}`
  };
}

/**
 * Get workflow run attempts
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.run_id - Run ID
 */
async function getWorkflowRunAttempts({ owner, repo, run_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run_id}/attempts`;

  const response = await axios.get(url, { headers: getHeaders() });

  return response.data;
}

/**
 * Get repository artifacts
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 */
async function getArtifacts({ owner, repo }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/artifacts`;

  const response = await axios.get(url, { headers: getHeaders() });

  return response.data;
}

/**
 * Download artifact
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {string} options.artifact_id - Artifact ID
 */
async function downloadArtifact({ owner, repo, artifact_id }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/artifacts/${artifact_id}/zip`;

  const response = await axios.get(url, {
    headers: getHeaders(),
    responseType: 'arraybuffer'
  });

  return response.data;
}

/**
 * Get repository runs history (for analytics)
 * @param {Object} options - Options
 * @param {string} options.owner - Repository owner
 * @param {string} options.repo - Repository name
 * @param {number} options.days - Number of days to look back
 */
async function getRunsHistory({ owner, repo, days = 30 }) {
  checkCredentials();

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/runs`;

  const response = await axios.get(url, {
    headers: getHeaders(),
    params: {
      per_page: 100,
      created: `>=${new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}`
    }
  });

  // Aggregate statistics
  const runs = response.data.workflow_runs || [];
  const stats = {
    total: runs.length,
    success: runs.filter(r => r.conclusion === 'success').length,
    failure: runs.filter(r => r.conclusion === 'failure').length,
    cancelled: runs.filter(r => r.conclusion === 'cancelled').length,
    in_progress: runs.filter(r => r.status === 'in_progress').length,
    queued: runs.filter(r => r.status === 'queued').length,
    successRate: 0,
    averageDuration: 0
  };

  if (stats.total > 0) {
    stats.successRate = Math.round((stats.success / stats.total) * 100);
  }

  // Calculate average duration
  const completedRuns = runs.filter(r => r.conclusion && r.run_started_at);
  if (completedRuns.length > 0) {
    const totalDuration = completedRuns.reduce((sum, r) => {
      const start = new Date(r.run_started_at);
      const end = new Date(r.updated_at);
      return sum + (end - start);
    }, 0);
    stats.averageDuration = Math.round(totalDuration / completedRuns.length / 1000); // in seconds
  }

  return {
    runs,
    statistics: stats,
    period_days: days
  };
}

/**
 * Check if GitHub integration is available
 */
function isAvailable() {
  return !!(GITHUB_TOKEN && GITHUB_OWNER && GITHUB_REPO);
}

/**
 * Test GitHub connection
 */
async function testConnection() {
  try {
    checkCredentials();

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;
    const response = await axios.get(url, { headers: getHeaders() });

    return {
      connected: true,
      repository: response.data.full_name,
      visibility: response.data.visibility,
      default_branch: response.data.default_branch
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message
    };
  }
}

module.exports = {
  triggerWorkflow,
  getWorkflowRun,
  getWorkflowRuns,
  cancelWorkflowRun,
  rerunWorkflow,
  listWorkflows,
  getWorkflowJobs,
  getWorkflowRunLogs,
  getWorkflowRunAttempts,
  getArtifacts,
  downloadArtifact,
  getRunsHistory,
  isAvailable,
  testConnection
};

