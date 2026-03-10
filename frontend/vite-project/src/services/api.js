const API_BASE = "/api";

// Helper function for fetch headers
const getHeaders = () => ({
  "Content-Type": "application/json",
  "x-user-role": "admin"
});

// Analyze logs (send role header)
export async function analyzeLogs(logs, source = "manual") {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ logs, source })
  });

  return res.json();
}

// Fetch analysis history
export async function fetchHistory() {
  const res = await fetch(`${API_BASE}/history`, {
    headers: getHeaders()
  });

  return res.json();
}

// Fetch analytics
export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`, {
    headers: getHeaders()
  });

  return res.json();
}

// Pipeline endpoints
export async function fetchPipelines() {
  try {
    const res = await fetch(`${API_BASE}/pipelines`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching pipelines:", error);
    return [];
  }
}

export async function fetchPipelineById(id) {
  try {
    const res = await fetch(`${API_BASE}/pipelines/${id}`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching pipeline:", error);
    return null;
  }
}

export async function triggerPipeline(pipelineId, params = {}) {
  try {
    const res = await fetch(`${API_BASE}/pipelines/${pipelineId}/trigger`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(params)
    });
    return res.json();
  } catch (error) {
    console.error("Error triggering pipeline:", error);
    return { error: error.message };
  }
}

// CI Status endpoints (GitHub Actions, Azure DevOps, Jenkins)
export async function fetchCIStatus() {
  try {
    const res = await fetch(`${API_BASE}/ci-status`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching CI status:", error);
    return { github: [], azure: [], jenkins: [] };
  }
}

export async function fetchGitHubActions() {
  try {
    const res = await fetch(`${API_BASE}/ci/github/actions`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub Actions:", error);
    return [];
  }
}

export async function fetchAzureDevOps() {
  try {
    const res = await fetch(`${API_BASE}/ci/azure/devops`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching Azure DevOps:", error);
    return [];
  }
}

export async function fetchJenkinsJobs() {
  try {
    const res = await fetch(`${API_BASE}/ci/jenkins/jobs`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching Jenkins jobs:", error);
    return [];
  }
}

// Monitoring endpoints
export async function fetchResources() {
  try {
    const res = await fetch(`${API_BASE}/monitoring/resources`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching resources:", error);
    return [];
  }
}

export async function fetchMetrics() {
  try {
    const res = await fetch(`${API_BASE}/metrics`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching metrics:", error);
    return {};
  }
}

// Chat/Assistant endpoints
export async function sendChatMessage(message, model = "gpt-4") {
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ message, model })
    });
    return res.json();
  } catch (error) {
    console.error("Error sending chat message:", error);
    return { error: error.message };
  }
}

export async function fetchChatSessions() {
  try {
    const res = await fetch(`${API_BASE}/chat/sessions`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching chat sessions:", error);
    return [];
  }
}

export async function fetchChatHistory(sessionId) {
  try {
    const res = await fetch(`${API_BASE}/chat/${sessionId}/history`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching chat history:", error);
    return [];
  }
}

// Automation endpoints
export async function fetchAutomations() {
  try {
    const res = await fetch(`${API_BASE}/automations`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching automations:", error);
    return [];
  }
}

export async function createAutomation(automation) {
  try {
    const res = await fetch(`${API_BASE}/automations`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(automation)
    });
    return res.json();
  } catch (error) {
    console.error("Error creating automation:", error);
    return { error: error.message };
  }
}

export async function deleteAutomation(id) {
  try {
    const res = await fetch(`${API_BASE}/automations/${id}`, {
      method: "DELETE",
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error deleting automation:", error);
    return { error: error.message };
  }
}

// Integration Health endpoints
export async function fetchIntegrationHealth() {
  try {
    const res = await fetch(`${API_BASE}/health/integrations`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching integration health:", error);
    return { integrations: [], summary: {} };
  }
}

export async function testIntegration(name) {
  try {
    const res = await fetch(`${API_BASE}/health/integrations/${name}/test`, {
      method: "POST",
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error testing integration:", error);
    return { error: error.message };
  }
}

// Pipeline runs from monitor (webhook data)
export async function fetchPipelineRuns(limit = 10) {
  try {
    const res = await fetch(`${API_BASE}/ci-status/runs?limit=${limit}`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching pipeline runs:", error);
    return { runs: [] };
  }
}

// GitHub Actions runs
export async function fetchGitHubRuns(options = {}) {
  try {
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.branch) params.append('branch', options.branch);
    if (options.limit) params.append('limit', options.limit);
    
    const res = await fetch(`${API_BASE}/ci/github/runs?${params}`, {
      headers: getHeaders()
    });
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub runs:", error);
    return { runs: [] };
  }
}
