(() => {
  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("site-navigation");
  if (!toggle || !navigation) return;

  const header = toggle.closest(".header");
  if (!header) return;

  const mobile = window.matchMedia("(max-width: 1000px)");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    navigation.hidden = mobile.matches && !open;
  }

  function updateLayout() {
    const focused = document.activeElement;
    toggle.hidden = !mobile.matches;
    if (mobile.matches && navigation.contains(focused)) toggle.focus();
    setOpen(false);
    if (!mobile.matches && focused === toggle) navigation.querySelector("a")?.focus();
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  navigation.addEventListener("click", (event) => {
    if (!isOpen() || !event.target.closest("a")) return;
    toggle.focus({ preventScroll: true });
    setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (!isOpen() || header.contains(event.target)) return;
    setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    toggle.focus();
  });

  header.classList.add("menu-ready");
  mobile.addEventListener("change", updateLayout);
  updateLayout();
})();
