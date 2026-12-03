// GLOBAL BROWSER FAVICON
const favicon = document.createElement("link");
favicon.rel = "icon";
favicon.type = "image/webp";
favicon.href = new URL("./images/logo.webp", document.baseURI).href;
document.head.appendChild(favicon);

(() => {
  const NAVIGATION_FILE = "navigation.json";

  async function buildNavigation() {
    const mount = document.querySelector("[data-site-navigation]");
    if (!mount) return;

    try {
      const response = await fetch(NAVIGATION_FILE);

      if (!response.ok) {
        throw new Error("Could not load navigation.json");
      }

      const config = await response.json();
      const currentPage = window.location.pathname.split("/").pop() || "index.html";

      const link = (item, className = "") => {
        const external = item.external
          ? ' target="_blank" rel="noopener noreferrer"'
          : "";

        const active = item.url === currentPage
          ? ' aria-current="page"'
          : "";

        return `
          <a class="${className}" href="${item.url}"${external}${active}>
            <span>${item.label}</span>
            ${item.external ? '<span class="nav-external-mark" aria-hidden="true">↗</span>' : ""}
          </a>
        `;
      };

      const desktopItems = config.navigation.map((item, index) => {
        if (item.type === "dropdown") {
          const active = item.items.some(sub => sub.url === currentPage);

          return `
            <div class="nav-dropdown${active ? " is-active" : ""}">
              <button
                class="nav-dropdown-toggle"
                type="button"
                aria-expanded="false"
                aria-haspopup="true"
              >
                <span>${item.label}</span>
                <span class="nav-chevron" aria-hidden="true">+</span>
              </button>

              <div class="nav-dropdown-menu">
                <span class="dropdown-kicker">TAKE A LOOK</span>
                ${item.items.map(sub =>
                  link(sub, "nav-dropdown-link")
                ).join("")}
              </div>
            </div>
          `;
        }

        const specialClass = item.label.toLowerCase() === "listen"
          ? " nav-link-listen"
          : item.external
            ? " nav-link-social"
            : "";

        return link(item, `nav-link${specialClass}`);
      }).join("");

      const mobileItems = config.navigation.map(item => {
        if (item.type === "dropdown") {
          const active = item.items.some(sub => sub.url === currentPage);

          return `
            <div class="mobile-nav-group">
              <span class="mobile-nav-heading${active ? " is-active" : ""}">
                ${item.label}
              </span>
              ${item.items.map(sub =>
                link(sub, "mobile-nav-link")
              ).join("")}
            </div>
          `;
        }

        const specialClass = item.label.toLowerCase() === "listen"
          ? " mobile-nav-listen"
          : "";

        return link(item, `mobile-nav-link${specialClass}`);
      }).join("");

      mount.innerHTML = `
        <header class="site-header">
          <a class="site-brand" href="${config.brand.url}" aria-label="${config.brand.alt}">
            <img src="${config.brand.logo}" alt="${config.brand.alt}">
          </a>

          <nav class="desktop-nav" aria-label="Main navigation">
            ${desktopItems}
          </nav>

          <button
            class="mobile-nav-toggle"
            type="button"
            aria-label="Open navigation"
            aria-expanded="false"
          >
            <span></span>
            <span></span>
          </button>
        </header>

        <div class="mobile-nav-panel" aria-hidden="true">
          <div class="mobile-nav-panel-inner">
            <div class="mobile-nav-kicker">DANCE &amp; STUFF / EXPLORE</div>
            ${mobileItems}
            <div class="mobile-nav-footer">
              <span>AN ONGOING CONVERSATION.</span>
              <span>✳</span>
            </div>
          </div>
        </div>
      `;

      initializeNavigation(mount);

    } catch (error) {
      console.error("Navigation error:", error);
    }
  }

  function initializeNavigation(mount) {
    const header = mount.querySelector(".site-header");
    const toggle = mount.querySelector(".mobile-nav-toggle");
    const panel = mount.querySelector(".mobile-nav-panel");
    const dropdowns = mount.querySelectorAll(".nav-dropdown");

    function closeDropdowns(except = null) {
      dropdowns.forEach(dropdown => {
        if (dropdown === except) return;

        dropdown.classList.remove("dropdown-open");

        const button = dropdown.querySelector(".nav-dropdown-toggle");
        button.setAttribute("aria-expanded", "false");
      });
    }

    dropdowns.forEach(dropdown => {
      const button = dropdown.querySelector(".nav-dropdown-toggle");

      button.addEventListener("click", event => {
        event.stopPropagation();

        const isOpen = dropdown.classList.contains("dropdown-open");
        closeDropdowns();

        if (!isOpen) {
          dropdown.classList.add("dropdown-open");
          button.setAttribute("aria-expanded", "true");
        }
      });

      dropdown.addEventListener("mouseenter", () => {
        if (window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
          closeDropdowns(dropdown);
          dropdown.classList.add("dropdown-open");
          button.setAttribute("aria-expanded", "true");
        }
      });

      dropdown.addEventListener("mouseleave", () => {
        if (window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
          dropdown.classList.remove("dropdown-open");
          button.setAttribute("aria-expanded", "false");
        }
      });
    });

    document.addEventListener("click", event => {
      if (!mount.contains(event.target)) {
        closeDropdowns();
      } else if (!event.target.closest(".nav-dropdown")) {
        closeDropdowns();
      }
    });

    function closeMobileMenu() {
      header.classList.remove("mobile-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      panel.setAttribute("aria-hidden", "true");
      document.body.classList.remove("navigation-open");
    }

    toggle.addEventListener("click", () => {
      const isOpen = header.classList.contains("mobile-open");

      if (isOpen) {
        closeMobileMenu();
      } else {
        closeDropdowns();
        header.classList.add("mobile-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close navigation");
        panel.setAttribute("aria-hidden", "false");
        document.body.classList.add("navigation-open");
      }
    });

    panel.querySelectorAll("a").forEach(anchor => {
      anchor.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeDropdowns();

        if (header.classList.contains("mobile-open")) {
          closeMobileMenu();
          toggle.focus();
        }
      }
    });

    document.addEventListener("click", event => {
      if (
        header.classList.contains("mobile-open") &&
        !mount.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        closeMobileMenu();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", buildNavigation);
})();
