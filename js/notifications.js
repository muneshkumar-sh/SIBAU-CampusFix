// SIBAU CampusFix - Student Notifications

const NOTIFICATION_KEY = "campusfix_notifications_read";

let studentNotifications = [];
let readNotificationIds = new Set();
let notificationUser = null;
let notificationPanel = null;
let notificationBell = null;


// Initialize notifications

async function initializeNotifications() {

    const user = getLoggedInUser();

    if (!user || user.role !== "student") {
        return;
    }

    const bell = document.querySelector(".topbar .bell");

    if (!bell) return;

    notificationUser = user;

    notificationBell = bell;

    createNotificationPanel();

    bell.setAttribute("aria-label", "Notifications");

    bell.setAttribute("aria-expanded", "false");

    bell.addEventListener("click", async function (event) {

        event.preventDefault();

        const isOpen =
            notificationPanel.style.display === "block";

        if (isOpen) {

            closeNotifications();

        } else {

            notificationPanel.style.display = "block";

            bell.setAttribute("aria-expanded", "true");

            await refreshNotifications();

        }
    });

    await refreshNotifications();


    // Close when clicking outside

    document.addEventListener("click", function (event) {

        if (
            !notificationPanel.contains(event.target) &&
            !notificationBell.contains(event.target)
        ) {

            closeNotifications();

        }
    });


    // Close using Escape key

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeNotifications();

        }
    });


    // Refresh when returning to the page

    window.addEventListener("focus", refreshNotifications);


    // Refresh when data changes in another tab

    window.addEventListener("storage", function (event) {

        if (
            event.key === ISSUES_KEY ||
            event.key === getNotificationKey() ||
            event.key === null
        ) {

            refreshNotifications();

        }
    });
}


// Get separate storage key for each student

function getNotificationKey() {

    return NOTIFICATION_KEY + "_" +
        notificationUser.username;
}


// Load read notification IDs

function loadReadNotifications() {

    try {

        const saved = localStorage.getItem(
            getNotificationKey()
        );

        const data = saved ? JSON.parse(saved) : [];

        readNotificationIds = new Set(
            Array.isArray(data)
                ? data.filter(id => typeof id === "string")
                : []
        );

    } catch (error) {

        console.warn(
            "Could not load read notifications.",
            error
        );

        readNotificationIds = new Set();

    }
}


// Save read notification IDs

function saveReadNotifications() {

    localStorage.setItem(

        getNotificationKey(),

        JSON.stringify(
            Array.from(readNotificationIds)
        )

    );
}


// Generate notifications from issue history

function getStudentNotifications(issues) {

    const notifications = [];

    const myIssues = getUserIssues(
        issues,
        notificationUser.username
    );

    myIssues.forEach(function (issue) {

        issue.history.forEach(function (step, index) {

            // Ignore the student's own activity

            if (
                step.note === "Issue submitted" ||
                step.note === "Issue details updated by student"
            ) {

                return;

            }


            // Ignore records attributed to the student

            if (step.updatedBy === issue.reporterName) {
                return;
            }


            // Generate a stable notification ID

            const notificationId =
                issue.id + "-" + index + "-" + step.date;


            // Add notification

            notifications.push({

                id: notificationId,

                issueId: issue.id,

                title: issue.title,

                status: step.status,

                note: step.note,

                date: step.date,

                updatedBy: step.updatedBy || "Not recorded"

            });

        });
    });


    // Sort newest notifications first

    notifications.reverse();

    notifications.sort(function (a, b) {

        return new Date(b.date) - new Date(a.date);

    });

    return notifications;
}


// Refresh notifications

async function refreshNotifications() {

    const user = getLoggedInUser();

    if (
        !user ||
        user.role !== "student" ||
        user.username !== notificationUser.username
    ) {

        closeNotifications();

        return;

    }

    try {

        const issues = await loadIssues();

        loadReadNotifications();

        studentNotifications =
            getStudentNotifications(issues);

        updateNotificationCount();

        renderNotifications();

    } catch (error) {

        console.error(
            "Could not load notifications.",
            error
        );

        const list = document.getElementById(
            "notification-list"
        );

        if (list) {

            list.textContent =
                "Could not load notifications.";

        }
    }
}


// Create notification dropdown

function createNotificationPanel() {

    notificationPanel = document.createElement("div");

    notificationPanel.id = "notification-panel";

    notificationPanel.style.cssText = `
        display: none;
        position: fixed;
        top: 75px;
        right: 20px;
        width: 370px;
        max-width: calc(100vw - 30px);
        background: white;
        color: #1f2937;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        z-index: 9999;
        overflow: hidden;
    `;

    notificationPanel.innerHTML = `

        <div style="
            padding: 16px;
            border-bottom: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
        ">

            <h3 style="margin: 0;">
                Notifications
            </h3>

            <button type="button"
                id="mark-all-read"
                style="
                    border: none;
                    background: transparent;
                    color: #26348b;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 600;
                ">

                Mark all as read

            </button>

        </div>

        <div id="notification-summary"
            style="
                padding: 10px 16px;
                color: #64748b;
                font-size: 12px;
            ">
        </div>

        <div id="notification-list"
            style="
                max-height: 400px;
                overflow-y: auto;
            ">
        </div>

        <div style="
            padding: 12px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
        ">

            <a href="my-issues.html"
                style="
                    color: #26348b;
                    font-size: 13px;
                    font-weight: 600;
                ">

                View My Issues

            </a>

        </div>
    `;

    document.body.appendChild(notificationPanel);


    // Mark all notifications as read

    document.getElementById("mark-all-read")
        .addEventListener("click", markAllNotificationsRead);
}


// Update unread notification badge

function updateNotificationCount() {

    const unread = studentNotifications.filter(
        function (notification) {

            return !readNotificationIds.has(
                notification.id
            );

        }
    ).length;

    let badge = notificationBell.querySelector("span");

    if (!badge) {

        badge = document.createElement("span");

        notificationBell.appendChild(badge);

    }

    notificationBell.style.position = "relative";

    badge.textContent = unread > 99
        ? "99+"
        : unread;

    badge.style.cssText = `
        position: absolute;
        top: -7px;
        right: -8px;
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 10px;
        background: #dc2626;
        color: white;
        font-size: 10px;
        font-weight: 600;
        align-items: center;
        justify-content: center;
        display: ${unread > 0 ? "flex" : "none"};
    `;

    document.getElementById("notification-summary")
        .textContent =
            unread + " unread notification(s)";
}


// Display notifications

function renderNotifications() {

    const list = document.getElementById(
        "notification-list"
    );

    list.innerHTML = "";

    if (studentNotifications.length === 0) {

        list.innerHTML = `

            <div style="
                padding: 30px;
                text-align: center;
                color: #64748b;
            ">

                <i class="fa-regular fa-bell"
                    style="font-size: 28px;">
                </i>

                <p>No notifications yet.</p>

            </div>
        `;

        return;
    }


    const icons = {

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


    studentNotifications.forEach(function (notification) {

        const isRead = readNotificationIds.has(
            notification.id
        );

        const style = icons[notification.status] || {

            icon: "fa-bell",
            color: "#64748b"

        };

        const item = document.createElement("a");

        item.href =
            "issue-details.html?id=" +
            encodeURIComponent(notification.issueId);

        item.style.cssText = `
            display: flex;
            gap: 12px;
            padding: 15px;
            border-bottom: 1px solid #e5e7eb;
            background: ${isRead ? "#ffffff" : "#eff6ff"};
            text-decoration: none;
            color: #1f2937;
            cursor: pointer;
        `;

        item.innerHTML = `

            <div style="
                min-width: 36px;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: ${style.color}18;
                color: ${style.color};
                display: flex;
                align-items: center;
                justify-content: center;
            ">

                <i class="fa-solid ${style.icon}"></i>

            </div>

            <div style="flex: 1; min-width: 0;">

                <b style="font-size: 13px;">

                    ${escapeHTML(notification.issueId)}
                    -
                    ${escapeHTML(notification.status)}

                </b>

                <p style="
                    margin: 4px 0;
                    font-size: 12px;
                    font-weight: 500;
                    overflow-wrap: anywhere;
                ">

                    ${escapeHTML(notification.title)}

                </p>

                <p style="
                    margin: 5px 0;
                    font-size: 12px;
                    overflow-wrap: anywhere;
                ">

                    ${escapeHTML(notification.note)}

                </p>

                <small style="
                    color: #64748b;
                    font-size: 11px;
                ">

                    ${formatDateTime(notification.date)}

                </small>

            </div>

            ${!isRead ? `

                <div style="
                    min-width: 8px;
                    width: 8px;
                    height: 8px;
                    background: #2563eb;
                    border-radius: 50%;
                    margin-top: 5px;
                "></div>

            ` : ""}
        `;


        // Mark notification as read when opened

        item.addEventListener("click", function () {

            markNotificationRead(notification.id);

        });

        list.appendChild(item);

    });
}


// Mark one notification as read

function markNotificationRead(id) {

    loadReadNotifications();

    readNotificationIds.add(id);

    try {

        saveReadNotifications();

        updateNotificationCount();

    } catch (error) {

        showStorageError(error);

    }
}


// Mark all notifications as read

function markAllNotificationsRead() {

    loadReadNotifications();

    studentNotifications.forEach(function (notification) {

        readNotificationIds.add(notification.id);

    });

    try {

        saveReadNotifications();

        updateNotificationCount();

        renderNotifications();

    } catch (error) {

        loadReadNotifications();

        updateNotificationCount();

        renderNotifications();

        showStorageError(error);

    }
}


// Close notification dropdown

function closeNotifications() {

    if (notificationPanel) {

        notificationPanel.style.display = "none";

    }

    if (notificationBell) {

        notificationBell.setAttribute(
            "aria-expanded",
            "false"
        );

    }
}


// Start notification system

initializeNotifications();