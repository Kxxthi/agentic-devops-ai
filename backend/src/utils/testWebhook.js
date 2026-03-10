/**
 * Integration Tests for Webhook Endpoints
 * Tests: webhook.route.js endpoints
 */

require("dotenv").config();
const express = require("express");
const request = require("supertest");

// Import the routes
const webhookRoutes = require("../routes/webhook.route");
const analyzeRoutes = require("../routes/analyze.route");

// Create test app
const app = express();
app.use(express.json());
app.use("/api", webhookRoutes);
app.use("/api", analyzeRoutes);

async function testWebhookEndpoints() {
  console.log("===========================================");
  console.log("🧪 TESTING WEBHOOK ENDPOINTS");
  console.log("===========================================\n");

  let allTestsPassed = true;
  const testResults = [];

  try {
    // Test 1: GitHub Webhook - Workflow completed (failure)
    console.log("📍 Test 1: GitHub Webhook - Workflow Failure");
    console.log("   - Endpoint: POST /api/webhook/github");
    console.log("   - Event: workflow_run.completed with failure\n");
    
    const githubResponse = await request(app)
      .post("/api/webhook/github")
      .send({
        event: "workflow_run",
        data: {
          action: "completed",
          workflow_run: {
            id: "12345",
            name: "CI Pipeline",
            conclusion: "failure"
          }
        }
      });
    
    console.log(`   ✓ Response status: ${githubResponse.status}`);
    if (githubResponse.status === 200) {
      console.log("   ✓ GitHub webhook works!\n");
      testResults.push({ test: "GitHub Webhook - Failure", passed: true });
    } else {
      console.log("   ✗ GitHub webhook failed\n");
      testResults.push({ test: "GitHub Webhook - Failure", passed: false });
      allTestsPassed = false;
    }

    // Test 2: GitLab Webhook - Pipeline failed
    console.log("📍 Test 2: GitLab Webhook - Pipeline Failure");
    console.log("   - Endpoint: POST /api/webhook/gitlab");
    console.log("   - Event: pipeline.failed\n");
    
    const gitlabResponse = await request(app)
      .post("/api/webhook/gitlab")
      .send({
        event: "pipeline",
        data: {
          object_attributes: {
            id: "67890",
            status: "failed"
          }
        }
      });
    
    console.log(`   ✓ Response status: ${gitlabResponse.status}`);
    if (gitlabResponse.status === 200) {
      console.log("   ✓ GitLab webhook works!\n");
      testResults.push({ test: "GitLab Webhook - Failure", passed: true });
    } else {
      console.log("   ✗ GitLab webhook failed\n");
      testResults.push({ test: "GitLab Webhook - Failure", passed: false });
      allTestsPassed = false;
    }

    // Test 3: Generic Webhook
    console.log("📍 Test 3: Generic Webhook");
    console.log("   - Endpoint: POST /api/webhook/generic\n");
    
    const genericResponse = await request(app)
      .post("/api/webhook/generic")
      .send({
        event: "custom_event",
        data: {
          message: "Test webhook"
        }
      });
    
    console.log(`   ✓ Response status: ${genericResponse.status}`);
    if (genericResponse.status === 200 || genericResponse.status === 401) {
      console.log("   ✓ Generic webhook endpoint works!\n");
      testResults.push({ test: "Generic Webhook", passed: true });
    } else {
      console.log("   ✗ Generic webhook failed\n");
      testResults.push({ test: "Generic Webhook", passed: false });
      allTestsPassed = false;
    }

    // Test 4: Webhook Events History
    console.log("📍 Test 4: Webhook Events History");
    console.log("   - Endpoint: GET /api/webhook/events\n");
    
    const eventsResponse = await request(app)
      .get("/api/webhook/events");
    
    console.log(`   ✓ Response status: ${eventsResponse.status}`);
    if (eventsResponse.status === 200 || eventsResponse.status === 401) {
      console.log("   ✓ Events endpoint works!\n");
      testResults.push({ test: "Webhook Events", passed: true });
    } else {
      console.log("   ✗ Events endpoint failed\n");
      testResults.push({ test: "Webhook Events", passed: false });
      allTestsPassed = false;
    }

  } catch (error) {
    console.log("✗ Webhook tests failed with error:");
    console.log(`  - Error: ${error.message}\n`);
    allTestsPassed = false;
    testResults.push({ test: "All Tests", passed: false });
  }

  // Print summary
  console.log("===========================================");
  console.log("📊 WEBHOOK TEST SUMMARY");
  console.log("===========================================");
  
  testResults.forEach(result => {
    const status = result.passed ? "✅" : "❌";
    console.log(`${status} ${result.test}`);
  });
  
  const passed = testResults.filter(r => r.passed).length;
  const total = testResults.length;
  
  console.log(`\nTotal: ${passed}/${total} passed`);
  
  if (allTestsPassed) {
    console.log("\n🎉 All webhook tests passed!\n");
  } else {
    console.log("\n⚠️  Some webhook tests failed.\n");
  }
  
  return allTestsPassed;
}

console.log("Note: This test requires supertest to be installed");
console.log("Run: npm install --save-dev supertest\n");

testWebhookEndpoints()
  .then(passed => {
    process.exit(passed ? 0 : 1);
  })
  .catch(error => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
