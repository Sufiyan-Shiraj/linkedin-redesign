/* Shared helpers: escaping, formatting, focus trapping, narrative trigger emitter, toasts */
(function () {
  "use strict";

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatNumber(n) {
    const num = Number(n) || 0;
    return num.toLocaleString("en-US");
  }

  function formatRichText(raw) {
    const escaped = esc(raw);
    return escaped
      .replace(/(^|\s)(#[A-Za-z0-9_]+)/g, '$1<button type="button" class="vl-hashtag" data-action="search-tag" data-tag="$2">$2</button>')
      .replace(/\n/g, "<br>");
  }

  function totalReactions(reactions) {
    if (!reactions) return 0;
    return Object.values(reactions).reduce((sum, v) => sum + (Number(v) || 0), 0);
  }

  function topReactionTypes(reactions, limit = 3) {
    if (!reactions) return ["like"];
    const entries = Object.entries(reactions)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
    return entries.length ? entries.slice(0, limit).map(([k]) => k) : [];
  }

  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatTimeNow() {
    const d = new Date();
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  function formatDateShort() {
    const d = new Date();
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  let toastTimer = null;
  function showToast(message, actionLabel, onAction) {
    const region = document.getElementById("vl-toast-region");
    if (!region) return;
    region.innerHTML = "";
    const toast = document.createElement("div");
    toast.className = "vl-toast";
    toast.innerHTML = `<span class="vl-toast__text">${esc(message)}</span>`;
    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vl-toast__action";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        onAction();
        toast.remove();
      });
      toast.appendChild(btn);
    }
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "vl-icon-btn vl-toast__close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = window.VL_ICONS.close;
    closeBtn.addEventListener("click", () => toast.remove());
    toast.appendChild(closeBtn);
    region.appendChild(toast);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 200);
    }, 3800);
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusables = getFocusable(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.readAsDataURL(file);
    });
  }

  /* Configurable ARG trigger hook: inert by default; listeners attach via window.addEventListener("vanta:linkedin-trigger", ...) */
  function emitNarrativeTriggers(triggers, context) {
    if (!Array.isArray(triggers) || !triggers.length) return;
    triggers.forEach((trigger) => {
      window.dispatchEvent(
        new CustomEvent("vanta:linkedin-trigger", {
          detail: { trigger, context, timestamp: Date.now() }
        })
      );
    });
  }

  function sanitizeRichHtml(html) {
    // Allow only <strong> and plain text for seeded notification templates
    return String(html || "")
      .replace(/<(?!\/?strong\b)[^>]*>/gi, "");
  }

  function matchQuery(text, query) {
    if (!query) return true;
    return String(text || "").toLowerCase().includes(String(query).trim().toLowerCase());
  }

  window.VL_UTILS = {
    esc,
    formatNumber,
    formatRichText,
    totalReactions,
    topReactionTypes,
    uid,
    formatTimeNow,
    formatDateShort,
    showToast,
    getFocusable,
    trapFocus,
    readFileAsDataUrl,
    emitNarrativeTriggers,
    sanitizeRichHtml,
    matchQuery
  };
})();
