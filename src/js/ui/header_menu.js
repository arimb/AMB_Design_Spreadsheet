// Phones: the header buttons (hidden at <= 600 px, see main.css) open from a ☰ button at the top right.
document.addEventListener("DOMContentLoaded", function () {
    const header = document.querySelector("header"), buttons = header && header.querySelector("div.header-left");
    if (!buttons) return;
    buttons.id = buttons.id || "header-menu";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "header-button menu-toggle";
    toggle.textContent = "☰";
    toggle.setAttribute("aria-label", "Menu");
    toggle.setAttribute("aria-controls", buttons.id);
    toggle.setAttribute("aria-expanded", "false");
    header.appendChild(toggle);

    const setOpen = open => {
        header.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!header.classList.contains("menu-open")));
    document.addEventListener("click", e => { if (!header.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
});
