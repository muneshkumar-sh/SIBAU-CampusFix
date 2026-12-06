const { test, expect } = require('@playwright/test');
const { openPage, savedIssues } = require('./session.cjs');

test.beforeEach(async ({ page }) => {
    await openPage(page, 'yougesh', 'student', [], '/report-issue.html');
});

test('empty report shows each required-field error and saves nothing', async ({ page }) => {
    await page.locator('#report-form button[type=submit]').click();
    for (const field of ['title', 'room', 'location', 'date', 'description']) {
        await expect(page.locator('#' + field + '-error')).toBeVisible();
    }
    expect(await savedIssues(page)).toEqual([]);
});

test('submitted report opens its own details and survives a reload', async ({ page }) => {
    const title = 'Projector will not start';
    await page.locator('#title').fill(title);
    await page.locator('#location').selectOption({ label: 'Academic Block I' });
    await page.locator('#room').fill('Room 15');
    await page.locator('#date').fill('2020-01-01T10:00');
    await page.locator('#description').fill('The projector stays off when switched on.');
    await page.locator('#report-form button[type=submit]').click();
    await expect(page.locator('#success-id')).toHaveText(/^CF-\d+$/);
    const [issue] = await savedIssues(page);
    expect(issue).toMatchObject({ title, reportedBy: 'yougesh', status: 'Reported',
        history: [{ status: 'Reported', note: 'Issue submitted' }] });
    await expect(page).toHaveURL('/issue-details.html?id=' + issue.id);
    await page.reload();
    await expect(page.locator('#issue-title')).toHaveText(title);
});
