/**
 * Unit Tests for Services with In-Memory MongoDB
 * Uses mongodb-memory-server to avoid needing a real MongoDB instance
 */

require("dotenv").config();
const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");

// Import services
const { addRecord, getHistory } = require("../services/history.service");
const pipelineService = require("../services/pipeline.service");
const { rerunWorkflow } = require("../services/ci.service");
const { sendSlackAlert } = require("../services/notification.service");

// Sample data for testing
const sampleAnalysis = {
  error_type: "TestFailure",
  confidence: 92,
  root_cause: "Test assertion failed",
  suggested_action: "Fix the failing test"
};

const sampleDecision = {
  action_level: "SUGGEST_ONLY",
  severity: "HIGH",
  reason: "Test failure requires review",
  auto_action_allowed: false
};

const sampleAction = {
  status: "SUGGESTED",
  message: "Review and fix the failing test"
};

let mongoServer;

async function setupMongoDB() {
  console.log("   🔄 Starting in-memory MongoDB...");
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  console.log("   ✅ In-memory MongoDB started");
}

async function teardownMongoDB() {
  if (mongoServer) {
    await mongoose.disconnect();
    await mongoServer.stop();
    console.log("   🛑 In-memory MongoDB stopped");
  }
}

async function testHistoryService() {
  console.log("\n📍 Testing History Service");
  console.log("-----------------------------------");
  
  try {
    // Test addRecord - use valid source ("manual" or "ci")
    const record = await addRecord({
      source: "manual",
      analysis: sampleAnalysis,
      decision: sampleDecision,
      action: sampleAction
    });
    
    console.log("✓ addRecord works:");
    console.log(`  - Record ID: ${record._id}`);
    console.log(`  - Source: ${record.source}`);
    
    // Test getHistory
    const history = await getHistory(5);
    console.log("✓ getHistory works:");
    console.log(`  - Total records: ${history.length}`);
    
    return true;
  } catch (error) {
    console.log("✗ History service test failed:");
    console.log(`  - Error: ${error.message}`);
    return false;
  }
}

async function testPipelineService() {
  console.log("\n📍 Testing Pipeline Service");
  console.log("-----------------------------------");
  
  try {
    // Test createRun
    const run = await pipelineService.createRun({
      name: "test-pipeline",
      status: "pending",
      trigger: "manual"
    });
    
    console.log("✓ createRun works:");
    console.log(`  - Run ID: ${run.id}`);
    console.log(`  - Status: ${run.status}`);
    
    // Test getRun
    const fetchedRun = await pipelineService.getRun(run.id);
    console.log("✓ getRun works:");
    console.log(`  - Fetched: ${fetchedRun ? 'Yes' : 'No'}`);
    
    // Test updateRunStatus
    const updatedRun = await pipelineService.updateRunStatus(run.id, "running");
    console.log("✓ updateRunStatus works:");
    console.log(`  - New status: ${updatedRun.status}`);
    
    // Test getStats
    const stats = await pipelineService.getStats();
    console.log("✓ getStats works:");
    console.log(`  - Total: ${stats.total}`);
    console.log(`  - Running: ${stats.running}`);
    
    // Clean up
    pipelineService.clear();
    
    return true;
  } catch (error) {
    console.log("✗ Pipeline service test failed:");
    console.log(`  - Error: ${error.message}`);
    return false;
  }
}

async function testNotificationService() {
  console.log("\n📍 Testing Notification Service");
  console.log("-----------------------------------");
  
  try {
    // Test sendSlackAlert (will fail if no webhook URL, but that's expected)
    await sendSlackAlert({
      text: "Test notification from CI system"
    });
    
    console.log("✓ sendSlackAlert works:");
    console.log("  - Notification sent (check Slack if configured)");
    
    return true;
  } catch (error) {
    console.log("✗ Notification service test failed:");
    console.log(`  - Error: ${error.message}`);
    return false;
  }
}

async function testCIService() {
  console.log("\n📍 Testing CI Service");
  console.log("-----------------------------------");
  
  try {
    // Test rerunWorkflow (will fail if no GitHub token, but that's expected)
    await rerunWorkflow("test-run-id");
    
    console.log("✓ rerunWorkflow works:");
    console.log("  - Re-run initiated (check GitHub if configured)");
    
    return true;
  } catch (error) {
    console.log("✗ CI service test failed:");
    console.log(`  - Error: ${error.message}`);
    return false;
  }
}

async function runAllTests() {
  console.log("===========================================");
  console.log("🧪 TESTING ALL SERVICES (with In-Memory MongoDB)");
  console.log("===========================================");
  
  // Setup in-memory MongoDB
  await setupMongoDB();
  
  const results = {
    history: false,
    pipeline: false,
    notification: false,
    ci: false
  };
  
  results.history = await testHistoryService();
  results.pipeline = await testPipelineService();
  results.notification = await testNotificationService();
  results.ci = await testCIService();
  
  // Teardown in-memory MongoDB
  await teardownMongoDB();
  
  console.log("\n===========================================");
  console.log("📊 SERVICE TEST SUMMARY");
  console.log("===========================================");
  
  Object.keys(results).forEach(service => {
    const status = results[service] ? "✅" : "❌";
    console.log(`${status} ${service}`);
  });
  
  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;
  
  console.log(`\nTotal: ${passed}/${total} passed`);
  
  return passed === total;
}

runAllTests()
  .then(passed => {
    process.exit(passed ? 0 : 1);
  })
  .catch(async error => {
    console.error("Fatal error:", error);
    await teardownMongoDB();
    process.exit(1);
  });
