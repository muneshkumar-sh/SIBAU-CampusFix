const { test, expect } = require('@playwright/test');
const { openPage, savedIssues } = require('./session.cjs');
const sample = require('../../data/issues.json');

test.beforeEach(async ({ page }) => {
    const issue = sample.find(record => record.status === 'Reported');
    await openPage(page, 'admin', 'admin', [issue], '/all-issues.html?id=' + issue.id);
});

async function update(page, status, team = '', note = '') {
    await page.locator('#new-status').selectOption(status);
    await page.locator('#new-team').selectOption({ label: team || '-- Not assigned --' });
    await page.locator('#new-note').fill(note);
    await page.locator('#update-form button[type=submit]').click();
}

test('team assignment before review is rejected without changing the report', async ({ page }) => {
    const original = await savedIssues(page);
    await update(page, 'Under Review', 'IT Services');
    await expect(page.locator('#new-team-error')).toContainText('before assigning a team');
    expect(await savedIssues(page)).toEqual(original);
});

test('assigning a reviewed issue requires a team and preserves history on rejection', async ({ page }) => {
    await update(page, 'Under Review');
    await expect(page.locator('#save-message')).toContainText('Saved!');
    const reviewed = await savedIssues(page);
    await update(page, 'Assigned');
    await expect(page.locator('#new-team-error')).toContainText('team is required');
    expect(await savedIssues(page)).toEqual(reviewed);
});

test('review, assignment, work and resolution persist with an attributed history', async ({ page }) => {
    const [original] = await savedIssues(page);
    const statuses = ['Under Review', 'Assigned', 'In Progress', 'Resolved'];
    for (const status of statuses) {
        const team = status === 'Under Review' ? '' : 'IT Services';
        await update(page, status, team, 'Recorded ' + status);
        await expect(page.locator('#save-message')).toContainText('is now ' + status);
    }
    await page.reload();
    await expect(page.locator('#new-status')).toHaveValue('Resolved');
    await expect(page.locator('#new-team')).toBeDisabled();
    const [resolved] = await savedIssues(page);
    expect(resolved.assignedTo).toBe('IT Services');
    expect(resolved.history.slice(0, original.history.length)).toEqual(original.history);
    const changes = resolved.history.slice(original.history.length);
    expect(changes.map(step => step.status)).toEqual(statuses);
    for (const step of changes) {
        expect(step.updatedBy).toBe('Facilities Office');
        expect(step.note).toContain('Recorded ' + step.status);
    }
});
