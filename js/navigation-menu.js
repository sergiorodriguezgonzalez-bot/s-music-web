const MENU_TOGGLE = document.querySelector(".menu-toggle");
const MAIN_NAVIGATION = document.querySelector(".main-nav");
const NAVIGATION_LINKS = MAIN_NAVIGATION.querySelectorAll("a");

function setMenuState(isOpen) {
    MENU_TOGGLE.setAttribute("aria-expanded", String(isOpen));
    MENU_TOGGLE.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    MENU_TOGGLE.querySelector(".material-symbols-outlined").textContent = isOpen ? "close" : "menu";
    MAIN_NAVIGATION.classList.toggle("is-open", isOpen);
}

MENU_TOGGLE.addEventListener("click", () => {
    const isOpen = MENU_TOGGLE.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
});

NAVIGATION_LINKS.forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        setMenuState(false);
    }
});
