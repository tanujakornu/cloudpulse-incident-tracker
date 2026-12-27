/**
 * CloudPulse Backend API Smoke Test
 * Uses Node.js built-in fetch and node:assert/strict (Node 18+).
 *
 * Prerequisites:
 *   1. MongoDB is running.
 *   2. CloudPulse server is running (default: http://127.0.0.1:5000).
 *
 * Run:
 *   npm run test:api
 */

import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:5000';
const API_URL = `${BASE_URL}/api/incidents`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

async function runTests() {
  console.log(`Running CloudPulse API tests against ${BASE_URL}...\n`);
  let createdId = null;

  try {
    // 1. Health check
    console.log('1. Checking GET /api/health');
    const health = await request(`${BASE_URL}/api/health`);
    assert.equal(health.status, 200, `Expected 200 from health check, got ${health.status}`);
    assert.equal(health.body.status, 'ok');
    assert.equal(health.body.database, 'connected');
    console.log('   PASS: Server and MongoDB are healthy.');

    // 2. Create incident (POST)
    console.log('2. Creating incident via POST /api/incidents');
    const sampleIncident = {
      title: 'Payment gateway timeout spike',
      service: 'payments-service',
      severity: 'Critical',
      description: 'P95 latency crossed 4.8s after checkout config rollout in us-east-1.',
    };
    const created = await request(API_URL, {
      method: 'POST',
      body: JSON.stringify(sampleIncident),
    });
    assert.equal(created.status, 201, `Expected 201, got ${created.status}`);
    assert.equal(created.body.success, true);
    assert.equal(created.body.data.title, sampleIncident.title);
    assert.equal(created.body.data.status, 'Open');
    assert.ok(created.body.data._id, 'Created incident should include _id');
    createdId = created.body.data._id;
    console.log(`   PASS: Created incident ${createdId}.`);

    // 3. Read incidents with filters (GET)
    console.log('3. Reading filtered list via GET /api/incidents?status=Open&severity=Critical');
    const list = await request(`${API_URL}?status=Open&severity=Critical`);
    assert.equal(list.status, 200);
    assert.equal(list.body.success, true);
    assert.ok(
      list.body.data.some((item) => item._id === createdId),
      'Newly created incident should appear in filtered GET results'
    );
    console.log(`   PASS: Found incident in filtered list (count: ${list.body.count}).`);

    // 4. Update incident status (PATCH)
    console.log(`4. Updating status via PATCH /api/incidents/${createdId}`);
    const updated = await request(`${API_URL}/${createdId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Investigating' }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.status, 'Investigating');
    console.log('   PASS: Updated status to Investigating.');

    // 5. Validate invalid ObjectId handling
    console.log('5. Verifying invalid ObjectId returns 400');
    const invalid = await request(`${API_URL}/not-a-valid-id`);
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.success, false);
    console.log('   PASS: Invalid ObjectId cleanly rejected with 400.');

    // 6. Delete incident (DELETE)
    console.log(`6. Deleting incident via DELETE /api/incidents/${createdId}`);
    const deleted = await request(`${API_URL}/${createdId}`, { method: 'DELETE' });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.success, true);
    const verifyGone = await request(`${API_URL}/${createdId}`);
    assert.equal(verifyGone.status, 404);
    createdId = null;
    console.log('   PASS: Deleted incident and confirmed 404 on subsequent lookup.');

    // TODO (CodeZero Task 4): Expand tests to cover validation failures (short title,
    // missing description, invalid enum values, malformed JSON, empty PATCH payload,
    // and invalid query filter values).

    console.log('\nAll CloudPulse API smoke tests passed.');
  } finally {
    // Best-effort cleanup if a mid-test assertion failed
    if (createdId) {
      await fetch(`${API_URL}/${createdId}`, { method: 'DELETE' }).catch(() => {});
    }
  }
}

runTests().catch((err) => {
  console.error('\nTEST FAILED:', err.message);
  process.exit(1);
});
