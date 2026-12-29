(() => {
  const VALID = new Set([
    "landing",
    "exhibitions",
    "contact",
    "cv",
    "exhibition-le-vide",
    "exhibition-little-nightmares",
    "exhibition-lost-connection",
    "exhibition-crack",
    "exhibition-mobility",
    "exhibition-xiang-jian",
    "exhibition-a-moment",
    "exhibition-art-fine-thank-you",
    "exhibition-pandemic-dystopia",
    "projects",
    "project-2026-k-art",
  ]);

  const landing = document.querySelector("[data-landing]");
  const nameTrigger = document.getElementById("nameTrigger");
  const primaryNav = document.querySelector("[data-primary-nav]");
  const pages = Array.from(document.querySelectorAll(".page[data-page]"));
  const pageLinks = document.querySelectorAll("[data-page-link]");

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  function resetLanding() {
    if (!landing || !primaryNav || !nameTrigger) return;
    landing.classList.remove("is-open");
    primaryNav.hidden = true;
    nameTrigger.setAttribute("aria-expanded", "false");
  }

  function openMenu() {
    if (!landing || !primaryNav || !nameTrigger) return;
    landing.classList.add("is-open");
    primaryNav.hidden = false;
    nameTrigger.setAttribute("aria-expanded", "true");
  }

  function toggleMenu() {
    if (!landing || !primaryNav || !nameTrigger) return;
    const open = landing.classList.toggle("is-open");
    primaryNav.hidden = !open;
    nameTrigger.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function showPage(page) {
    const target = VALID.has(page) ? page : "landing";

    pages.forEach((el) => {
      const id = el.dataset.page;
      const match = id === target;
      el.hidden = !match;
      el.classList.toggle("is-active", match);
      el.setAttribute("aria-hidden", match ? "false" : "true");
    });

    if (target === "landing") {
      resetLanding();
    }

    window.scrollTo({ top: 0 });
  }

  function applyFromHash() {
    let page = (location.hash || "").replace("#", "").trim();
    if (!page || !VALID.has(page)) page = "landing";
    showPage(page);
  }

  function navigate(page) {
    const target = VALID.has(page) ? page : "landing";
    const nextHash = target === "landing" ? "#landing" : `#${target}`;
    if (location.hash === nextHash) {
      showPage(target);
      return;
    }
    location.hash = nextHash;
  }

  if (nameTrigger && landing && primaryNav) {
    nameTrigger.addEventListener("click", () => {
      if (!landing.classList.contains("is-open")) {
        openMenu();
        return;
      }
      toggleMenu();
    });

    nameTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        nameTrigger.click();
      }
    });
  }

  pageLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      if (!page) return;
      navigate(page);
    });
  });

  window.addEventListener("hashchange", applyFromHash);

  const CONTACT_EMAIL = "ming0ya@naver.com";

  const copyEmailBtn = document.querySelector("[data-copy-email]");
  const copyHint = document.querySelector("[data-copy-hint]");
  let copyHintTimer = 0;
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        if (copyHint) {
          copyHint.hidden = false;
          copyHint.textContent = "복사되었습니다.";
          window.clearTimeout(copyHintTimer);
          copyHintTimer = window.setTimeout(() => {
            copyHint.hidden = true;
            copyHint.textContent = "";
          }, 2200);
        }
      } catch {
        window.prompt("이 주소를 복사하세요:", CONTACT_EMAIL);
      }
    });
  }

  /* Exhibition images: resolve against page URL, retry .JPG / ./ path, then fallback */
  document.querySelectorAll(".ex-poster img, .ex-view__fig img").forEach((img) => {
    const originalRel = img.getAttribute("src") || "";
    if (originalRel && !/^https?:\/\//i.test(originalRel)) {
      try {
        img.src = new URL(originalRel, document.baseURI).href;
      } catch (_) {
        /* keep attribute as-is */
      }
    }

    img.addEventListener("error", function onErr() {
      if (!img.dataset.exTryUpper && /\.jpe?g$/i.test(originalRel)) {
        img.dataset.exTryUpper = "1";
        const altRel = originalRel.replace(/\.(jpe?g|JPE?G)$/i, ".JPG");
        try {
          img.src = new URL(altRel, document.baseURI).href;
        } catch (_) {
          img.setAttribute("src", altRel);
        }
        return;
      }
      if (!img.dataset.exTryDot && originalRel && !originalRel.startsWith("./")) {
        img.dataset.exTryDot = "1";
        try {
          img.src = new URL("./" + originalRel, document.baseURI).href;
        } catch (_) {}
        return;
      }

      this.removeEventListener("error", onErr);
      const shown = img.src || originalRel;
      const box = document.createElement("div");
      box.className = "ex-img-fallback";
      box.innerHTML =
        '<p class="ex-img-fallback__title">이미지를 불러올 수 없습니다</p>' +
        '<p class="ex-img-fallback__path">요청한 경로: <code></code></p>' +
        '<p class="ex-img-fallback__hint">' +
        "<strong>index.html</strong>과 같은 폴더(HOME)에 해당 전시 이미지 파일이 있어야 합니다.<br />" +
        "예: 팬데믹 <code>8-7.jpg</code>·<code>8-1.jpg</code>~<code>8-6.jpg</code>, Le Vide <code>1-1.jpg</code>·<code>1-2.jpg</code>~<code>1-8.jpg</code>·<code>1-11.jpg</code>·<code>1-12.jpg</code>, Little Nightmares <code>2-1.jpg</code>·<code>2-2.jpg</code>~<code>2-18.jpg</code>, 404 <code>3-1.png</code>·<code>3-2.JPG</code>, Crack <code>9-1.png</code>·<code>9-2.jpg</code>~<code>9-10.jpg</code>, Mobility <code>4-1.jpg</code>·<code>4-2.jpg</code>·<code>4-3.jpg</code>·<code>4-5.jpg</code>·<code>4-6.jpg</code>, 相見 <code>5-1.png</code>·<code>5-2.jpg</code>~<code>5-5.jpg</code>, A Moment <code>6-1.jpg</code>·<code>6-2.jpg</code>~<code>6-6.jpg</code>, ART FINE <code>7-1.jpg</code>·<code>7-2.jpg</code>~<code>7-3.jpg</code> 등.<br />" +
        "VS Code는 <strong>HOME 폴더</strong>를 연 뒤 Live Server로 여세요 (상위 폴더만 열면 경로가 어긋날 수 있습니다)." +
        "</p>";
      const pathCode = box.querySelector(".ex-img-fallback__path code");
      if (pathCode) pathCode.textContent = shown;
      this.replaceWith(box);
    });
  });

  applyFromHash();
})();
