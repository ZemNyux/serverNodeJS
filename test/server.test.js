const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../server');

let server;
let baseUrl;

before(async () => {
    server = app.listen(0);
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
});

test('homepage serves the API dashboard', async () => {
    const response = await fetch(baseUrl);

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /API Rack/);
});

test('endpoint index documents the available API routes', async () => {
    const response = await fetch(`${baseUrl}/api/endpoints`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(body.endpoints.includes('GET /api/sum?a=&b='));
});
