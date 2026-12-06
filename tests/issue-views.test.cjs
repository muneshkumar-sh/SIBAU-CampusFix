const test = require('node:test');
const assert = require('node:assert/strict');
const { openTab } = require('./app.cjs');

test('search and priority filter apply together, with newest matches first', () => {
    const tab = openTab();
    const issues = [
        { id: 'A', room: 'Lab 1', priority: 'High', createdAt: '2026-01-01' },
        { id: 'B', room: 'Lab 2', priority: 'Low', createdAt: '2026-01-02' },
        { id: 'C', room: 'Hall', priority: 'High', createdAt: '2026-01-03' },
        { id: 'D', room: 'Lab 4', priority: 'High', createdAt: '2026-01-04' }
    ];
    const matches = tab.filterIssues(issues, { search: '  LAB ', priority: 'High' });
    assert.deepEqual(matches.map(issue => issue.id), ['D', 'A']);
    assert.deepEqual(issues.map(issue => issue.id), ['A', 'B', 'C', 'D']);
});

test('dashboard groups all five statuses and rounds the resolution percentage', () => {
    const tab = openTab();
    const issues = ['Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Assigned']
        .map(status => ({ status }));
    assert.deepEqual({ ...tab.countIssues(issues) }, { total: 6, pending: 2, progress: 3, resolved: 1 });
    assert.equal(tab.resolutionRate(issues), 17);
    assert.equal(tab.resolutionRate([]), 0);
});

test('resolution time uses the latest resolution after reopening and ignores later notes', () => {
    const tab = openTab();
    const issue = {
        status: 'Resolved', createdAt: '2026-01-01',
        history: [
            { status: 'Resolved', date: '2026-01-02' },
            { status: 'In Progress', date: '2026-01-03' },
            { status: 'Resolved', date: '2026-01-05' },
            { status: 'Resolved', date: '2026-01-06' }
        ]
    };
    assert.equal(tab.averageResolveDays([issue]), '4.0');
    assert.equal(tab.averageResolveDays([{ ...issue, status: 'In Progress' }]), null);
});