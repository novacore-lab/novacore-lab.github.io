(() => {
  const preview = document.querySelector(".menu-preview");
  if (!preview || typeof preview.showModal !== "function") return;

  const title = preview.querySelector("h2");
  const image = preview.querySelector("img");

  for (const link of document.querySelectorAll("[data-menu-preview]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const card = link.closest(".line-case");
      title.textContent = card.querySelector("h4").textContent;
      image.alt = card.querySelector(".line-case-art").alt;
      image.src = link.href;
      preview.showModal();
      event.preventDefault();
    });
  }
})();
