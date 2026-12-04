// SIBAU CampusFix - Admin Dashboard

const admin = requireLogin("admin");

if (admin) {
    loadIssues().then(function (issues) {
        showAdminDashboard(sortNewest(issues));
    }).catch(showStorageError);
}


function showAdminDashboard(issues) {
    const counts = countIssues(issues);

    document.getElementById("today-date").textContent =
        new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });


    // Issues reported in the last 24 hours

    const oneDayAgo = new Date().getTime() - 24 * 60 * 60 * 1000;

    const newToday = issues.filter(function (issue) {
        return new Date(issue.createdAt).getTime() > oneDayAgo;
    }).length;


    // High priority issues waiting for review

    const highWaiting = issues.filter(function (issue) {
        return issue.priority === "High" &&
            (issue.status === "Reported" ||
             issue.status === "Under Review");
    }).length;

    document.getElementById("welcome-text").textContent =
        newToday + " new report(s) in the last 24 hours. " +
        highWaiting + " high priority issue(s) are waiting for review.";


    // Dashboard summary cards

    document.getElementById("count-total").textContent =
        counts.total;

    document.getElementById("count-pending").textContent =
        counts.pending;

    document.getElementById("count-progress").textContent =
        counts.progress;

    document.getElementById("count-resolved").textContent =
        counts.resolved;

    document.getElementById("pending-count").textContent =
        counts.pending;


    // Display the latest 6 reports

    const tbody = document.getElementById("recent-reports");

    tbody.innerHTML = "";

    issues.slice(0, 6).forEach(function (issue) {

        tbody.innerHTML += `
            <tr class="clickable"
                onclick="window.location.href='all-issues.html?id=${issue.id}'">

                <td class="issue-id">
                    ${issue.id}
                </td>

                <td>
                    ${escapeHTML(issue.title)}
                    <br>
                    <small class="muted">
                        ${escapeHTML(issue.location)}
                    </small>
                </td>

                <td>
                    ${escapeHTML(issue.reporterName)}
                </td>

                <td>
                    <span class="${priorityClass(issue.priority)}">
                        ${issue.priority}
                    </span>
                </td>

                <td>
                    <span class="${statusClass(issue.status)}">
                        ${issue.status}
                    </span>
                </td>

            </tr>`;
    });

    showStatusBars(issues);
}


// Display issue status distribution

function showStatusBars(issues) {

    const colors = [
        "#64748b",
        "#d97706",
        "#7c3aed",
        "#2563eb",
        "#16a34a"
    ];

    const box = document.getElementById("status-bars");

    box.innerHTML = "";

    STATUS_STEPS.forEach(function (status, index) {

        const count = issues.filter(function (issue) {
            return issue.status === status;
        }).length;

        const percent = issues.length > 0
            ? Math.round((count / issues.length) * 100)
            : 0;

        box.innerHTML += `
            <div class="bar-row">

                <div>
                    <span>${status}</span>
                    <b>${count}</b>
                </div>

                <div class="bar">
                    <span style="
                        width: ${percent}%;
                        background-color: ${colors[index]};
                    "></span>
                </div>

            </div>`;
    });
}