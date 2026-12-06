const test = require('node:test');
const assert = require('node:assert/strict');
const { openTab, readProjectFile } = require('./app.cjs');

const key = 'campusfix_issues';
const sample = JSON.parse(readProjectFile('data/issues.json'));

test('first visit loads the shipped JSON and a later visit restores the saved edit', async () => {
    const saved = new Map();
    const requests = [];
    const tab = openTab({ saved, fetch: async url => {
        requests.push(url);
        return { ok: true, json: async () => structuredClone(sample) };
    } });
    const issues = await tab.loadIssues();
    assert.deepEqual(requests, ['data/issues.json']);
    assert.deepEqual(issues, sample);
    issues[0].title = 'Updated after inspection';
    tab.saveIssues(issues);
    const reopened = await openTab({ saved }).loadIssues();
    assert.deepEqual(JSON.parse(JSON.stringify(reopened)), issues);
});

test('an offline first visit persists the bundled backup dataset', async () => {
    const saved = new Map();
    const tab = openTab({ saved, fetch: async () => { throw new Error('offline'); } });
    const issues = await tab.loadIssues();
    assert.ok(issues.length > 0);
    assert.ok(tab.validIssues(issues));
    assert.equal(saved.get(key), JSON.stringify(issues));
});

for (const [label, raw] of [
    ['malformed JSON', '{broken'],
    ['duplicate issue IDs', JSON.stringify([sample[0], sample[0]])]
]) {
    test('opening saved data preserves ' + label + ' for recovery', async () => {
        const saved = new Map([[key, raw]]);
        await assert.rejects(openTab({ saved }).loadIssues(), /damaged/i);
        assert.equal(saved.get(key), raw);
    });
}

test('a stale tab cannot overwrite a newer edit from another tab', async () => {
    const saved = new Map([[key, JSON.stringify(sample)]]);
    const first = openTab({ saved });
    const second = openTab({ saved });
    const firstCopy = await first.loadIssues();
    const secondCopy = await second.loadIssues();
    firstCopy[0].room = 'Lab 4';
    first.saveIssues(firstCopy);
    secondCopy[0].room = 'Lab 2';
    assert.throws(() => second.saveIssues(secondCopy), /another tab/i);
    assert.equal(JSON.parse(saved.get(key))[0].room, 'Lab 4');
});

test('issue IDs advance beyond existing records and survive deletion and reload', () => {
    const saved = new Map();
    assert.equal(openTab({ saved }).makeNewId([{ id: 'CF-2040' }]), 'CF-2041');
    assert.equal(openTab({ saved }).makeNewId([]), 'CF-2042');
});