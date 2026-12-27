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
    console.log('1. Checking GET /api/health');
    const health = await request(`${BASE_URL}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');
    assert.equal(health.body.database, 'connected');
    console.log('   PASS: Server and MongoDB are healthy.');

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
    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    createdId = created.body.data._id;
    console.log(`   PASS: Created incident ${createdId}.`);

    console.log('3. Reading filtered list via GET /api/incidents?status=Open&severity=Critical');
    const list = await request(`${API_URL}?status=Open&severity=Critical`);
    assert.equal(list.status, 200);
    assert.ok(list.body.data.some((item) => item._id === createdId));
    console.log(`   PASS: Found incident in filtered list (count: ${list.body.count}).`);

    console.log(`4. Updating status via PATCH /api/incidents/${createdId}`);
    const updated = await request(`${API_URL}/${createdId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Investigating' }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.status, 'Investigating');
    console.log('   PASS: Updated status to Investigating.');

    console.log('5. Verifying negative-path validation & error handling (400/404)');
    const shortTitle = await request(API_URL, {
      method: 'POST',
      body: JSON.stringify({ title: 'ab', service: 'api', description: 'Valid description text' }),
    });
    assert.equal(shortTitle.status, 400);

    const missingDesc = await request(API_URL, {
      method: 'POST',
      body: JSON.stringify({ title: 'Valid title', service: 'api' }),
    });
    assert.equal(missingDesc.status, 400);

    const badEnum = await request(API_URL, {
      method: 'POST',
      body: JSON.stringify({ title: 'Valid title', service: 'api', severity: 'Extreme', description: 'Desc' }),
    });
    assert.equal(badEnum.status, 400);

    const badFilter = await request(`${API_URL}?status=Unknown`);
    assert.equal(badFilter.status, 400);

    const emptyPatch = await request(`${API_URL}/${createdId}`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    });
    assert.equal(emptyPatch.status, 400);

    const malformedJson = await request(API_URL, {
      method: 'POST',
      body: '{"title": "Broken JSON',
    });
    assert.equal(malformedJson.status, 400);

    const notFound = await request(`${API_URL}/507f1f77bcf86cd799439011`);
    assert.equal(notFound.status, 404);
    console.log('   PASS: All 7 negative-path validation & 404 cases verified.');

    console.log(`6. Deleting incident via DELETE /api/incidents/${createdId}`);
    const deleted = await request(`${API_URL}/${createdId}`, { method: 'DELETE' });
    assert.equal(deleted.status, 200);
    const verifyGone = await request(`${API_URL}/${createdId}`);
    assert.equal(verifyGone.status, 404);
    createdId = null;
    console.log('   PASS: Deleted incident and confirmed 404 on subsequent lookup.');

    console.log('\nAll CloudPulse API tests passed.');
  } finally {
    if (createdId) {
      await fetch(`${API_URL}/${createdId}`, { method: 'DELETE' }).catch(() => {});
    }
  }
}

runTests().catch((err) => {
  console.error('\nTEST FAILED:', err.message);
  process.exit(1);
});
