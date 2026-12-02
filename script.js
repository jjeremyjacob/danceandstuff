document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileMenu.classList.toggle("is-open", !isOpen);
      mobileMenu.setAttribute("aria-hidden", String(isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileMenu.classList.remove("is-open");
        mobileMenu.setAttribute("aria-hidden", "true");
      });
    });
  }

  /*
    ARCHIVE DATA

    The original episode and archive entries need to be brought
    over from the existing site. Add them here without changing
    the layout or the rest of this file.

    Example:

    {
      title: "Episode title",
      date: "2026-12-01",
      description: "A short description.",
      url: "https://example.com/episode"
    }
  */

  const episodes = [];

  const episodeList = document.querySelector("#episode-list");

  if (episodeList && episodes.length > 0) {
    episodeList.innerHTML = "";

    episodes.forEach(episode => {
      const row = document.createElement("article");
      row.className = "episode-row";

      const date = document.createElement("span");
      date.className = "episode-date";
      date.textContent = episode.date || "";

      const details = document.createElement("div");

      const title = document.createElement("h4");
      title.textContent = episode.title || "Untitled episode";
      details.appendChild(title);

      if (episode.description) {
        const description = document.createElement("p");
        description.textContent = episode.description;
        details.appendChild(description);
      }

      row.appendChild(date);
      row.appendChild(details);

      if (episode.url) {
        const link = document.createElement("a");
        link.href = episode.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", `Listen to ${episode.title || "episode"}`);
        link.textContent = "↗";
        row.appendChild(link);
      }

      episodeList.appendChild(row);
    });
  }

  // Subtle reveal as sections enter the viewport.
  const revealItems = document.querySelectorAll(
    ".archive-card, .episode-feature, .about-section, .quote-section"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealItems.forEach(item => {
      item.classList.add("reveal");
      observer.observe(item);
    });
  }
});