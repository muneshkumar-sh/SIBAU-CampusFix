// ==========================================
// SIBAU CampusFix - filters.js
// Search, filter and sort for issue lists.
// Used by My Issues (student) and All Issues (admin).
// ==========================================

// options = { search, status, category, location, priority, sort }
// empty value ("") means "all"
function filterIssues(issues, options) {
    const search = (options.search || "").trim().toLowerCase();

    let result = issues.filter(function (issue) {
        // search in ID, title, category, location, room and reporter name
        if (search !== "") {
            const text = [issue.id, issue.title, issue.category, issue.location, issue.room, issue.reporterName]
                .join(" ")
                .toLowerCase();
            if (!text.includes(search)) {
                return false;
            }
        }

        if (options.status && issue.status !== options.status) return false;
        if (options.category && issue.category !== options.category) return false;
        if (options.location && issue.location !== options.location) return false;
        if (options.priority && issue.priority !== options.priority) return false;

        return true;
    });

    return sortIssues(result, options.sort || "newest");
}


function sortIssues(issues, sortBy) {
    const priorityOrder = { "High": 1, "Medium": 2, "Low": 3 };
    const list = issues.slice();

    list.sort(function (a, b) {
        if (sortBy === "oldest") {
            return new Date(a.createdAt) - new Date(b.createdAt);
        }
        if (sortBy === "priority") {
            // High first, then newest inside the same priority
            const diff = priorityOrder[a.priority] - priorityOrder[b.priority];
            return diff !== 0 ? diff : new Date(b.createdAt) - new Date(a.createdAt);
        }
        if (sortBy === "status") {
            return STATUS_STEPS.indexOf(a.status) - STATUS_STEPS.indexOf(b.status);
        }
        // default: newest first
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return list;
}


// read the current values of the filter inputs on the page
// (inputs that don't exist on a page are skipped)
function readFilters() {
    function value(id) {
        const box = document.getElementById(id);
        return box ? box.value : "";
    }

    return {
        search: value("search-input"),
        status: value("status-filter"),
        category: value("category-filter"),
        location: value("location-filter"),
        priority: value("priority-filter"),
        sort: value("sort-select")
    };
}

// run "callback" every time any filter changes
function onFiltersChange(callback) {
    ["search-input", "status-filter", "category-filter", "location-filter", "priority-filter", "sort-select"]
        .forEach(function (id) {
            const box = document.getElementById(id);
            if (box) {
                box.addEventListener("input", callback);
                box.addEventListener("change", callback);
            }
        });

    const clearButton = document.getElementById("clear-filters");
    if (clearButton) {
        clearButton.addEventListener("click", function () {
            document.querySelectorAll(".filter-bar input, .filter-bar select").forEach(function (box) {
                box.value = box.tagName === "SELECT" ? box.options[0].value : "";
            });
            callback();
        });
    }
}
