const { getHistory } = require("../services/history.service");

async function getAnalysisHistory(req, res) {
  const history = await getHistory();
  res.json(history);
}

async function getAnalytics(req, res) {
  const history = await getHistory(100);
  
  // Calculate analytics from history
  const totalRuns = history.length;
  const failures = history.filter(h => 
    h.analysis?.error_type || 
    h.decision?.action_level === 'critical' ||
    h.decision?.action_level === 'high'
  ).length;
  const successRate = totalRuns > 0 ? Math.round(((totalRuns - failures) / totalRuns) * 100) : 0;

  res.json({
    total_runs: totalRuns,
    success_rate: successRate,
    failure_count: failures,
  });
}

module.exports = {
  getAnalysisHistory,
  getAnalytics,
};
