// SIBAU CampusFix - Issue Details and Activity History

const viewer = requireLogin("student");

let currentIssue = null;
let isWithdrawing = false;


// Load selected issue

if (viewer) {

    const params = new URLSearchParams(window.location.search);

    const issueId = params.get("id");

    loadIssues().then(function (issues) {

        const issue = findIssue(issues, issueId);

        showActiveCount(
            getUserIssues(issues, viewer.username)
        );


        // Check issue ownership

        if (!issue || issue.reportedBy !== viewer.username) {

            document.getElementById("issue-content").innerHTML = `

                <div class="panel">

                    <div class="panel-body empty">

                        <i class="fa-solid fa-circle-exclamation"></i>

                        <p>
                            Issue not found, or it was reported
                            by another student.
                        </p>

                        <a href="my-issues.html" class="btn btn-blue">
                            Back to My Issues
                        </a>

                    </div>

                </div>`;

            return;
        }

        currentIssue = issue;

        showIssue(issue);

    }).catch(showStorageError);
}


// Check student editing and withdrawal permission

function canManageIssue(issue) {

    return viewer &&
           issue &&
           issue.reportedBy === viewer.username &&
           issue.status === "Reported" &&
           !issue.history.some(function (step) {

               return step.status !== "Reported";

           });
}


// Display complete issue details

function showIssue(issue) {

    document.title =
        issue.id + " - SIBAU CampusFix";


    // Issue header

    document.getElementById("issue-meta").textContent =
        issue.id + " · Reported on " +
        formatDate(issue.createdAt);

    document.getElementById("issue-title").textContent =
        issue.title;


    // Status badge

    const statusBadge =
        document.getElementById("issue-status");

    statusBadge.textContent = issue.status;

    statusBadge.className = statusClass(issue.status);


    // Priority badge

    const priorityBadge =
        document.getElementById("issue-priority");

    const priority = ["Low", "Medium", "High"]
        .includes(issue.priority)
        ? issue.priority
        : "Medium";

    priorityBadge.textContent =
        issue.priority + " Priority";

    priorityBadge.className =
        priorityClass(priority);


    // Issue information

    document.getElementById("issue-description").textContent =
        issue.description;

    document.getElementById("info-category").textContent =
        issue.category;

    document.getElementById("info-location").textContent =
        issue.location + ", " + issue.room;

    document.getElementById("info-noticed").textContent =
        formatDateTime(issue.dateNoticed);

    document.getElementById("info-reporter").textContent =
        issue.reporterName;

    document.getElementById("info-assigned").textContent =
        issue.assignedTo || "Not assigned yet";


    // Latest activity

    const lastStep =
        issue.history[issue.history.length - 1];

    document.getElementById("info-updated").textContent =
        formatDateTime(lastStep.date);

    document.getElementById("info-note").textContent =
        lastStep.note;


    // Display attached image

    const photoBox =
        document.getElementById("photo-box");

    photoBox.innerHTML = "";

    if (issue.image) {

        const img = document.createElement("img");

        img.src = issue.image;

        img.alt = "Photo of the issue";

        photoBox.appendChild(img);

    } else {

        photoBox.innerHTML = `

            <i class="fa-regular fa-image"></i>

            <p>No photo attached</p>
        `;
    }


    // Display status tracker

    showTracker(issue);


    // Display complete activity history

    showActivityHistory(issue);


    // Display Edit and Withdraw buttons

    showIssueActions(issue);
}


// Display improved five-step status tracker

function showTracker(issue) {

    const tracker =
        document.getElementById("tracker");

    const currentStep =
        STATUS_STEPS.indexOf(issue.status);

    document.getElementById("step-text").textContent =
        issue.status === "Resolved"
            ? "Issue Resolved"
            : "Step " + (currentStep + 1) +
              " of " + STATUS_STEPS.length;

    tracker.innerHTML = "";


    STATUS_STEPS.forEach(function (stepName, index) {

        // Find first recorded occurrence of the status

        const historyItem = issue.history.find(function (step) {

            return step.status === stepName;

        });

        let stepClass = "track-step";

        let circle = index + 1;

        let dateText = "Pending";


        // Current status

        if (index === currentStep) {

            if (issue.status === "Resolved") {

                stepClass += " done";

                circle =
                    '<i class="fa-solid fa-check"></i>';

                dateText = historyItem
                    ? formatDate(historyItem.date) + " (Completed)"
                    : "Completed";

            } else {

                stepClass += " current";

                circle =
                    '<i class="fa-solid fa-location-dot"></i>';

                dateText = historyItem
                    ? formatDate(historyItem.date) + " (Current)"
                    : "Current status";

            }
        }


        // Previous completed stages

        else if (index < currentStep && historyItem) {

            stepClass += " done";

            circle =
                '<i class="fa-solid fa-check"></i>';

            dateText = formatDate(historyItem.date);

        }


        // Previous stages skipped in older reports

        else if (index < currentStep) {

            circle =
                '<i class="fa-solid fa-minus"></i>';

            dateText = "Skipped";

        }


        // Previously reached stages in older reports

        else if (historyItem) {

            dateText =
                "Previously reached: " +
                formatDate(historyItem.date);

        }


        // Display tracking stage

        tracker.innerHTML += `

            <div class="${stepClass}">

                <div class="track-circle">
                    ${circle}
                </div>

                <div>

                    ${stepName}

                    <small>${dateText}</small>

                </div>

            </div>`;
    });
}


// Display complete activity history

function showActivityHistory(issue) {

    const existingHistory =
        document.getElementById("activity-history");

    if (existingHistory) {

        existingHistory.remove();

    }


    // Icons and colors for status history

    const activityIcons = {

        "Reported": {
            icon: "fa-flag",
            color: "#64748b"
        },

        "Under Review": {
            icon: "fa-magnifying-glass",
            color: "#d97706"
        },

        "Assigned": {
            icon: "fa-user-gear",
            color: "#7c3aed"
        },

        "In Progress": {
            icon: "fa-screwdriver-wrench",
            color: "#2563eb"
        },

        "Resolved": {
            icon: "fa-check",
            color: "#16a34a"
        }

    };


    // Sort history from newest to oldest

    const history = issue.history.slice().reverse();

    history.sort(function (a, b) {

        return new Date(b.date) - new Date(a.date);

    });


    // Create activity history panel

    const panel = document.createElement("div");

    panel.id = "activity-history";

    panel.className = "panel";

    panel.style.marginTop = "20px";


    let historyHTML = `

        <div class="panel-header">

            <h3>Activity History</h3>

            <small class="muted">
                ${history.length} update(s)
            </small>

        </div>

        <div class="panel-body">

            <p class="muted" style="margin-bottom: 20px;">

                Complete history of your issue,
                including status changes and notes.

            </p>

            <div class="activity-list">
    `;


    // Display every activity record

    history.forEach(function (step, index) {

        const style = activityIcons[step.status] || {
            icon: "fa-circle-info",
            color: "#64748b"
        };


        // Identify who performed the update

        let updatedBy = step.updatedBy;

        if (!updatedBy) {

            if (
                step.note === "Issue submitted" ||
                step.note === "Issue details updated by student"
            ) {

                updatedBy = issue.reporterName;

            } else {

                updatedBy = "Not recorded";

            }
        }


        // Display latest update label

        const latestLabel = index === 0

            ? `<small style="color: #2563eb;
                            font-weight: 600;">
                    Latest Update
               </small>`

            : "";


        historyHTML += `

            <div class="activity-item"
                style="
                    display: flex;
                    align-items: flex-start;
                    gap: 15px;
                    padding: 15px 0;
                    border-bottom: 1px solid #e5e7eb;
                ">

                <div style="
                    width: 40px;
                    height: 40px;
                    min-width: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: ${style.color}18;
                    color: ${style.color};
                ">

                    <i class="fa-solid ${style.icon}"></i>

                </div>

                <div style="flex: 1;">

                    <div style="
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 10px;
                        flex-wrap: wrap;
                    ">

                        <span class="${statusClass(step.status)}">

                            ${escapeHTML(step.status)}

                        </span>

                        ${latestLabel}

                    </div>

                    <p style="
                        margin: 10px 0;
                        overflow-wrap: anywhere;
                    ">

                        ${escapeHTML(step.note)}

                    </p>

                    <small class="muted">

                        <i class="fa-regular fa-clock"></i>

                        ${formatDateTime(step.date)}

                        &nbsp; | &nbsp;

                        <i class="fa-regular fa-user"></i>

                        ${escapeHTML(updatedBy)}

                    </small>

                </div>

            </div>`;
    });


    // Close history panel

    historyHTML += `

            </div>

        </div>
    `;

    panel.innerHTML = historyHTML;


    // Add activity history to issue details page

    document.getElementById("issue-content")
        .appendChild(panel);
}


// Display student issue actions

function showIssueActions(issue) {

    const existingActions =
        document.getElementById("issue-actions");

    if (existingActions) {

        existingActions.remove();

    }

    const actions = document.createElement("div");

    actions.id = "issue-actions";

    actions.className = "panel";

    actions.style.marginTop = "20px";


    // Display actions for eligible issues

    if (canManageIssue(issue)) {

        actions.innerHTML = `

            <div class="panel-header">

                <h3>Manage Your Issue</h3>

            </div>

            <div class="panel-body">

                <p class="muted">

                    You can edit or withdraw this issue
                    before the administrator starts reviewing it.

                </p>

                <div class="form-buttons"
                    style="margin-top: 15px;">

                    <button type="button"
                        id="withdraw-btn"
                        class="btn btn-light"
                        style="color: #c62828;">

                        <i class="fa-solid fa-trash"></i>

                        Withdraw Issue

                    </button>

                    <a id="edit-issue-btn"
                        class="btn btn-blue">

                        <i class="fa-solid fa-pen-to-square"></i>

                        Edit Issue

                    </a>

                </div>

            </div>`;

    } else {

        actions.innerHTML = `

            <div class="panel-header">

                <h3>Manage Your Issue</h3>

            </div>

            <div class="panel-body">

                <p class="muted">

                    <i class="fa-solid fa-lock"></i>

                    This issue has entered the review process.
                    Editing and withdrawal are no longer available.

                </p>

            </div>`;
    }


    // Add action panel

    document.getElementById("issue-content")
        .appendChild(actions);


    // Connect action buttons

    if (canManageIssue(issue)) {

        document.getElementById("edit-issue-btn").href =
            "report-issue.html?edit=" +
            encodeURIComponent(issue.id);

        document.getElementById("withdraw-btn")
            .addEventListener("click", function () {

                withdrawIssue(issue.id);

            });
    }
}


// Withdraw student issue

async function withdrawIssue(id) {

    if (isWithdrawing) return;


    // Verify current logged-in user

    const user = getLoggedInUser();

    if (
        !user ||
        user.role !== "student" ||
        user.username !== viewer.username
    ) {

        alert("Please login again.");

        window.location.href = "login.html";

        return;
    }


    // Ask for confirmation

    const confirmed = confirm(

        "Are you sure you want to withdraw issue " + id + "?\n\n" +

        "This will permanently delete the issue and its attached photo.\n\n" +

        "This action cannot be undone."

    );

    if (!confirmed) return;


    const withdrawBtn =
        document.getElementById("withdraw-btn");

    const editBtn =
        document.getElementById("edit-issue-btn");

    isWithdrawing = true;

    withdrawBtn.disabled = true;

    withdrawBtn.textContent = "Withdrawing...";

    editBtn.removeAttribute("href");

    let deleted = false;


    try {

        // Load latest stored issues

        const issues = await loadIssues();

        const issue = findIssue(issues, id);


        // Recheck ownership and status

        if (!canManageIssue(issue)) {

            throw new Error(

                "This issue can no longer be withdrawn. " +

                "It may have already been reviewed or removed."

            );
        }


        // Prevent deleting outdated issue information

        if (
            JSON.stringify(issue) !==
            JSON.stringify(currentIssue)
        ) {

            throw new Error(

                "This issue has changed. " +

                "Refresh the page before withdrawing it."

            );
        }


        // Remove selected issue

        const updatedIssues = issues.filter(function (item) {

            return item.id !== id;

        });


        // Save remaining issues

        saveIssues(updatedIssues);

        deleted = true;


        // Display confirmation

        alert(

            "Issue " + id +

            " has been withdrawn successfully."

        );


        // Return to My Issues

        window.location.href = "my-issues.html";

    } catch (error) {

        showStorageError(error);

    } finally {

        if (!deleted) {

            isWithdrawing = false;

            withdrawBtn.disabled = false;

            withdrawBtn.innerHTML =
                '<i class="fa-solid fa-trash"></i> Withdraw Issue';

            editBtn.href =
                "report-issue.html?edit=" +
                encodeURIComponent(id);

        }
    }
}