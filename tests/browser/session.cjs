async function openPage(page, username, role, issues, url) {
    await page.goto('/data/issues.json');
    await page.evaluate(({ username, role, issues }) => {
        sessionStorage.setItem('campusfix_user', JSON.stringify({ username, role }));
        localStorage.setItem('campusfix_issues', JSON.stringify(issues));
    }, { username, role, issues });
    await page.goto(url);
}

function savedIssues(page) {
    return page.evaluate(() => JSON.parse(localStorage.getItem('campusfix_issues')));
}

module.exports = { openPage, savedIssues };
