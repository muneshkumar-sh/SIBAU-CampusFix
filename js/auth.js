// SIBAU CampusFix - Authentication

const USER_KEY = "campusfix_user";

const USERS = [
    {
        username: "yougesh",
        password: "yougesh123",
        name: "Yougesh Kumar",
        role: "student",
        program: "BS Software Engineering"
    },
    {
        username: "munesh",
        password: "munesh123",
        name: "Munesh Kumar",
        role: "student",
        program: "BS Software Engineering"
    },
    {
        username: "admin",
        password: "admin123",
        name: "Facilities Office",
        role: "admin"
    }
];

function readSession(storage) {
    try {
        const saved = JSON.parse(storage.getItem(USER_KEY));

        if (!saved) return null;

        const user = USERS.find(u =>
            u.username === saved.username &&
            u.role === saved.role
        );

        if (!user) {
            storage.removeItem(USER_KEY);
            return null;
        }

        return {
            username: user.username,
            name: user.name,
            role: user.role,
            program: user.program
        };

    } catch (error) {
        try {
            storage.removeItem(USER_KEY);
        } catch (ignored) {}

        return null;
    }
}

function getLoggedInUser() {
    return readSession(sessionStorage) ||
           readSession(localStorage);
}

function saveSession(user, remember) {
    const session = {
        username: user.username,
        name: user.name,
        role: user.role,
        program: user.program
    };

    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);

    const storage = remember ? localStorage : sessionStorage;

    storage.setItem(USER_KEY, JSON.stringify(session));
}

function logout() {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);

    window.location.href = "login.html";
}

function requireLogin(role) {
    const user = getLoggedInUser();

    if (!user) {
        window.location.href = "login.html";
        return null;
    }

    if (user.role !== role) {
        window.location.href = user.role === "admin"
            ? "admin-dashboard.html"
            : "student-dashboard.html";

        return null;
    }

    showUserInTopbar(user);
    setupLogoutLinks();
    setupTopbar(user);

    return user;
}

function showUserInTopbar(user) {
    const nameBox = document.getElementById("user-name");
    const roleBox = document.getElementById("user-role");
    const avatar = document.getElementById("user-avatar");

    if (nameBox) {
        nameBox.textContent = user.name;
    }

    if (roleBox) {
        roleBox.textContent = user.role === "admin"
            ? "Administrator"
            : (user.program || "Student");
    }

    if (avatar) {
        const parts = user.name.split(" ");
        let initials = parts[0][0];

        if (parts.length > 1) {
            initials += parts[1][0];
        }

        avatar.textContent = initials.toUpperCase();
    }
}

function setupLogoutLinks() {
    const links = document.querySelectorAll(".logout-link");

    links.forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            logout();
        });
    });
}

function setupTopbar(user) {
    const listPage = user.role === "admin"
        ? "all-issues.html"
        : "my-issues.html";

    const searchBox = document.querySelector(
        ".topbar .search-box input"
    );

    if (searchBox) {
        searchBox.addEventListener("keydown", function (event) {
            if (
                event.key === "Enter" &&
                searchBox.value.trim() !== ""
            ) {
                window.location.href =
                    listPage + "?q=" +
                    encodeURIComponent(searchBox.value.trim());
            }
        });
    }

    const bell = document.querySelector(".topbar .bell");

    if (bell) {
        bell.href = user.role === "admin"
            ? "all-issues.html?status=Reported"
            : "my-issues.html";

        bell.title = user.role === "admin"
            ? "New reports"
            : "My issues";
    }
}

const loginForm = document.getElementById("login-form");

if (loginForm) {

    const current = getLoggedInUser();

    if (current) {
        window.location.href = current.role === "admin"
            ? "admin-dashboard.html"
            : "student-dashboard.html";
    }

    const forgotLink = document.getElementById("forgot-link");

    if (forgotLink) {
        forgotLink.addEventListener("click", function (event) {
            event.preventDefault();

            alert(
                "Please contact the IT Office (Admin Block) " +
                "to reset your SIBAU password.\n\n" +
                "For this demo, use the accounts shown below the form."
            );
        });
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const username = document.getElementById("username")
            .value.trim().toLowerCase();

        const password = document.getElementById("password").value;

        const role = document.querySelector(
            'input[name="role"]:checked'
        ).value;

        const errorBox = document.getElementById("login-error");

        const user = USERS.find(function (u) {
            return u.username === username &&
                   u.password === password;
        });

        if (!user) {
            errorBox.textContent =
                "Wrong username or password. Please try again.";

            errorBox.style.display = "block";
            return;
        }

        if (user.role !== role) {
            errorBox.textContent =
                "This is not a " +
                (role === "admin" ? "admin" : "student") +
                " account. Please choose the correct role.";

            errorBox.style.display = "block";
            return;
        }

        try {
            const remember = document.getElementById("remember").checked;

            saveSession(user, remember);

        } catch (error) {
            errorBox.textContent =
                "Could not save your login. Please enable " +
                "browser storage and try again.";

            errorBox.style.display = "block";
            return;
        }

        window.location.href = user.role === "admin"
            ? "admin-dashboard.html"
            : "student-dashboard.html";
    });
}