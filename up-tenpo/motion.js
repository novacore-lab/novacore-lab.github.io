(() => {
  const preferences = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [...document.querySelectorAll("[data-reveal]")];
  const progress = document.querySelector(".scroll-indicator");
  const motionToggle = document.querySelector(".hero-motion-toggle");
  const hero = motionToggle?.closest(".hero");
  const heroScene = hero?.querySelector(".hero-scene");
  const statement = document.querySelector("[data-scroll-statement]");
  let observer;
  let frame = 0;

  function updateScrollMotion() {
    frame = 0;
    const viewport = window.innerHeight;
    if (progress) {
      const scrollable = document.documentElement.scrollHeight - viewport;
      const portion = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progress.style.setProperty("--page-progress", String(portion));
    }
    if (statement) {
      const { top } = statement.getBoundingClientRect();
      const portion = Math.min(1, Math.max(0, (viewport * 0.87 - top) / (viewport * 0.48)));
      statement.style.setProperty("--statement-progress", String(portion));
    }
    if (heroScene && hero.classList.contains("is-scene-visible") && !hero.classList.contains("is-motion-paused")) {
      const maximumOffset = heroScene.clientHeight * 0.065;
      const offset = Math.min(maximumOffset, Math.max(0, window.scrollY) * 0.12);
      hero.style.setProperty("--hero-scene-offset", `${offset}px`);
    }
  }

  function queueProgress() {
    if (!frame) frame = window.requestAnimationFrame(updateScrollMotion);
  }

  if (hero) {
    function updateHeroMotion() {
      motionToggle.hidden = preferences.matches;
      hero.classList.toggle("hero-motion-ready", !preferences.matches);
    }
    motionToggle.addEventListener("click", () => {
      const paused = hero.classList.toggle("is-motion-paused");
      motionToggle.textContent = paused ? "写真の動きを再開する" : "写真の動きを止める";
      if (!paused) queueProgress();
    });
    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        hero.classList.toggle("is-scene-visible", entry.isIntersecting);
        if (entry.isIntersecting && !preferences.matches) queueProgress();
      });
      heroObserver.observe(hero);
    } else {
      hero.classList.add("is-scene-visible");
    }
    preferences.addEventListener("change", updateHeroMotion);
    updateHeroMotion();
  }

  function showSection(section) {
    section.classList.remove("reveal-pending");
    section.classList.add("is-revealed");
    observer?.unobserve(section);
  }

  function start() {
    if (preferences.matches) return;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) showSection(entry.target);
        }
      }, { rootMargin: "0px 0px -12px", threshold: 0 });
      const viewportHeight = window.innerHeight;
      for (const section of sections) {
        if (section.getBoundingClientRect().top < viewportHeight || section.classList.contains("is-revealed")) continue;
        section.classList.add("reveal-pending");
        observer.observe(section);
      }
    }
    if (progress || statement || hero) {
      window.addEventListener("scroll", queueProgress, { passive: true });
      window.addEventListener("resize", queueProgress);
      queueProgress();
    }
  }

  function stop() {
    observer?.disconnect();
    observer = undefined;
    for (const section of sections) section.classList.remove("reveal-pending");
    window.removeEventListener("scroll", queueProgress);
    window.removeEventListener("resize", queueProgress);
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    progress?.style.removeProperty("--page-progress");
    statement?.style.removeProperty("--statement-progress");
    hero?.style.removeProperty("--hero-scene-offset");
  }

  document.addEventListener("focusin", (event) => {
    const section = event.target.closest(".reveal-pending");
    if (section) showSection(section);
  });
  preferences.addEventListener("change", () => {
    if (preferences.matches) stop();
    else start();
  });
  start();
})();
