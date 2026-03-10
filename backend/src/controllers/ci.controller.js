const { rerunWorkflow } = require("../services/ci.service");
const pipelineService = require("../services/pipeline.service");

async function getCIStatus(req, res) {
  try {
    const { runId } = req.params;
    const run = await pipelineService.getRun(runId);
    
    if (!run) {
      return res.status(404).json({ error: "Run not found" });
    }
    
    res.json(run);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function triggerRerun(req, res) {
  try {
    const { runId } = req.body;
    const result = await rerunWorkflow(runId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getPipelines(req, res) {
  try {
    const { status, limit } = req.query;
    const runs = await pipelineService.getAllRuns({ status, limit: parseInt(limit) || 50 });
    res.json(runs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getCIStatus,
  triggerRerun,
  getPipelines,
};
