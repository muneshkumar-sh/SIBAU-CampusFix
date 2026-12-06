document.querySelectorAll(".nav-toggle").forEach(function (button) {
    const container = button.closest(".navbar, .sidebar");
    const menu = container && container.querySelector(".nav-links, .menu");
    const icon = button.querySelector("i");

    if (!container || !menu || !icon) {
        console.error("Navigation toggle is missing its menu or icon.");
        return;
    }

    function setMenuOpen(isOpen) {
        container.classList.toggle("menu-open", isOpen);
        button.setAttribute("aria-expanded", String(isOpen));
        button.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
        icon.classList.toggle("fa-bars", !isOpen);
        icon.classList.toggle("fa-xmark", isOpen);
    }

    button.addEventListener("click", function () {
        setMenuOpen(button.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", function (event) {
        if (event.target instanceof Element && event.target.closest("a")) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("click", function (event) {
        if (
            button.getAttribute("aria-expanded") === "true" &&
            !container.contains(event.target)
        ) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            button.getAttribute("aria-expanded") === "true"
        ) {
            setMenuOpen(false);
            button.focus();
        }
    });
});
