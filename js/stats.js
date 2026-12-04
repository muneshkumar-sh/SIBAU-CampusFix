// SIBAU CampusFix - Statistics and Reports

const statsAdmin = requireLogin("admin");

let isExporting = false;


// Initialize statistics page

if (statsAdmin) {

    initializeStatistics();

    document.getElementById("export-btn")
        .addEventListener("click", exportLatestIssues);

    document.getElementById("reset-btn")
        .addEventListener("click", resetDemoData);

}


// Load and display statistics

async function initializeStatistics() {

    try {

        const issues = await loadIssues();

        showSummary(issues);
        showCategoryChart(issues);
        showStatusBars(issues);
        showLocationBars(issues);
        showPriorityBars(issues);
        showTeamBars(issues);

    } catch (error) {

        showStorageError(error);

    }
}


// Display summary cards

function showSummary(issues) {

    const counts = countIssues(issues);

    document.getElementById("stat-total").textContent =
        counts.total;

    document.getElementById("pending-count").textContent =
        counts.pending;


    // Resolution rate

    document.getElementById("stat-rate").textContent =
        resolutionRate(issues) + "%";


    // Average resolution time

    const days = averageResolveDays(issues);

    document.getElementById("stat-time").textContent =
        days === null ? "-" : days + " days";


    // Unresolved high-priority issues

    const openHigh = issues.filter(function (issue) {

        return issue.priority === "High" &&
               issue.status !== "Resolved";

    }).length;

    document.getElementById("stat-high").textContent =
        openHigh;
}


// Count issues by a particular field

function countBy(issues, field) {

    const counts = Object.create(null);

    issues.forEach(function (issue) {

        const key = issue[field] || "Not assigned";

        counts[key] = (counts[key] || 0) + 1;

    });

    return counts;
}


// Display empty chart message

function showEmptyChart(boxId, message) {

    const box = document.getElementById(boxId);

    box.innerHTML = "";

    const text = document.createElement("p");

    text.className = "muted";

    text.textContent = message || "No data available.";

    text.style.textAlign = "center";

    text.style.padding = "20px";

    box.appendChild(text);
}


// Display category chart

function showCategoryChart(issues) {

    const categories = [
        "Air Conditioning",
        "Electrical",
        "Wi-Fi",
        "Water Leakage",
        "Furniture",
        "Equipment",
        "Cleanliness",
        "Other"
    ];

    const shortNames = [
        "AC",
        "Electric",
        "Wi-Fi",
        "Water",
        "Furniture",
        "Equip.",
        "Clean",
        "Other"
    ];

    const chart =
        document.getElementById("category-chart");


    // Handle empty data

    if (issues.length === 0) {

        showEmptyChart(
            "category-chart",
            "No reported issues yet."
        );

        return;
    }


    // Find maximum category count

    let biggest = 1;

    categories.forEach(function (category) {

        const total = issues.filter(function (issue) {

            return issue.category === category;

        }).length;

        if (total > biggest) {

            biggest = total;

        }
    });

    chart.innerHTML = "";


    // Generate category bars

    categories.forEach(function (category, index) {

        const list = issues.filter(function (issue) {

            return issue.category === category;

        });

        const resolved = list.filter(function (issue) {

            return issue.status === "Resolved";

        }).length;

        const open = list.length - resolved;

        const height =
            (list.length / biggest) * 100;

        chart.innerHTML += `

            <div class="column"
                title="${category}: ${open} open, ${resolved} resolved">

                <b>${list.length}</b>

                <div class="column-bar"
                    style="height: ${height}%;">

                    <span style="
                        flex: ${open};
                        background-color: #26348b;
                    "></span>

                    <span style="
                        flex: ${resolved};
                        background-color: #16a34a;
                    "></span>

                </div>

                <small>${shortNames[index]}</small>

            </div>`;
    });
}


// Reusable horizontal bar chart

function drawBars(boxId, rows, total) {

    const box = document.getElementById(boxId);

    box.innerHTML = "";


    // Handle empty data

    if (rows.length === 0 || total === 0) {

        showEmptyChart(
            boxId,
            "No data available yet."
        );

        return;
    }


    // Generate bars

    rows.forEach(function (row) {

        const percent = Math.round(
            (row.count / total) * 100
        );

        box.innerHTML += `

            <div class="bar-row">

                <div>

                    <span>
                        ${escapeHTML(row.label)}
                    </span>

                    <b>

                        ${row.count}

                        <small class="muted">
                            (${percent}%)
                        </small>

                    </b>

                </div>

                <div class="bar">

                    <span style="
                        width: ${percent}%;
                        background-color: ${row.color};
                    "></span>

                </div>

            </div>`;
    });
}


// Display status distribution

function showStatusBars(issues) {

    const colors = [
        "#64748b",
        "#d97706",
        "#7c3aed",
        "#2563eb",
        "#16a34a"
    ];

    const counts = countBy(issues, "status");

    const rows = STATUS_STEPS.map(function (status, index) {

        return {

            label: status,

            count: counts[status] || 0,

            color: colors[index]

        };

    });

    drawBars(
        "status-bars",
        rows,
        issues.length
    );
}


// Display issues by campus location

function showLocationBars(issues) {

    const counts = countBy(issues, "location");

    const rows = Object.keys(counts).map(function (location) {

        return {

            label: location,

            count: counts[location],

            color: "#26348b"

        };

    });


    // Sort highest count first

    rows.sort(function (a, b) {

        return b.count - a.count;

    });

    drawBars(
        "location-bars",
        rows,
        issues.length
    );
}


// Display priority distribution

function showPriorityBars(issues) {

    const counts = countBy(issues, "priority");

    const rows = [

        {
            label: "High",
            count: counts["High"] || 0,
            color: "#c62828"
        },

        {
            label: "Medium",
            count: counts["Medium"] || 0,
            color: "#d97706"
        },

        {
            label: "Low",
            count: counts["Low"] || 0,
            color: "#64748b"
        }

    ];

    drawBars(
        "priority-bars",
        rows,
        issues.length
    );
}


// Display maintenance team workload

function showTeamBars(issues) {

    const box = document.getElementById("team-bars");

    const assigned = issues.filter(function (issue) {

        return issue.assignedTo !== "";

    });


    // Handle empty assignments

    if (assigned.length === 0) {

        showEmptyChart(
            "team-bars",
            "No issues assigned to maintenance teams yet."
        );

        return;
    }


    // Group issues by maintenance team

    const teams = Object.create(null);

    assigned.forEach(function (issue) {

        const team = issue.assignedTo;

        if (!teams[team]) {

            teams[team] = {

                active: 0,

                resolved: 0

            };

        }

        if (issue.status === "Resolved") {

            teams[team].resolved++;

        } else {

            teams[team].active++;

        }
    });


    // Sort teams by active workload

    const teamNames = Object.keys(teams);

    teamNames.sort(function (a, b) {

        return teams[b].active - teams[a].active ||
               teams[b].resolved - teams[a].resolved;

    });


    // Find maximum total workload

    const biggest = Math.max(

        1,

        ...teamNames.map(function (team) {

            return teams[team].active +
                   teams[team].resolved;

        })

    );


    // Display team workload legend

    box.innerHTML = `

        <div style="
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 20px;
            font-size: 12px;
        ">

            <span>

                <i class="fa-solid fa-square"
                    style="color: #2563eb;">
                </i>

                Active

            </span>

            <span>

                <i class="fa-solid fa-square"
                    style="color: #16a34a;">
                </i>

                Resolved

            </span>

        </div>`;


    // Display workload for each team

    teamNames.forEach(function (team) {

        const active = teams[team].active;

        const resolved = teams[team].resolved;

        const total = active + resolved;

        const activeWidth =
            (active / biggest) * 100;

        const resolvedWidth =
            (resolved / biggest) * 100;

        box.innerHTML += `

            <div class="bar-row">

                <div>

                    <span>
                        ${escapeHTML(team)}
                    </span>

                    <b>${total}</b>

                </div>

                <div class="bar"
                    style="display: flex;">

                    <span style="
                        width: ${activeWidth}%;
                        background-color: #2563eb;
                    "></span>

                    <span style="
                        width: ${resolvedWidth}%;
                        background-color: #16a34a;
                    "></span>

                </div>

                <small class="muted">

                    ${active} active &middot;
                    ${resolved} resolved

                </small>

            </div>`;
    });
}


// Export latest issue records

async function exportLatestIssues() {

    if (isExporting) return;

    const user = getLoggedInUser();

    if (!user || user.role !== "admin") {

        alert("Please login as administrator.");

        return;
    }

    const button =
        document.getElementById("export-btn");

    const originalText = button.innerHTML;

    isExporting = true;

    button.disabled = true;

    button.textContent = "Exporting...";


    try {

        const issues = await loadIssues();

        if (issues.length === 0) {

            alert("There are no issues to export.");

            return;

        }

        exportCSV(issues);

    } catch (error) {

        showStorageError(error);

    } finally {

        isExporting = false;

        button.disabled = false;

        button.innerHTML = originalText;

    }
}


// Safely format CSV values

function csvCell(value) {

    let text = String(value ?? "");


    // Prevent spreadsheet formula injection

    if (/^[\s]*[=+\-@]/.test(text) ||
        /^[\t\r\n]/.test(text)) {

        text = "'" + text;

    }


    // Escape quotation marks

    return '"' +

        text.replace(/"/g, '""') +

        '"';
}


// Export issues as CSV

function exportCSV(issues) {

    const header = [

        "ID",
        "Title",
        "Category",
        "Location",
        "Room",
        "Description",
        "Priority",
        "Status",
        "Reported By",
        "Assigned To",
        "Date Noticed",
        "Reported On",
        "Resolved On",
        "Last Update",
        "Latest Note",
        "Total Updates"

    ];

    const lines = [

        header.map(csvCell).join(",")

    ];


    // Add issue records

    sortNewest(issues).forEach(function (issue) {

        const last =
            issue.history[issue.history.length - 1];

        const resolvedDate =
            getResolvedDate(issue);

        lines.push([

            issue.id,

            issue.title,

            issue.category,

            issue.location,

            issue.room,

            issue.description,

            issue.priority,

            issue.status,

            issue.reporterName,

            issue.assignedTo || "Not assigned",

            formatDateTime(issue.dateNoticed),

            formatDateTime(issue.createdAt),

            resolvedDate
                ? formatDateTime(resolvedDate)
                : "",

            formatDateTime(last.date),

            last.note,

            issue.history.length

        ].map(csvCell).join(","));

    });


    // Create CSV file with UTF-8 support

    const blob = new Blob(

        ["\uFEFF" + lines.join("\r\n")],

        {
            type: "text/csv;charset=utf-8;"
        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =

        "campusfix-issues-" +

        nowLocal().slice(0, 10) +

        ".csv";


    // Start file download

    document.body.appendChild(link);

    link.click();

    link.remove();


    // Release temporary URL

    setTimeout(function () {

        URL.revokeObjectURL(url);

    }, 1000);
}


// Reset demo data

function resetDemoData() {

    const user = getLoggedInUser();

    if (!user || user.role !== "admin") {

        return;

    }


    // Ask for confirmation

    const confirmed = confirm(

        "Reset CampusFix demo data?\n\n" +

        "This will permanently remove all new reports, " +

        "issue updates and notification read history.\n\n" +

        "The original sample issues will be restored.\n\n" +

        "This action cannot be undone."

    );

    if (!confirmed) return;


    try {

        // Find student notification keys

        const notificationKeys = [];

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (
                key &&
                key.startsWith(
                    "campusfix_notifications_read_"
                )
            ) {

                notificationKeys.push(key);

            }
        }


        // Preserve the highest existing issue ID

        const saved = localStorage.getItem(ISSUES_KEY);

        if (saved !== null) {

            let records;

            try {

                records = JSON.parse(saved);

            } catch (error) {

                records = [];

            }

            if (Array.isArray(records)) {

                const previousCounter = Number(
                    localStorage.getItem(LAST_ID_KEY)
                );

                let highest = Number.isSafeInteger(previousCounter)
                    ? Math.max(1011, previousCounter)
                    : 1011;

                records.forEach(function (issue) {

                    if (!issue || typeof issue.id !== "string") {
                        return;
                    }

                    const number = Number(
                        issue.id.replace("CF-", "")
                    );

                    if (
                        Number.isSafeInteger(number) &&
                        number > highest
                    ) {

                        highest = number;

                    }
                });

                localStorage.setItem(
                    LAST_ID_KEY,
                    String(highest)
                );

            }
        }


        // Remove current issue data

        localStorage.removeItem(ISSUES_KEY);


        // Clear notification read history

        notificationKeys.forEach(function (key) {

            localStorage.removeItem(key);

        });


        // Keep login session and issue ID counter

        window.location.reload();

    } catch (error) {

        showStorageError(error);

    }
}