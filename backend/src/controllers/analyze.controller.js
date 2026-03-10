const { analyzeLogs } = require("../agents/logAnalysis.agent");
const { makeDecision } = require("../agents/decision.agent");
const { performAction } = require("../agents/action.agent");
const { addRecord } = require("../services/history.service");
const { sendSlackAlert } = require("../services/notification.service");

async function analyzePipeline(req, res) {
  try {
    const { logs, source = "manual" } = req.body;

    if (!logs) {
      return res.status(400).json({ error: "Logs are required" });
    }

    const allowedSources = ["manual", "ci"];
    if (!allowedSources.includes(source)) {
      return res.status(400).json({ error: "Invalid source type" });
    }

    const analysis = await analyzeLogs(logs);
    const decision = makeDecision(analysis);
    const action = await performAction(decision, analysis);

    // 🔔 Slack alert for non-info actions
    if (decision.action_level !== "INFO_ONLY") {
      await sendSlackAlert({
        text: `🚨 CI Analysis Alert
• Source: ${source}
• Action Level: ${decision.action_level}
• Reason: ${decision.reason}`
      });
    }

    // 🧾 Save to MongoDB
    await addRecord({
      source,
      analysis,
      decision,
      action
    });

    return res.json({
      analysis,
      decision,
      action
    });
  } catch (error) {
    return res.status(500).json({ error: "Analysis failed" });
  }
}

module.exports = { analyzePipeline };
