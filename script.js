/* =====================================================================
   SCRIPT.JS  –  Portfolio interactivity
   Sections:
     1. Setup (enable JS-only styles)
     2. Theme toggle (light / dark, saved in localStorage)
     3. Mobile menu (hamburger)
     4. Navbar shadow on scroll
     5. Smooth scrolling for #links
     6. Active navigation tracking (scroll-spy)
     7. Section reveal animations
     8. Skill category tabs
     9. Skill icon fallback (if an icon image fails to load)
    10. Contact form (Web3Forms – same endpoint & key as before)
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- 1. SETUP ---------- */
  document.documentElement.classList.add("js"); // enables .reveal hidden state

  const body = document.body;
  const navbar = document.getElementById("navbar");
  const navMenu = document.getElementById("navMenu");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.querySelectorAll(".nav-link");
  const themeToggle = document.getElementById("themeToggle");

  /* ---------- 2. THEME TOGGLE ---------- */
  // Same storage key as the old site: localStorage "theme" = "light" | "dark"
  const savedTheme = localStorage.getItem("theme") || "dark";
  if (savedTheme === "light") body.setAttribute("data-theme", "light");

  themeToggle.addEventListener("click", () => {
    const isLight = body.getAttribute("data-theme") === "light";
    if (isLight) {
      body.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      body.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isLight ? "#030B18" : "#EEF3FA");
  });

  /* ---------- 3. MOBILE MENU ---------- */
  const closeMenu = () => {
    navMenu.classList.remove("active");
    hamburger.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
  };
  hamburger.addEventListener("click", () => {
    const open = navMenu.classList.toggle("active");
    hamburger.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- 4. NAVBAR SHADOW ON SCROLL ---------- */
  const onScrollNavbar = () => navbar.classList.toggle("is-scrolled", window.scrollY > 20);

  /* ---------- 5. SMOOTH SCROLLING ---------- */
  // CSS (html{scroll-behavior:smooth} + scroll-margin-top) does the animation; JS just updates active state & closes menu.
  let lockSpy = false; // pause scroll-spy briefly after a click so the clicked link stays active
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") { e.preventDefault(); return; } // placeholder links do nothing
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", href);
      closeMenu();
      if (a.classList.contains("nav-link")) {
        setActive(href.slice(1));
        lockSpy = true;
        setTimeout(() => (lockSpy = false), 900);
      }
    });
  });

  /* ---------- 6. ACTIVE NAVIGATION TRACKING ---------- */
  const spyIds = Array.from(navLinks).map((l) => l.getAttribute("href").slice(1));
  const spySections = spyIds.map((id) => document.getElementById(id)).filter(Boolean);

  function setActive(id) {
    navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
  }

  function spy() {
    if (lockSpy) return;
    const line = window.innerHeight * 0.35;               // reading line
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) return setActive("contact");
    if (window.scrollY < 80) return setActive("home");
    // pick the section whose top is closest above the reading line (or currently crossing it)
    let best = null, bestTop = -Infinity;
    spySections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line * 0.6 && r.top > bestTop) { best = sec; bestTop = r.top; }
    });
    if (best) setActive(best.id);
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollNavbar(); spy(); ticking = false; });
  }, { passive: true });
  onScrollNavbar(); spy();

  /* ---------- 7. SECTION REVEAL ANIMATIONS ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- 8. SKILL CATEGORY TABS ---------- */
  // Button  data-tab="x"  ⇄  Panel  data-panel="x"   (add new ones in HTML only)
  const tabs = Array.from(document.querySelectorAll(".skill-tab"));
  const panels = document.querySelectorAll(".skill-panel");

  function openTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => p.classList.toggle("active", p.dataset.panel === tab.dataset.tab));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => openTab(tab));
    tab.addEventListener("keydown", (e) => {            // arrow-key navigation
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus(); openTab(next);
    });
  });
  const startTab = tabs.find((t) => t.classList.contains("active")) || tabs[0];
  if (startTab) openTab(startTab);

  /* ---------- 9. SKILL ICON FALLBACK ---------- */
  // If a CDN icon fails (offline etc.), show a neat code icon instead of a broken image.
  const iconFallback = (img) => {
    const i = document.createElement("i");
    i.className = "fas fa-code";
    i.style.cssText = "font-size:30px;color:var(--accent)";
    img.replaceWith(i);
  };
  document.querySelectorAll(".skill-card img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0) return iconFallback(img);   // already failed
    img.addEventListener("error", () => iconFallback(img), { once: true });
  });

  /* ---------- 10. CONTACT FORM (Web3Forms) ---------- */
  const form = document.getElementById("contactForm");
  const sendBtn = document.getElementById("sendBtn");
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4500);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const label = sendBtn.querySelector("span");
      const original = label.textContent;
      sendBtn.disabled = true; label.textContent = "Sending...";

      try {
        const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: formData });
        if (response.ok) {
          showToast("✅ Thank you! Your message has been sent successfully.");
          form.reset();
        } else {
          showToast("❌ Oops! Something went wrong. Please try again.");
        }
      } catch (err) {
        showToast("⚠️ Network error. Please check your internet and try again.");
      } finally {
        sendBtn.disabled = false; label.textContent = original;
      }
    });
  }
});