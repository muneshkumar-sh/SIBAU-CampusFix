// SIBAU CampusFix - Admin Issue Management

const manager = requireLogin("admin");

const TEAMS = [
    "Electrical & HVAC Team",
    "IT Services",
    "Plumbing Team",
    "Carpentry",
    "Housekeeping",
    "Maintenance Team"
];

const ALLOWED_TRANSITIONS = {
    "Reported": ["Reported", "Under Review"],
    "Under Review": ["Under Review", "Assigned"],
    "Assigned": ["Assigned", "In Progress"],
    "In Progress": ["In Progress", "Resolved"],
    "Resolved": ["Resolved"]
};

let allIssues = [];
let selectedId = null;
let isDeleting = false;


// Load all issues

if (manager) {
    loadIssues().then(function (issues) {
        allIssues = issues;

        const params = new URLSearchParams(window.location.search);

        if (params.get("status")) {
            document.getElementById("status-filter").value =
                params.get("status");
        }

        if (params.get("q")) {
            document.getElementById("search-input").value =
                params.get("q");
        }

        onFiltersChange(showList);

        showList();

        if (params.get("id")) {
            selectIssue(params.get("id"));
        }

    }).catch(showStorageError);
}


// Display all issues

function showList() {
    const filters = readFilters();
    const list = filterIssues(allIssues, filters);
    const tbody = document.getElementById("all-issues-table");

    showStatusTabs();
    updatePendingCount();

    document.getElementById("result-count").textContent =
        "Showing " + list.length + " of " +
        allIssues.length + " issues";

    tbody.innerHTML = "";

    if (list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    No issues match your search.
                </td>
            </tr>`;

        return;
    }

    list.forEach(function (issue) {

        const selected = issue.id === selectedId
            ? "selected-row"
            : "";

        tbody.innerHTML += `
            <tr class="clickable ${selected}"
                data-id="${issue.id}">

                <td class="issue-id">
                    ${issue.id}
                    <br>
                    <small>${formatDate(issue.createdAt)}</small>
                </td>

                <td class="issue-cell">
                    <b>${escapeHTML(issue.title)}</b>
                    <br>
                    <small class="muted">
                        ${escapeHTML(issue.location)}
                        &middot; by
                        ${escapeHTML(issue.reporterName)}
                    </small>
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

                <td>
                    ${issue.assignedTo
                ? escapeHTML(issue.assignedTo)
                : '<span class="muted">-</span>'}
                </td>

            </tr>`;
    });

    tbody.querySelectorAll("tr[data-id]").forEach(function (row) {

        row.addEventListener("click", function () {
            selectIssue(row.dataset.id);
        });

    });
}


// Display status filter tabs

function showStatusTabs() {
    const tabs = document.getElementById("status-tabs");

    const current =
        document.getElementById("status-filter").value;

    let html = `
        <button class="${current === "" ? "active" : ""}"
            data-status="">
            All <b>${allIssues.length}</b>
        </button>`;

    STATUS_STEPS.forEach(function (status) {

        const count = allIssues.filter(function (issue) {
            return issue.status === status;
        }).length;

        html += `
            <button
                class="${current === status ? "active" : ""}"
                data-status="${status}">

                ${status} <b>${count}</b>

            </button>`;
    });

    tabs.innerHTML = html;

    tabs.querySelectorAll("button").forEach(function (button) {

        button.addEventListener("click", function () {

            document.getElementById("status-filter").value =
                button.dataset.status;

            showList();
        });

    });
}


// Update pending issue count

function updatePendingCount() {

    const pending = allIssues.filter(function (issue) {
        return issue.status === "Reported" ||
            issue.status === "Under Review";
    }).length;

    document.getElementById("pending-count").textContent =
        pending;
}


// Display selected issue in the management panel

function selectIssue(id) {

    if (isDeleting) return;

    const issue = findIssue(allIssues, id);

    if (!issue) return;

    selectedId = id;

    showList();


    // Maintenance team options

    let teamOptions =
        '<option value="">-- Not assigned --</option>';

    TEAMS.forEach(function (team) {

        const selected = issue.assignedTo === team
            ? "selected"
            : "";

        teamOptions += `
            <option ${selected}>${team}</option>`;
    });


    // Allowed status options

    let statusOptions = "";

    const allowedStatuses =
        ALLOWED_TRANSITIONS[issue.status] || [issue.status];

    allowedStatuses.forEach(function (status) {

        const selected = issue.status === status
            ? "selected"
            : "";

        statusOptions += `
            <option value="${status}" ${selected}>
                ${status}
            </option>`;
    });


    // Latest issue activity

    const lastNote =
        issue.history[issue.history.length - 1];

    const photo = issue.image
        ? `<img src="${issue.image}"
                alt="Photo of the issue"
                class="panel-photo">`
        : "";

    const panel = document.getElementById("manage-panel");

    panel.innerHTML = `

        <div class="panel-header">

            <div>
                <span class="issue-id">
                    ${issue.id}
                </span>

                <h3>${escapeHTML(issue.title)}</h3>
            </div>

            <span class="${priorityClass(issue.priority)}">
                ${issue.priority}
            </span>

        </div>

        <div class="panel-body">

            <p class="panel-description">
                ${escapeHTML(issue.description)}
            </p>

            ${photo}

            <div class="info-list small-info">

                <span>Status</span>
                <b>
                    <span class="${statusClass(issue.status)}">
                        ${issue.status}
                    </span>
                </b>

                <span>Reporter</span>
                <b>${escapeHTML(issue.reporterName)}</b>

                <span>Location</span>
                <b>
                    ${escapeHTML(issue.location)},
                    ${escapeHTML(issue.room)}
                </b>

                <span>Category</span>
                <b>${escapeHTML(issue.category)}</b>

                <span>Noticed</span>
                <b>${formatDateTime(issue.dateNoticed)}</b>

                <span>Last update</span>
                <b>${formatDateTime(lastNote.date)}</b>

            </div>

            <form id="update-form">

                <div class="form-group">

                    <label for="new-status">
                        Update Status
                    </label>

                    <select id="new-status">
                        ${statusOptions}
                    </select>

                </div>

                <div class="form-group">

                    <label for="new-team">
                        Assign to Team
                    </label>

                    <select id="new-team">
                        ${teamOptions}
                    </select>

                    <p class="error-text"
                        id="new-team-error">
                    </p>

                </div>

                <div class="form-group">

                    <label for="new-note">
                        Note for the student
                    </label>

                    <textarea id="new-note"
                        rows="3"
                        maxlength="200"
                        placeholder="e.g. Technician will visit tomorrow morning"></textarea>

                </div>

                <p class="save-message" id="save-message"></p>

                <div class="form-buttons">

                    <button type="button"
                        class="btn btn-light"
                        id="delete-btn"
                        style="color: #c62828;">

                        <i class="fa-solid fa-trash"></i>
                        Delete Issue

                    </button>

                    <button type="button"
                        class="btn btn-light"
                        id="resolve-btn">

                        <i class="fa-solid fa-check"></i>
                        Mark Resolved

                    </button>

                    <button type="submit"
                        class="btn btn-blue">

                        Save Update

                    </button>

                </div>


            </form>
        </div>`;


    // Scroll to panel on smaller screens

    if (window.innerWidth < 1100) {

        panel.scrollIntoView({
            behavior: "smooth"
        });
    }


    // Save update button

    document.getElementById("update-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            saveUpdate(
                issue.id,
                document.getElementById("new-status").value
            );

        });


    // Delete issue button

    document.getElementById("delete-btn")
        .addEventListener("click", function () {

            deleteIssue(issue.id);

        });

    // Mark resolved button

    document.getElementById("resolve-btn")
        .addEventListener("click", function () {

            if (confirm("Mark " + issue.id + " as Resolved?")) {

                saveUpdate(issue.id, "Resolved");

            }

        });

    // Lock maintenance team after resolution

    document.getElementById("new-team").disabled =
        issue.status === "Resolved";

    // Only issues in progress can be resolved
    document.getElementById("resolve-btn").style.display =
        issue.status === "In Progress"
            ? ""
            : "none";
}

// Save administrator updates

function saveUpdate(id, newStatus) {

    const user = getLoggedInUser();

    if (!user || user.role !== "admin" || isDeleting) {

        return;

    }


    const issue = findIssue(allIssues, id);

    if (!issue || selectedId !== id) {

        alert("Please select a valid issue.");

        return;

    }


    const team =
        document.getElementById("new-team").value;

    const note =
        document.getElementById("new-note").value.trim();

    const errorBox =
        document.getElementById("new-team-error");

    errorBox.textContent = "";

    errorBox.style.display = "none";


    // Validate status transition

    const allowedStatuses =
        ALLOWED_TRANSITIONS[issue.status] || [];

    if (!allowedStatuses.includes(newStatus)) {

        showSaveMessage(

            "Invalid status transition from " +
            issue.status + " to " + newStatus + ".",

            false
        );

        return;
    }


    // Validate maintenance team

    if (team !== "" && !TEAMS.includes(team)) {

        errorBox.textContent =
            "Please select a valid maintenance team.";

        errorBox.style.display = "block";

        return;
    }


    // Team is required from Assigned onwards

    const teamRequired = [
        "Assigned",
        "In Progress",
        "Resolved"
    ].includes(newStatus);

    if (teamRequired && team === "") {

        errorBox.textContent =
            "A maintenance team is required for this status.";

        errorBox.style.display = "block";

        return;
    }


    // Prevent early team assignment

    if (
        (newStatus === "Reported" ||
         newStatus === "Under Review") &&
        team !== ""
    ) {

        errorBox.textContent =
            "Change the status to Assigned before assigning a team.";

        errorBox.style.display = "block";

        return;
    }


    // Preserve assigned team after resolution

    if (
        issue.status === "Resolved" &&
        team !== issue.assignedTo
    ) {

        errorBox.textContent =
            "The team cannot be changed after resolution.";

        errorBox.style.display = "block";

        return;
    }


    // Validate administrator note

    if (note.length > 200) {

        showSaveMessage(
            "Note must not exceed 200 characters.",
            false
        );

        return;
    }


    // Check for changes

    const statusChanged =
        newStatus !== issue.status;

    const teamChanged =
        team !== issue.assignedTo;

    if (!statusChanged && !teamChanged && note === "") {

        showSaveMessage("Nothing changed.", false);

        return;
    }


    // Generate meaningful history message

    const activity = [];

    if (statusChanged) {

        const messages = {

            "Under Review":
                "Issue is now under review.",

            "Assigned":
                "Issue assigned for maintenance.",

            "In Progress":
                "Maintenance work has started.",

            "Resolved":
                "Issue has been resolved successfully."

        };

        activity.push(
            messages[newStatus] ||
            "Status changed to " + newStatus + "."
        );
    }


    // Record team assignment changes

    if (teamChanged) {

        activity.push(
            team
                ? "Assigned to " + team + "."
                : "Maintenance team removed."
        );

    }


    // Include administrator's note

    if (note !== "") {

        activity.push(note);

    }


    // Backup previous issue data

    const previous = JSON.parse(
        JSON.stringify(issue)
    );


    // Update issue

    issue.status = newStatus;

    issue.assignedTo = team;


    // Add complete activity record

    issue.history.push({

        status: newStatus,

        date: nowLocal(),

        note: activity.join(" "),

        updatedBy: user.name

    });


    // Save updated issue records

    try {

        saveIssues(allIssues);

    } catch (error) {

        Object.assign(issue, previous);

        showSaveMessage(error.message, false);

        return;

    }


    // Refresh management panel

    selectIssue(id);


    // Display success message

    showSaveMessage(

        "Saved! " + id +
        " is now " + newStatus + ".",

        true

    );
}


// Display save message

function showSaveMessage(text, success) {

    const box = document.getElementById("save-message");

    box.textContent = text;

    box.className =
        "save-message " + (success ? "success" : "info");

    box.style.display = "block";
}

// Delete an issue as administrator

async function deleteIssue(id) {

    const user = getLoggedInUser();

    if (!user || user.role !== "admin" || isDeleting) {

        return;

    }

    const selectedIssue = findIssue(allIssues, id);

    if (!selectedIssue) {

        alert("Issue not found.");

        return;

    }


    // Ask for confirmation

    const confirmed = confirm(

        "Are you sure you want to delete issue " + id + "?\n\n" +

        "Title: " + selectedIssue.title + "\n\n" +

        "The issue, attached photo and activity history " +
        "will be permanently deleted.\n\n" +

        "This action cannot be undone."

    );

    if (!confirmed) return;


    // Prevent duplicate deletion

    isDeleting = true;

    const deleteBtn =
        document.getElementById("delete-btn");

    deleteBtn.disabled = true;

    deleteBtn.textContent = "Deleting...";

    const controls = Array.from(
        document.querySelectorAll(
            "#update-form input, #update-form select, " +
            "#update-form textarea, #update-form button"
        )
    ).filter(function (element) {
        return element !== deleteBtn && !element.disabled;
    });

    controls.forEach(function (element) {
        element.disabled = true;
    });


    try {

        // Load the latest issue records

        const issues = await loadIssues();

        const issue = findIssue(issues, id);


        // Check whether the issue still exists

        if (!issue) {

            throw new Error(
                "This issue has already been removed. " +
                "Refresh the page."
            );

        }


        // Prevent deleting outdated issue data

        if (
            JSON.stringify(issue) !==
            JSON.stringify(selectedIssue)
        ) {

            throw new Error(
                "This issue has changed. " +
                "Refresh the page before deleting it."
            );

        }


        // Remove selected issue

        const updatedIssues = issues.filter(function (item) {

            return item.id !== id;

        });


        // Save remaining records

        saveIssues(updatedIssues);


        // Update application data

        allIssues = updatedIssues;

        selectedId = null;


        // Reset management panel

        document.getElementById("manage-panel").innerHTML = `

            <div class="panel-body empty">

                <i class="fa-solid fa-circle-check"
                    style="color: #16a34a; font-size: 32px;">
                </i>

                <h3>Issue Deleted</h3>

                <p>
                    ${escapeHTML(id)} has been deleted successfully.
                </p>

                <p class="muted">
                    Select another issue from the table to manage it.
                </p>

            </div>`;


        // Refresh table and statistics

        showList();

    } catch (error) {

        showStorageError(error);

    } finally {

        isDeleting = false;

        if (deleteBtn.isConnected) {

            deleteBtn.disabled = false;

            deleteBtn.innerHTML =
                '<i class="fa-solid fa-trash"></i> Delete Issue';

        }

        controls.forEach(function (element) {
            if (element.isConnected) {
                element.disabled = false;
            }
        });
    }
}