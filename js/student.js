// SIBAU CampusFix - Student Dashboard and My Issues

const student = requireLogin("student");


// Load student's own issues

if (student) {

    loadIssues().then(function (allIssues) {

        const myIssues = sortNewest(
            getUserIssues(allIssues, student.username)
        );

        showActiveCount(myIssues);

        if (document.getElementById("recent-issues")) {

            showDashboard(myIssues);

        }

        if (document.getElementById("my-issues-table")) {

            onFiltersChange(function () {

                showMyIssues(myIssues);

            });

            const q = new URLSearchParams(
                window.location.search
            ).get("q");

            if (q) {

                document.getElementById("search-input").value = q;

            }

            showMyIssues(myIssues);
        }

    }).catch(showStorageError);
}


// Check student editing permission

function canEditStudentIssue(issue) {

    return student &&
           issue &&
           issue.reportedBy === student.username &&
           issue.status === "Reported" &&
           !issue.history.some(function (step) {

               return step.status !== "Reported";

           });
}


// Student Dashboard

function showDashboard(issues) {

    const counts = countIssues(issues);

    document.getElementById("today-date").textContent =
        new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("welcome-name").textContent =
        student.name.split(" ")[0];


    // Welcome message

    let message =
        "You have " + counts.progress +
        " issue(s) in progress and " +
        counts.pending + " waiting for review.";

    if (issues.length === 0) {

        message =
            "You have not reported any issue yet. " +
            "Seen a problem on campus? Report it now.";

    }

    document.getElementById("welcome-text").textContent =
        message;


    // Summary cards

    document.getElementById("count-total").textContent =
        counts.total;

    document.getElementById("count-pending").textContent =
        counts.pending;

    document.getElementById("count-progress").textContent =
        counts.progress;

    document.getElementById("count-resolved").textContent =
        counts.resolved;


    // Display recent issues

    const tbody = document.getElementById("recent-issues");

    tbody.innerHTML = "";

    if (issues.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    No issues yet.
                </td>
            </tr>`;

    }

    issues.slice(0, 5).forEach(function (issue) {

        tbody.innerHTML += `

            <tr>

                <td class="issue-id">
                    ${escapeHTML(issue.id)}
                </td>

                <td>
                    <a href="issue-details.html?id=${encodeURIComponent(issue.id)}">
                        ${escapeHTML(issue.title)}
                    </a>
                </td>

                <td>
                    ${escapeHTML(issue.location)}
                </td>

                <td>
                    <span class="${statusClass(issue.status)}">
                        ${escapeHTML(issue.status)}
                    </span>
                </td>

                <td>
                    ${formatDate(issue.createdAt)}
                </td>

            </tr>`;
    });

    showLatestUpdates(issues);
}


// Display latest activity updates

function showLatestUpdates(issues) {

    const list = document.getElementById("latest-updates");

    let updates = [];

    issues.forEach(function (issue) {

        issue.history.forEach(function (step) {

            updates.push({

                id: issue.id,
                status: step.status,
                note: step.note,
                date: step.date

            });

        });

    });


    // Sort newest updates first

    updates.sort(function (a, b) {

        return new Date(b.date) - new Date(a.date);

    });


    // Icons for each status

    const icons = {

        "Reported": [
            "icon-blue",
            "fa-flag"
        ],

        "Under Review": [
            "icon-orange",
            "fa-magnifying-glass"
        ],

        "Assigned": [
            "icon-purple",
            "fa-user-gear"
        ],

        "In Progress": [
            "icon-sky",
            "fa-screwdriver-wrench"
        ],

        "Resolved": [
            "icon-green",
            "fa-check"
        ]

    };

    list.innerHTML = "";

    if (updates.length === 0) {

        list.innerHTML =
            '<li class="empty">No updates yet.</li>';

    }


    // Display latest three updates

    updates.slice(0, 3).forEach(function (update) {

        const icon = icons[update.status];

        list.innerHTML += `

            <li>

                <div class="card-icon ${icon[0]}">

                    <i class="fa-solid ${icon[1]}"></i>

                </div>

                <div>

                    <p>
                        <b>${escapeHTML(update.id)}</b>
                        ${escapeHTML(update.status)}:
                        ${escapeHTML(update.note)}
                    </p>

                    <small>
                        ${formatDateTime(update.date)}
                    </small>

                </div>

            </li>`;
    });
}


// My Issues page

function showMyIssues(allMine) {

    const tbody = document.getElementById("my-issues-table");

    tbody.innerHTML = "";


    // Apply search, filter and sorting

    const issues = filterIssues(
        allMine,
        readFilters()
    );


    // Display number of matching issues

    document.getElementById("issue-total").textContent =
        "Showing " + issues.length + " of " +
        allMine.length + " issue(s)";


    // No matching results

    if (allMine.length > 0 && issues.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td colspan="8" class="empty">
                    No issues match your search.
                </td>

            </tr>`;

        return;
    }


    // No submitted issues

    if (issues.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td colspan="8" class="empty">

                    You have not reported any issue yet.

                    <a href="report-issue.html">
                        Report one now
                    </a>

                </td>

            </tr>`;

        return;
    }


    // Display student's issues

    issues.forEach(function (issue) {

        const issueId = encodeURIComponent(issue.id);


        // Show Edit button only for eligible issues

        const editButton = canEditStudentIssue(issue)

            ? `<a href="report-issue.html?edit=${issueId}"
                    class="small-btn"
                    style="margin-left: 5px;">

                    <i class="fa-solid fa-pen"></i>
                    Edit

               </a>`

            : "";


        const priority = ["Low", "Medium", "High"]
            .includes(issue.priority)
            ? issue.priority
            : "Medium";


        tbody.innerHTML += `

            <tr>

                <td class="issue-id">
                    ${escapeHTML(issue.id)}
                </td>

                <td>
                    ${escapeHTML(issue.title)}
                </td>

                <td>
                    ${escapeHTML(issue.category)}
                </td>

                <td>
                    ${escapeHTML(issue.location)}
                </td>

                <td>

                    <span class="${priorityClass(priority)}">
                        ${escapeHTML(issue.priority)}
                    </span>

                </td>

                <td>

                    <span class="${statusClass(issue.status)}">
                        ${escapeHTML(issue.status)}
                    </span>

                </td>

                <td>
                    ${formatDate(issue.createdAt)}
                </td>

                <td>

                    <a href="issue-details.html?id=${issueId}"
                        class="small-btn">

                        View

                    </a>

                    ${editButton}

                </td>

            </tr>`;
    });
}