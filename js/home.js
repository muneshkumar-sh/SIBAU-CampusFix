// SIBAU CampusFix - Home Page


// Initialize public home page

initializeHome();


// Display home page statistics

async function initializeHome() {

    // Set navigation according to login status

    updateHomeNavigation();


    try {

        const issues = await loadIssues();

        const counts = countIssues(issues);

        const days = averageResolveDays(issues);


        // Count unique campus locations with reports

        const locations = new Set(

            issues.map(function (issue) {

                return issue.location.trim();

            }).filter(Boolean)

        );


        // Total reported issues

        document.getElementById("home-total")
            .textContent = counts.total;


        // Resolved issues

        document.getElementById("home-resolved")
            .textContent = counts.resolved;


        // Average resolution time

        document.getElementById("home-time")
            .textContent = days === null
                ? "-"
                : days + " days";


        // Campus locations

        document.getElementById("home-locations")
            .textContent = locations.size;


    } catch (error) {

        console.error(

            "Could not load home page statistics.",

            error

        );

    }
}


// Update navigation according to login status

function updateHomeNavigation() {

    const user = getLoggedInUser();

    const navButton =
        document.getElementById("nav-login");

    const reportButton =
        document.getElementById("hero-report");

    const trackButton =
        document.getElementById("hero-track");


    // Visitor is not logged in

    if (!user) {

        navButton.textContent = "Sign In";

        navButton.href = "login.html";

        reportButton.href = "login.html";

        trackButton.href = "login.html";

        return;

    }


    // Student navigation

    if (user.role === "student") {

        navButton.textContent = "My Dashboard";

        navButton.href = "student-dashboard.html";

        reportButton.href = "report-issue.html";

        trackButton.href = "my-issues.html";

    }


    // Administrator navigation

    else if (user.role === "admin") {

        navButton.textContent = "Admin Dashboard";

        navButton.href = "admin-dashboard.html";

        reportButton.href = "all-issues.html";

        reportButton.innerHTML = `
            <i class="fa-solid fa-list"></i>
            Manage Issues
        `;

        trackButton.href = "statistics.html";

        trackButton.innerHTML = `
            View Statistics
            <i class="fa-solid fa-chart-column"></i>
        `;

    }
}