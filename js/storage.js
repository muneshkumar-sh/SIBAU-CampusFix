// SIBAU CampusFix - Data Storage and Utility Functions

const ISSUES_KEY = "campusfix_issues";
const LAST_ID_KEY = "campusfix_last_id";

const STATUS_STEPS = [
    "Reported",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved"
];

const PRIORITY_LEVELS = [
    "Low",
    "Medium",
    "High"
];

let loadedSnapshot = null;


// Validate issue records

function validIssues(issues) {

    const fields = [
        "id",
        "title",
        "category",
        "location",
        "room",
        "description",
        "priority",
        "status",
        "reportedBy",
        "reporterName",
        "dateNoticed",
        "createdAt",
        "assignedTo"
    ];

    if (!Array.isArray(issues)) {

        return false;

    }

    const ids = new Set();

    return issues.every(function (issue) {

        if (
            !issue ||
            !fields.every(field =>
                typeof issue[field] === "string"
            ) ||
            !/^CF-\d+$/.test(issue.id) ||
            !STATUS_STEPS.includes(issue.status) ||
            !PRIORITY_LEVELS.includes(issue.priority) ||
            !Array.isArray(issue.history) ||
            issue.history.length === 0
        ) {

            return false;

        }


        // Prevent duplicate issue IDs

        if (ids.has(issue.id)) {

            return false;

        }

        ids.add(issue.id);


        // Validate activity history

        return issue.history.every(function (step) {

            return step &&
                STATUS_STEPS.includes(step.status) &&
                typeof step.date === "string" &&
                typeof step.note === "string";

        });

    });
}


// Load issues from LocalStorage or JSON

async function loadIssues() {

    const saved = localStorage.getItem(ISSUES_KEY);

    if (saved !== null) {

        let issues;

        try {

            issues = JSON.parse(saved);

        } catch (error) {}


        // Protect damaged stored data

        if (!validIssues(issues)) {

            throw new Error(

                "Saved issue data is damaged. " +
                "It has not been overwritten. " +
                "Back it up before resetting demo data."

            );

        }

        loadedSnapshot = saved;

        return issues;
    }


    // Load initial JSON sample data

    let issues;

    try {

        const response = await fetch("data/issues.json");

        if (!response.ok) {

            throw new Error(
                "Could not load issues.json"
            );

        }

        issues = await response.json();

        if (!validIssues(issues)) {

            throw new Error("Invalid sample data");

        }

    } catch (error) {

        console.warn(
            "Using backup sample data.",
            error
        );

        issues = JSON.parse(
            JSON.stringify(SAMPLE_ISSUES)
        );

    }


    // Check whether another tab initialized data

    if (localStorage.getItem(ISSUES_KEY) !== null) {

        return loadIssues();

    }

    loadedSnapshot = null;

    saveIssues(issues);

    return issues;
}


// Save issues to LocalStorage

function saveIssues(issues) {

    if (!validIssues(issues)) {

        throw new Error(

            "Invalid issue data. Changes were not saved."

        );

    }


    // Prevent overwriting changes from another tab

    if (
        localStorage.getItem(ISSUES_KEY) !==
        loadedSnapshot
    ) {

        throw new Error(

            "Issues changed in another tab. " +
            "Refresh the page and try again."

        );

    }

    const next = JSON.stringify(issues);

    try {

        localStorage.setItem(ISSUES_KEY, next);

    } catch (error) {

        throw new Error(

            "Could not save issues. Browser storage " +
            "may be full or disabled."

        );

    }

    loadedSnapshot = next;
}


// Display storage errors

function showStorageError(error) {

    console.error(error);

    alert(

        error.message ||
        "Could not access issue data. " +
        "Please check browser storage."

    );
}


// Get issues submitted by a particular student

function getUserIssues(issues, username) {

    return issues.filter(function (issue) {

        return issue.reportedBy === username;

    });
}


// Find an issue by ID

function findIssue(issues, id) {

    return issues.find(function (issue) {

        return issue.id === id;

    });
}


// Sort issues from newest to oldest

function sortNewest(issues) {

    return issues.slice().sort(function (a, b) {

        return new Date(b.createdAt) -
               new Date(a.createdAt);

    });
}


// Generate unique issue ID

function makeNewId(issues) {

    const savedId = Number(
        localStorage.getItem(LAST_ID_KEY)
    );

    let biggest = Number.isSafeInteger(savedId)
        ? Math.max(1011, savedId)
        : 1011;


    // Check existing issue IDs

    issues.forEach(function (issue) {

        const number = Number(
            issue.id.replace("CF-", "")
        );

        if (
            Number.isSafeInteger(number) &&
            number > biggest
        ) {

            biggest = number;

        }

    });


    // Generate next ID

    const nextId = biggest + 1;

    if (!Number.isSafeInteger(nextId)) {

        throw new Error("Issue ID limit reached.");

    }


    // Preserve the ID counter after deletion

    localStorage.setItem(
        LAST_ID_KEY,
        String(nextId)
    );

    return "CF-" + nextId;
}


// Calculate dashboard statistics

function countIssues(issues) {

    const counts = {

        total: issues.length,

        pending: 0,

        progress: 0,

        resolved: 0

    };

    issues.forEach(function (issue) {

        if (
            issue.status === "Reported" ||
            issue.status === "Under Review"
        ) {

            counts.pending++;

        } else if (
            issue.status === "Assigned" ||
            issue.status === "In Progress"
        ) {

            counts.progress++;

        } else if (
            issue.status === "Resolved"
        ) {

            counts.resolved++;

        }

    });

    return counts;
}


// Calculate resolution rate

function resolutionRate(issues) {

    if (issues.length === 0) {

        return 0;

    }

    const resolved = issues.filter(function (issue) {

        return issue.status === "Resolved";

    }).length;

    return Math.round(

        (resolved / issues.length) * 100

    );
}


// Display active issue count in sidebar

function showActiveCount(issues) {

    const badge =
        document.getElementById("active-count");

    if (!badge) return;

    const active = issues.filter(function (issue) {

        return issue.status !== "Resolved";

    }).length;

    badge.textContent = active;

    badge.style.display =
        active > 0 ? "inline-block" : "none";
}


// Get the beginning of the latest resolution period

function getResolvedDate(issue) {

    if (
        issue.status !== "Resolved" ||
        !Array.isArray(issue.history)
    ) {

        return null;

    }

    let resolvedDate = null;

    issue.history.forEach(function (step, index) {

        const previous = issue.history[index - 1];

        if (
            step.status === "Resolved" &&
            (!previous || previous.status !== "Resolved")
        ) {

            resolvedDate = step.date;

        }

    });

    return resolvedDate;
}


// Calculate average resolution time in days

function averageResolveDays(issues) {

    let totalDays = 0;
    let resolvedCount = 0;

    issues.forEach(function (issue) {

        const resolvedDate = getResolvedDate(issue);

        if (!resolvedDate) return;

        const start =
            new Date(issue.createdAt).getTime();

        const end =
            new Date(resolvedDate).getTime();


        // Ignore invalid or inconsistent dates

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            end < start
        ) {

            return;

        }

        const days =
            (end - start) / (1000 * 60 * 60 * 24);

        totalDays += days;

        resolvedCount++;

    });

    if (resolvedCount === 0) {

        return null;

    }

    return (totalDays / resolvedCount).toFixed(1);
}


// Get CSS class for issue status

function statusClass(status) {

    const classes = {

        "Reported": "status-reported",

        "Under Review": "status-review",

        "Assigned": "status-assigned",

        "In Progress": "status-progress",

        "Resolved": "status-resolved"

    };

    return "status " +

        (classes[status] || "status-reported");
}


// Get CSS class for issue priority

function priorityClass(priority) {

    const validPriority =
        PRIORITY_LEVELS.includes(priority)
            ? priority
            : "Medium";

    return "priority priority-" +
        validPriority.toLowerCase();
}


// Format date

function formatDate(dateText) {

    const date = new Date(dateText);

    if (Number.isNaN(date.getTime())) {

        return "Unknown date";

    }

    return date.toLocaleDateString("en-GB", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });
}


// Format date and time

function formatDateTime(dateText) {

    const date = new Date(dateText);

    if (Number.isNaN(date.getTime())) {

        return "Unknown date";

    }

    return formatDate(dateText) + ", " +

        date.toLocaleTimeString("en-US", {

            hour: "numeric",

            minute: "2-digit"

        });
}


// Get current local date and time

function nowLocal() {

    const now = new Date();

    now.setMinutes(

        now.getMinutes() -
        now.getTimezoneOffset()

    );

    return now.toISOString().slice(0, 16);
}


// Escape HTML special characters

function escapeHTML(text) {

    return String(text ?? "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#39;");
}