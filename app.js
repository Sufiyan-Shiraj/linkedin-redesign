/* Application controller: hash router, event delegation, modals, popovers, search, puzzle game, persistence */
(function () {
  "use strict";

  const { esc, showToast, trapFocus, readFileAsDataUrl, matchQuery } = window.VL_UTILS;
  const ICONS = window.VL_ICONS;
  const COMP = window.VL_COMP;
  const VIEWS = window.VL_VIEWS;
  const store = window.VL_STORE;

  const RD_PREFS_KEY = "vl_redesign_prefs_v1";
  const rdPrefs = loadRdPrefs();

  function loadRdPrefs() {
    try {
      const raw = localStorage.getItem(RD_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          designMode: parsed.designMode === "classic" ? "classic" : "redesign",
          theme: parsed.theme === "dark" ? "dark" : "light",
          focusMode: Boolean(parsed.focusMode),
          conceptBarHidden: Boolean(parsed.conceptBarHidden)
        };
      }
    } catch (e) {}
    return { designMode: "redesign", theme: "light", focusMode: false, conceptBarHidden: false };
  }

  function saveRdPrefs() {
    try {
      localStorage.setItem(RD_PREFS_KEY, JSON.stringify(rdPrefs));
    } catch (e) {}
  }

  function applyRdAttrs() {
    const root = document.getElementById("vanta-linkedin-root");
    document.documentElement.setAttribute("data-design", rdPrefs.designMode);
    document.documentElement.setAttribute("data-theme", rdPrefs.theme);
    if (rdPrefs.focusMode && rdPrefs.designMode === "redesign") {
      document.documentElement.setAttribute("data-focus", "on");
    } else {
      document.documentElement.removeAttribute("data-focus");
    }
    if (root) {
      root.setAttribute("data-design", rdPrefs.designMode);
      root.setAttribute("data-theme", rdPrefs.theme);
      if (rdPrefs.focusMode && rdPrefs.designMode === "redesign") {
        root.setAttribute("data-focus", "on");
      } else {
        root.removeAttribute("data-focus");
      }
    }
    const bar = document.getElementById("vl-concept-bar");
    if (bar) {
      bar.classList.toggle("is-hidden", rdPrefs.conceptBarHidden);
      bar.innerHTML = COMP.renderConceptBar(rdPrefs);
    }
    let restoreBtn = document.getElementById("vl-concept-restore");
    if (rdPrefs.conceptBarHidden) {
      if (!restoreBtn) {
        restoreBtn = document.createElement("button");
        restoreBtn.id = "vl-concept-restore";
        restoreBtn.type = "button";
        restoreBtn.className = "vl-concept-restore";
        restoreBtn.dataset.action = "restore-concept-bar";
        restoreBtn.textContent = "✦ Redesign controls";
        document.body.appendChild(restoreBtn);
      }
    } else if (restoreBtn) {
      restoreBtn.remove();
    }
  }

  const viewCtx = {
    expandedPosts: new Set(),
    openComments: new Set(),
    recTab: "received",
    feedTopic: "all",
    focusMode: rdPrefs.focusMode
  };

  let currentRoute = { name: "home", param: null, query: "", type: "all" };
  let activePopover = null;
  let lastTriggerEl = null;
  let videoInterval = null;
  let searchFocusOpen = false;
  let composerAttachment = null;

  function parseHash() {
    const raw = (location.hash || "#/feed").replace(/^#\/?/, "");
    const [pathPart, qs] = raw.split("?");
    const segments = (pathPart || "feed").split("/").filter(Boolean);
    const params = new URLSearchParams(qs || "");
    const head = segments[0] || "feed";

    if (head === "feed" || head === "home") return { name: "home" };
    if (head === "network") return { name: "network", param: segments[1] || null };
    if (head === "jobs") return { name: "jobs" };
    if (head === "messaging") return { name: "messaging", param: segments[1] || null };
    if (head === "notifications") return { name: "notifications" };
    if (head === "profile") return { name: "profile", param: segments[1] || store.state.currentUserId };
    if (head === "org") return { name: "org", param: segments[1] || null };
    if (head === "saved") return { name: "saved" };
    if (head === "post") return { name: "post", param: segments[1] || null };
    if (head === "search") return { name: "search", query: params.get("q") || "", type: params.get("type") || "all" };
    return { name: "home" };
  }

  function navigate(hash) {
    closePopover();
    closeSearchDropdown();
    if (location.hash === hash) {
      render();
    } else {
      location.hash = hash;
    }
  }

  function setPageTitle(route) {
    const me = store.getCurrentUser();
    const suffix = rdPrefs.designMode === "redesign" ? "LinkedIn — Redesign Concept" : "LinkedIn";
    const titles = {
      home: `Feed | ${suffix}`,
      network: `My Network | ${suffix}`,
      jobs: `Jobs | ${suffix}`,
      messaging: `Messaging | ${suffix}`,
      notifications: `Notifications | ${suffix}`,
      profile: `${store.getProfile(route.param)?.name || me.name} | ${suffix}`,
      org: `${store.getOrg(route.param)?.name || "Company"} | ${suffix}`,
      search: `${route.query ? `"${route.query}" | ` : ""}Search | ${suffix}`,
      saved: `Saved items | ${suffix}`,
      post: `Post | ${suffix}`
    };
    document.title = titles[route.name] || suffix;
  }

  function render() {
    if (!store.state) return;
    viewCtx.focusMode = rdPrefs.focusMode;
    applyRdAttrs();
    currentRoute = parseHash();
    setPageTitle(currentRoute);

    if (currentRoute.name === "home") {
      store.state.ui.homeBadgeUnread = false;
    }
    if (currentRoute.name === "messaging" && currentRoute.param) {
      store.state.ui.activeConversationId = currentRoute.param;
      store.markConversationRead(currentRoute.param, false);
    }

    const header = document.getElementById("vl-header");
    const main = document.getElementById("vl-main-content");
    const subbar = document.getElementById("vl-search-subbar");
    const dock = document.getElementById("vl-msg-dock");

    const isCompact = currentRoute.name === "search" || searchFocusOpen;
    header.classList.toggle("is-compact-nav", isCompact);
    header.innerHTML = COMP.renderHeader(currentRoute, currentRoute.query || "", store.state.ui);

    if (currentRoute.name === "search") {
      subbar.hidden = false;
      subbar.innerHTML = VIEWS.renderSearchSubbar(currentRoute.query, currentRoute.type);
    } else {
      subbar.hidden = true;
      subbar.innerHTML = "";
    }

    let html = "";
    switch (currentRoute.name) {
      case "home":
        html = VIEWS.renderHomeView(store.state.ui, viewCtx);
        break;
      case "network":
        html = VIEWS.renderNetworkView(currentRoute.param);
        break;
      case "jobs":
        html = VIEWS.renderJobsView();
        break;
      case "messaging":
        html = VIEWS.renderMessagingView();
        break;
      case "notifications":
        html = VIEWS.renderNotificationsView();
        break;
      case "profile":
        html = VIEWS.renderProfileView(currentRoute.param, viewCtx);
        break;
      case "org":
        html = VIEWS.renderOrgView(currentRoute.param);
        break;
      case "search":
        html = VIEWS.renderSearchView(currentRoute.query, currentRoute.type);
        break;
      case "saved":
        html = VIEWS.renderSavedView(viewCtx);
        break;
      case "post":
        html = VIEWS.renderPostDetailView(currentRoute.param);
        break;
      default:
        html = VIEWS.renderHomeView(store.state.ui, viewCtx);
    }

    main.innerHTML = html;
    dock.innerHTML = COMP.renderMessagingDock(currentRoute);

    // Auto-scroll message stream to bottom
    const stream = document.getElementById("vl-msg-stream");
    if (stream) stream.scrollTop = stream.scrollHeight;

    updateProfileStickyVisibility();
  }

  function updateProfileStickyVisibility() {
    const sticky = document.getElementById("vl-profile-sticky");
    const hero = document.getElementById("vl-profile-hero");
    if (!sticky || !hero) return;
    const rect = hero.getBoundingClientRect();
    sticky.classList.toggle("is-visible", rect.bottom < 72);
  }

  /* ================================================================
     SEARCH DROPDOWN
     ================================================================ */
  function openSearchDropdown() {
    const wrap = document.getElementById("vl-search-wrap");
    const header = document.getElementById("vl-header");
    const input = document.getElementById("vl-search-input");
    const backdrop = document.getElementById("vl-search-backdrop");
    const dropdown = document.getElementById("vl-search-dropdown");
    if (!wrap || !dropdown || !input) return;

    searchFocusOpen = true;
    wrap.classList.add("is-expanded", "is-focused");
    header.classList.add("is-compact-nav");
    backdrop.hidden = false;
    dropdown.hidden = false;
    input.setAttribute("aria-expanded", "true");
    populateSearchDropdown(input.value);
  }

  function closeSearchDropdown() {
    searchFocusOpen = false;
    const wrap = document.getElementById("vl-search-wrap");
    const header = document.getElementById("vl-header");
    const input = document.getElementById("vl-search-input");
    const backdrop = document.getElementById("vl-search-backdrop");
    const dropdown = document.getElementById("vl-search-dropdown");
    if (wrap) wrap.classList.remove("is-focused");
    if (wrap && currentRoute.name !== "search") wrap.classList.remove("is-expanded");
    if (header && currentRoute.name !== "search") header.classList.remove("is-compact-nav");
    if (backdrop) backdrop.hidden = true;
    if (dropdown) dropdown.hidden = true;
    if (input) input.setAttribute("aria-expanded", "false");
  }

  function populateSearchDropdown(raw) {
    const dropdown = document.getElementById("vl-search-dropdown");
    if (!dropdown) return;
    const q = (raw || "").trim();

    if (!q) {
      const recents = store.state.recentSearches || [];
      const suggestions = store.state.suggestedSearches || [];
      const quickPeople = store.state.profiles.filter((p) => p.id !== store.state.currentUserId).slice(0, 3);
      dropdown.innerHTML = `
        <div class="vl-search-dropdown__section">
          ${recents.length
            ? `<div class="vl-search-dropdown__header"><span>Recent</span><button type="button" class="vl-btn vl-btn--ghost vl-btn--sm" data-action="clear-recent-searches">Clear all</button></div>
               <div class="vl-search-recent-row">
                 ${recents
                   .map(
                     (r) => `<button type="button" class="vl-search-recent-chip" data-action="run-search" data-q="${esc(r)}"><span class="vl-avatar vl-avatar--40" style="background:#edf3f8;">${ICONS.search}</span><span class="vl-search-recent-chip__label">${esc(r)}</span></button>`
                   )
                   .join("")}
               </div>`
            : `<div class="vl-search-dropdown__header"><span>Suggested people</span></div>
               <div class="vl-search-recent-row">
                 ${quickPeople
                   .map(
                     (p) => `<button type="button" class="vl-search-recent-chip" data-action="open-profile" data-id="${esc(p.id)}">${COMP.renderAvatar(p, 40)}<span class="vl-search-recent-chip__label">${esc(p.name.split(" ")[0])}</span></button>`
                   )
                   .join("")}
               </div>`}
          <div class="vl-search-dropdown__header" style="padding-top:6px;"><span>Try searching for</span></div>
          ${suggestions
            .map(
              (s) => `<button type="button" class="vl-search-suggest-item" data-action="run-search" data-q="${esc(s)}"><span class="vl-search-suggest-item__icon">${ICONS.search}</span><span class="vl-search-suggest-item__title">${esc(s)}</span></button>`
            )
            .join("")}
        </div>`;
      return;
    }

    const people = store.state.profiles.filter((p) => p.id !== store.state.currentUserId && (matchQuery(p.name, q) || matchQuery(p.headline, q))).slice(0, 3);
    const orgs = store.state.organizations.filter((o) => matchQuery(o.name, q) || matchQuery(o.industry, q)).slice(0, 2);

    dropdown.innerHTML = `
      <div class="vl-search-dropdown__section">
        <button type="button" class="vl-search-suggest-item" data-action="run-search" data-q="${esc(q)}">
          <span class="vl-search-suggest-item__icon">${ICONS.search}</span>
          <span class="vl-search-suggest-item__title">See all results for “${esc(q)}”</span>
        </button>
        ${people
          .map(
            (p) => `
          <button type="button" class="vl-search-suggest-item" data-action="open-profile" data-id="${esc(p.id)}">
            ${COMP.renderAvatar(p, 32)}
            <span class="vl-search-suggest-item__meta">
              <span class="vl-search-suggest-item__title">${esc(p.name)}</span>
              <span class="vl-search-suggest-item__sub">${esc(p.headline)}</span>
            </span>
          </button>`
          )
          .join("")}
        ${orgs
          .map(
            (o) => `
          <button type="button" class="vl-search-suggest-item" data-action="open-org" data-id="${esc(o.id)}">
            ${window.vlOrgLogoSvg(o, 28)}
            <span class="vl-search-suggest-item__meta">
              <span class="vl-search-suggest-item__title">${esc(o.name)}</span>
              <span class="vl-search-suggest-item__sub">Company · ${esc(o.industry)}</span>
            </span>
          </button>`
          )
          .join("")}
      </div>`;
  }

  /* ================================================================
     POPOVERS & MENUS
     ================================================================ */
  function openPopover(triggerEl, html, align = "right") {
    closePopover();
    const root = document.getElementById("vl-popover-root");
    const el = document.createElement("div");
    el.className = "vl-popover";
    el.setAttribute("role", "menu");
    el.innerHTML = html;
    root.appendChild(el);

    const rect = triggerEl.getBoundingClientRect();
    const popRect = el.getBoundingClientRect();
    let top = rect.bottom + 6;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popRect.height - 6);
    }
    let left = align === "right" ? rect.right - popRect.width : rect.left;
    left = Math.max(12, Math.min(left, window.innerWidth - popRect.width - 12));
    el.style.top = `${top}px`;
    el.style.left = `${left}px`;

    triggerEl.setAttribute("aria-expanded", "true");
    activePopover = { el, triggerEl };
    lastTriggerEl = triggerEl;
  }

  function closePopover() {
    if (!activePopover) return;
    activePopover.el.remove();
    activePopover.triggerEl?.setAttribute("aria-expanded", "false");
    activePopover = null;
  }

  function showMeMenu(trigger) {
    const me = store.getCurrentUser();
    openPopover(
      trigger,
      `
        <div style="width:264px;">
          <div style="padding:14px 16px 12px;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${COMP.renderAvatar(me, 48)}
              <div style="min-width:0;">
                <div style="font-size:16px;font-weight:600;display:flex;align-items:center;gap:2px;">${esc(me.name)} ${COMP.renderVerified(me.verified)}</div>
                <div style="font-size:12px;color:var(--vl-text-secondary);line-height:1.3;">${esc(me.headline)}</div>
              </div>
            </div>
            <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--full vl-btn--sm" style="margin-top:10px;" data-action="open-profile" data-id="${esc(me.id)}">View profile</button>
          </div>
          <div class="vl-menu-divider"></div>
          <div class="vl-menu-section-title">Account</div>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-premium-modal">${ICONS.premiumSquareSm}<span>Get 1 free month of Premium</span></button>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-settings">Settings &amp; Privacy</button>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-about-sim">Help</button>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-settings">Language</button>
          <div class="vl-menu-divider"></div>
          <div class="vl-menu-section-title">Manage</div>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-profile" data-id="${esc(me.id)}">Posts &amp; Activity</button>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="nav" data-route="saved">Saved items</button>
          <button type="button" class="vl-menu-item vl-menu-item--plain" data-action="open-settings">Reset local data</button>
          <div class="vl-menu-divider"></div>
          <button type="button" class="vl-menu-item vl-menu-item--plain" style="padding:10px 16px;" data-action="open-about-sim">Sign out (simulated)</button>
        </div>`
    );
  }

  function showBusinessMenu(trigger) {
    openPopover(
      trigger,
      `
        <div class="vl-biz-menu">
          <div class="vl-biz-menu__col">
            <h3 class="vl-biz-menu__h">My Apps</h3>
            <button type="button" class="vl-biz-app-btn" data-action="open-about-sim"><span class="vl-biz-app-icon" style="background:#0a66c2;">S</span><span>Sell</span></button>
            <button type="button" class="vl-biz-app-btn" data-action="nav" data-route="network"><span class="vl-biz-app-icon" style="background:#1d4e89;">G</span><span>Groups</span></button>
            <div style="font-size:12px;color:var(--vl-text-secondary);margin:12px 6px 4px;">Talent</div>
            <button type="button" class="vl-biz-app-btn" data-action="open-hiring-modal"><span class="vl-biz-app-icon" style="background:#378fe9;">H</span><span>Hire on LinkedIn</span></button>
            <button type="button" class="vl-biz-app-btn" data-action="open-about-sim"><span class="vl-biz-app-icon" style="background:#0f5132;">TI</span><span>Talent Insights</span></button>
            <div style="font-size:12px;color:var(--vl-text-secondary);margin:12px 6px 4px;">Sales</div>
            <button type="button" class="vl-biz-app-btn" data-action="open-about-sim"><span class="vl-biz-app-icon" style="background:#5a7d9a;">SM</span><span>Services Marketplace</span></button>
          </div>
          <div class="vl-biz-menu__col">
            <h3 class="vl-biz-menu__h">Explore more for business</h3>
            <button type="button" class="vl-biz-link-item" data-action="open-hiring-modal"><strong>Hire on LinkedIn</strong><span>Find, attract, and recruit talent</span></button>
            <button type="button" class="vl-biz-link-item" data-action="open-about-sim"><strong>Sell with LinkedIn</strong><span>Unlock sales opportunities</span></button>
            <button type="button" class="vl-biz-link-item" data-action="open-hiring-modal"><strong>Post a job for free</strong><span>Get qualified applicants quickly</span></button>
            <button type="button" class="vl-biz-link-item" data-action="open-about-sim"><strong>Advertise on LinkedIn</strong><span>Acquire customers and grow your business</span></button>
            <button type="button" class="vl-biz-link-item" data-action="open-premium-modal"><strong>Get started with Premium</strong><span>Expand and leverage your network</span></button>
            <button type="button" class="vl-biz-link-item" data-action="open-about-sim"><strong>Learn with LinkedIn</strong><span>Courses to develop your team</span></button>
            <div class="vl-menu-divider"></div>
            <button type="button" class="vl-biz-app-btn" data-action="open-about-sim"><span>Create a Company Page</span> ${ICONS.plus}</button>
          </div>
        </div>`
    );
  }

  function showSortMenu(trigger) {
    const sort = store.state.ui.feedSort || "top";
    openPopover(
      trigger,
      `
        <div class="vl-menu-list" style="min-width:156px;">
          <button type="button" class="vl-menu-item ${sort === "top" ? "is-selected" : ""}" data-action="set-feed-sort" data-sort="top">Top</button>
          <button type="button" class="vl-menu-item ${sort === "recent" ? "is-selected" : ""}" data-action="set-feed-sort" data-sort="recent">Recent</button>
        </div>`
    );
  }

  function showPostMenu(trigger, postId) {
    const post = store.getPost(postId);
    if (!post) return;
    const isOwner = post.authorId === store.state.currentUserId;
    const author = post.authorType === "organization" ? store.getOrg(post.authorId) : store.getProfile(post.authorId);

    openPopover(
      trigger,
      `
        <div class="vl-menu-list" style="min-width:260px;">
          <button type="button" class="vl-menu-item" data-action="toggle-save-post" data-id="${esc(postId)}">${post.saved ? ICONS.bookmark : ICONS.bookmarkOutline}<span>${post.saved ? "Unsave" : "Save"}</span></button>
          <button type="button" class="vl-menu-item" data-action="copy-post-link" data-id="${esc(postId)}">${ICONS.link}<span>Copy link to post</span></button>
          <button type="button" class="vl-menu-item" data-action="embed-post" data-id="${esc(postId)}">${ICONS.code}<span>Embed this post</span></button>
          ${isOwner
            ? `<div class="vl-menu-divider"></div>
               <button type="button" class="vl-menu-item" data-action="open-edit-post" data-id="${esc(postId)}">${ICONS.edit}<span>Edit post</span></button>
               <button type="button" class="vl-menu-item" style="color:var(--vl-red);" data-action="confirm-delete-post" data-id="${esc(postId)}">${ICONS.trash}<span>Delete post</span></button>`
            : `<button type="button" class="vl-menu-item" data-action="mute-author" data-id="${esc(post.authorId)}">${ICONS.eyeOff}<span>Hide posts by ${esc(author?.name || "author")}</span></button>
               <button type="button" class="vl-menu-item" data-action="hide-post" data-id="${esc(postId)}">${ICONS.thumbDown}<span>Not interested</span></button>
               <button type="button" class="vl-menu-item" data-action="hide-post" data-id="${esc(postId)}">${ICONS.alertOctagon}<span>Seems like AI slop</span></button>
               <button type="button" class="vl-menu-item" data-action="report-post" data-id="${esc(postId)}">${ICONS.flag}<span>Report post</span></button>`}
        </div>`
    );
  }

  function showNotifMenu(trigger, notifId) {
    const n = store.state.notifications.find((item) => item.id === notifId);
    if (!n) return;
    openPopover(
      trigger,
      `
        <div class="vl-menu-list" style="min-width:210px;">
          <button type="button" class="vl-menu-item" data-action="toggle-notif-read" data-id="${esc(notifId)}">${ICONS.check}<span>${n.unread ? "Mark as read" : "Mark as unread"}</span></button>
          <button type="button" class="vl-menu-item" data-action="delete-notif" data-id="${esc(notifId)}">${ICONS.trash}<span>Delete notification</span></button>
        </div>`
    );
  }

  /* ================================================================
     MODAL SYSTEM
     ================================================================ */
  function openModal({ title, bodyHtml, footHtml = "", extraClass = "", hideHead = false, onMount = null }) {
    closePopover();
    const root = document.getElementById("vl-modal-root");
    root.hidden = false;
    root.innerHTML = `
      <div class="vl-backdrop" data-action="close-modal"></div>
      <div class="vl-modal ${extraClass}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        ${hideHead
          ? `<button type="button" class="vl-icon-btn vl-icon-btn--lg vl-composer-head-close" data-action="close-modal" aria-label="Close dialog">${ICONS.close}</button>`
          : `<div class="vl-modal__head">
               <h2 class="vl-modal__title">${esc(title)}</h2>
               <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="close-modal" aria-label="Close dialog">${ICONS.close}</button>
             </div>`}
        <div class="vl-modal__body">${bodyHtml}</div>
        ${footHtml ? `<div class="vl-modal__foot">${footHtml}</div>` : ""}
      </div>`;
    document.body.style.overflow = "hidden";
    const modal = root.querySelector(".vl-modal");
    if (onMount) onMount(modal);
    const focusables = window.VL_UTILS.getFocusable(modal);
    if (focusables[0]) focusables[0].focus();
  }

  function closeModal() {
    const root = document.getElementById("vl-modal-root");
    if (root.hidden) return;
    root.hidden = true;
    root.innerHTML = "";
    composerAttachment = null;
    document.body.style.overflow = "";
    if (lastTriggerEl && document.contains(lastTriggerEl)) lastTriggerEl.focus();
  }

  function openComposerModal(mode = "text", editPostId = null) {
    const me = store.getCurrentUser();
    const editing = editPostId ? store.getPost(editPostId) : null;
    composerAttachment = editing?.media ? { ...editing.media } : null;

    openModal({
      title: editing ? "Edit post" : mode === "article" ? "Write article" : "Share a post",
      extraClass: "vl-modal--composer",
      hideHead: true,
      bodyHtml: `
        <div style="display:flex;align-items:center;gap:12px;padding-right:40px;">
          ${COMP.renderAvatar(me, 48)}
          <div>
            <div style="font-size:16px;font-weight:600;display:flex;align-items:center;gap:4px;">${esc(me.name)} ${ICONS.caretDown}</div>
            <div class="vl-composer-modal__pills">
              <span class="vl-composer-select-wrap">
                ${ICONS.eyeOpen}
                <select id="vl-composer-vis" aria-label="Post visibility">
                  <option value="anyone" ${editing?.visibility !== "connections" ? "selected" : ""}>Post to Anyone</option>
                  <option value="connections" ${editing?.visibility === "connections" ? "selected" : ""}>Connections only</option>
                </select>
                ${ICONS.caretDown}
              </span>
              <span class="vl-composer-pill">${ICONS.comment} Comments: Anyone ${ICONS.caretDown}</span>
              <span class="vl-composer-pill">${ICONS.collab} Add collaborators</span>
            </div>
          </div>
        </div>

        <div class="vl-composer-tip" id="vl-composer-tip">
          <div>
            <div><strong>Collaborative Posts are here!</strong> Team up to put your post in front of more people.</div>
            <button type="button" class="vl-btn vl-btn--link-blue" style="padding:4px 0 0;font-size:13px;" data-action="open-about-sim">Show me how</button>
          </div>
          <button type="button" class="vl-icon-btn" onclick="this.closest('#vl-composer-tip').remove()" aria-label="Dismiss tip">${ICONS.close}</button>
        </div>

        <textarea id="vl-composer-text" class="vl-composer-textarea" style="flex:1 1 auto;" placeholder="${mode === "article" ? "Write your article title and main points…" : "What do you want to talk about?"}">${esc(editing?.body || "")}</textarea>

        <div id="vl-composer-preview"></div>

        <div class="vl-composer-tools">
          <button type="button" class="vl-btn vl-btn--outline-dark vl-btn--sm" data-action="composer-insert-prompt">${ICONS.premiumSquareSm} Improve your post</button>
          <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="composer-insert-emoji" aria-label="Insert emoji">${ICONS.smile}</button>
          <label class="vl-icon-btn vl-icon-btn--lg" style="cursor:pointer;" title="Attach local image">
            ${ICONS.photo}
            <input type="file" accept="image/*" id="vl-composer-file" hidden />
          </label>
          <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="composer-insert-hashtag" aria-label="Add hashtag">${ICONS.celebrateBadge}</button>
          <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="open-about-sim" aria-label="More options">${ICONS.plus}</button>
        </div>`,
      footHtml: `
        <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="open-about-sim" title="Schedule (simulated)" aria-label="Schedule">${ICONS.clock}</button>
        <button type="button" class="vl-btn vl-btn--primary" id="vl-composer-submit" ${editing?.body ? "" : "disabled"} data-edit-id="${esc(editPostId || "")}">${editing ? "Save" : "Post"}</button>`,
      onMount: (modal) => {
        const textarea = modal.querySelector("#vl-composer-text");
        const submitBtn = modal.querySelector("#vl-composer-submit");
        const fileInput = modal.querySelector("#vl-composer-file");
        const preview = modal.querySelector("#vl-composer-preview");

        const renderPreview = () => {
          if (composerAttachment?.type === "image" && composerAttachment.src) {
            preview.innerHTML = `<div class="vl-composer-preview-img"><img src="${esc(composerAttachment.src)}" alt="Selected attachment" /><button type="button" class="vl-icon-btn" id="vl-clear-attach" aria-label="Remove image">${ICONS.close}</button></div>`;
            preview.querySelector("#vl-clear-attach").addEventListener("click", () => {
              composerAttachment = null;
              renderPreview();
              syncSubmit();
            });
          } else {
            preview.innerHTML = "";
          }
        };
        const syncSubmit = () => {
          submitBtn.disabled = !textarea.value.trim() && !composerAttachment;
        };

        renderPreview();
        textarea.addEventListener("input", syncSubmit);
        fileInput.addEventListener("change", async () => {
          const file = fileInput.files?.[0];
          if (!file) return;
          if (file.size > 3_500_000) {
            showToast("Please pick an image smaller than 3.5 MB for offline storage.");
            return;
          }
          try {
            const dataUrl = await readFileAsDataUrl(file);
            composerAttachment = { type: "image", src: dataUrl, alt: file.name };
            renderPreview();
            syncSubmit();
          } catch {
            showToast("Could not read image file.");
          }
        });

        submitBtn.addEventListener("click", () => {
          const text = textarea.value.trim();
          if (!text && !composerAttachment) return;
          const visibility = modal.querySelector("#vl-composer-vis").value;
          if (editing) {
            store.editPost(editing.id, text);
            showToast("Post updated.");
          } else {
            store.createPost({ body: text, visibility, media: composerAttachment });
            showToast("Post published to your feed.");
          }
          closeModal();
        });

        if (mode === "photo") {
          setTimeout(() => textarea.focus(), 50);
        }
      }
    });
  }

  function openEditProfileModal() {
    const me = store.getCurrentUser();
    openModal({
      title: "Edit intro & about",
      bodyHtml: `
        <form id="vl-edit-profile-form">
          <div class="vl-field"><label for="vl-ep-name">Full name</label><input id="vl-ep-name" class="vl-input" value="${esc(me.name)}" required /></div>
          <div class="vl-field"><label for="vl-ep-pronouns">Pronouns</label><input id="vl-ep-pronouns" class="vl-input" value="${esc(me.pronouns || "")}" /></div>
          <div class="vl-field"><label for="vl-ep-headline">Headline</label><input id="vl-ep-headline" class="vl-input" value="${esc(me.headline)}" required /></div>
          <div class="vl-field"><label for="vl-ep-location">Location</label><input id="vl-ep-location" class="vl-input" value="${esc(me.location)}" /></div>
          <div class="vl-field"><label for="vl-ep-website">Website</label><input id="vl-ep-website" class="vl-input" value="${esc(me.website || "")}" /></div>
          <div class="vl-field"><label for="vl-ep-about">About</label><textarea id="vl-ep-about" class="vl-textarea">${esc(me.about || "")}</textarea></div>
          <div class="vl-field"><label for="vl-ep-skills">Skills (comma-separated)</label><input id="vl-ep-skills" class="vl-input" value="${esc((me.skills || []).join(", "))}" /></div>
        </form>`,
      footHtml: `
        <button type="button" class="vl-btn vl-btn--outline-dark" data-action="close-modal">Cancel</button>
        <button type="button" class="vl-btn vl-btn--primary" id="vl-ep-save">Save</button>`,
      onMount: (modal) => {
        modal.querySelector("#vl-ep-save").addEventListener("click", () => {
          const name = modal.querySelector("#vl-ep-name").value.trim();
          const headline = modal.querySelector("#vl-ep-headline").value.trim();
          if (!name || !headline) {
            showToast("Name and headline are required.");
            return;
          }
          store.updateCurrentProfile({
            name,
            pronouns: modal.querySelector("#vl-ep-pronouns").value.trim(),
            headline,
            location: modal.querySelector("#vl-ep-location").value.trim(),
            website: modal.querySelector("#vl-ep-website").value.trim(),
            about: modal.querySelector("#vl-ep-about").value.trim(),
            skills: modal.querySelector("#vl-ep-skills").value.split(",").map((s) => s.trim()).filter(Boolean)
          });
          showToast("Profile updated.");
          closeModal();
        });
      }
    });
  }

  function openNewMessageModal() {
    const others = store.state.profiles.filter((p) => p.id !== store.state.currentUserId);
    openModal({
      title: "New message",
      bodyHtml: `
        <div class="vl-field">
          <label for="vl-nm-recipient">Recipient</label>
          <select id="vl-nm-recipient" class="vl-select">
            ${others.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.headline.slice(0, 48))}</option>`).join("")}
          </select>
        </div>
        <div class="vl-field">
          <label for="vl-nm-text">Message</label>
          <textarea id="vl-nm-text" class="vl-textarea" placeholder="Write a message…"></textarea>
        </div>`,
      footHtml: `
        <button type="button" class="vl-btn vl-btn--outline-dark" data-action="close-modal">Cancel</button>
        <button type="button" class="vl-btn vl-btn--primary" id="vl-nm-send">Send</button>`,
      onMount: (modal) => {
        modal.querySelector("#vl-nm-send").addEventListener("click", () => {
          const pid = modal.querySelector("#vl-nm-recipient").value;
          const text = modal.querySelector("#vl-nm-text").value.trim();
          if (!text) {
            showToast("Write a message before sending.");
            return;
          }
          const conv = store.getOrCreateConversation(pid);
          store.sendMessage(conv.id, text);
          store.state.ui.activeConversationId = conv.id;
          closeModal();
          navigate(`#/messaging/${conv.id}`);
          showToast("Message sent.");
        });
      }
    });
  }

  function openCommandPalette() {
    closePopover();
    closeSearchDropdown();
    const items = [
      { group: "Navigate", label: "Home Feed", sub: "Editorial briefing & posts", key: "G H", run: () => navigate("#/feed") },
      { group: "Navigate", label: "My Network", sub: "Connections & invitations", key: "G N", run: () => navigate("#/network") },
      { group: "Navigate", label: "Jobs", sub: "Open roles & tracker", key: "G J", run: () => navigate("#/jobs") },
      { group: "Navigate", label: "Messaging", sub: "Direct conversations", key: "G M", run: () => navigate("#/messaging") },
      { group: "Navigate", label: "Notifications", sub: "Alerts & mentions", key: "G A", run: () => navigate("#/notifications") },
      { group: "Navigate", label: "My Profile", sub: store.getCurrentUser().name, key: "G P", run: () => navigate(`#/profile/${store.state.currentUserId}`) },
      { group: "Navigate", label: "Saved Items", sub: "Bookmarked posts", key: "G S", run: () => navigate("#/saved") },
      { group: "Actions", label: "Start a new post", sub: "Open post composer", key: "C", run: () => openComposerModal("text") },
      { group: "Actions", label: rdPrefs.theme === "dark" ? "Switch to Paper Light theme" : "Switch to Obsidian Dark theme", sub: "Toggle color mode", key: "T", run: () => { rdPrefs.theme = rdPrefs.theme === "dark" ? "light" : "dark"; saveRdPrefs(); render(); showToast(`Theme: ${rdPrefs.theme === "dark" ? "Obsidian Dark" : "Paper Light"}.`); } },
      { group: "Actions", label: rdPrefs.focusMode ? "Exit Focus mode" : "Enter Focus mode", sub: "Hide sidebars & ads for calm reading", key: "F", run: () => { rdPrefs.focusMode = !rdPrefs.focusMode; saveRdPrefs(); render(); } },
      { group: "Actions", label: rdPrefs.designMode === "redesign" ? "Compare: Switch to Classic 2026 LinkedIn" : "Switch back to Redesign Concept", sub: "Live before / after view", key: "D", run: () => { rdPrefs.designMode = rdPrefs.designMode === "redesign" ? "classic" : "redesign"; saveRdPrefs(); render(); } },
      { group: "Actions", label: "Solve Zip #644", sub: "Play daily 4×4 path puzzle", key: "Z", run: () => openZipPuzzleModal() },
      ...store.state.profiles.slice(0, 6).map((p) => ({
        group: "People",
        label: p.name,
        sub: p.headline,
        key: "↗",
        run: () => navigate(`#/profile/${p.id}`)
      }))
    ];

    openModal({
      title: "Command Palette",
      hideHead: true,
      extraClass: "vl-modal--cmd",
      bodyHtml: `
        <div class="vl-cmd-search">
          ${ICONS.search}
          <input id="vl-cmd-input" type="text" placeholder="Jump to page, switch theme, or find people…" autocomplete="off" aria-label="Search commands" />
          <button type="button" class="vl-kbd-hint" data-action="close-modal">ESC</button>
        </div>
        <div class="vl-cmd-list" id="vl-cmd-list"></div>`,
      onMount: (modal) => {
        const input = modal.querySelector("#vl-cmd-input");
        const list = modal.querySelector("#vl-cmd-list");
        let filtered = items;
        let activeIdx = 0;

        function draw() {
          if (!filtered.length) {
            list.innerHTML = `<div class="vl-empty-state" style="padding:28px 16px;"><p class="vl-empty-state__copy" style="margin:0;">No matching commands.</p></div>`;
            return;
          }
          let html = "";
          let lastGroup = "";
          filtered.forEach((it, i) => {
            if (it.group !== lastGroup) {
              html += `<div class="vl-cmd-group">${esc(it.group)}</div>`;
              lastGroup = it.group;
            }
            html += `
              <button type="button" class="vl-cmd-item ${i === activeIdx ? "is-active" : ""}" data-cmd-idx="${i}">
                <div style="min-width:0;">
                  <div style="font-weight:600;">${esc(it.label)}</div>
                  <div class="vl-cmd-item__sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.sub)}</div>
                </div>
                <span class="vl-cmd-item__key">${esc(it.key)}</span>
              </button>`;
          });
          list.innerHTML = html;
          list.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const idx = Number(btn.dataset.cmdIdx);
              const item = filtered[idx];
              if (item) {
                closeModal();
                item.run();
              }
            });
          });
        }

        input.addEventListener("input", () => {
          const q = input.value.trim().toLowerCase();
          filtered = q ? items.filter((it) => `${it.label} ${it.sub} ${it.group}`.toLowerCase().includes(q)) : items;
          activeIdx = 0;
          draw();
        });

        input.addEventListener("keydown", (ev) => {
          if (ev.key === "ArrowDown") {
            ev.preventDefault();
            activeIdx = Math.min(filtered.length - 1, activeIdx + 1);
            draw();
            list.querySelector(".vl-cmd-item.is-active")?.scrollIntoView({ block: "nearest" });
          } else if (ev.key === "ArrowUp") {
            ev.preventDefault();
            activeIdx = Math.max(0, activeIdx - 1);
            draw();
            list.querySelector(".vl-cmd-item.is-active")?.scrollIntoView({ block: "nearest" });
          } else if (ev.key === "Enter") {
            ev.preventDefault();
            const item = filtered[activeIdx];
            if (item) {
              closeModal();
              item.run();
            }
          }
        });

        draw();
        setTimeout(() => input.focus(), 10);
      }
    });
  }

  function openZipPuzzleModal() {
    const dots = { 0: 1, 3: 2, 4: 3, 11: 4, 12: 5 };
    const visited = [];
    let nextDot = 1;

    openModal({
      title: "Zip #644 — Daily Puzzle",
      bodyHtml: `
        <p style="margin:0 0 8px;text-align:center;font-size:13px;color:var(--vl-text-secondary);">Tap cells in order to visit dots <strong>1 → 2 → 3 → 4 → 5</strong> and fill all 16 squares.</p>
        <div class="vl-zip-board" id="vl-zip-board">
          ${Array.from({ length: 16 }, (_, idx) => `<button type="button" class="vl-zip-cell" data-idx="${idx}">${dots[idx] ? `<span class="vl-zip-mini__dot">${dots[idx]}</span>` : ""}</button>`).join("")}
        </div>
        <div id="vl-zip-status" style="text-align:center;font-size:13px;font-weight:600;color:var(--vl-text-secondary);">Start at dot 1</div>`,
      footHtml: `
        <button type="button" class="vl-btn vl-btn--outline-dark" id="vl-zip-reset">Reset board</button>
        <button type="button" class="vl-btn vl-btn--primary" data-action="close-modal">Done</button>`,
      onMount: (modal) => {
        const board = modal.querySelector("#vl-zip-board");
        const status = modal.querySelector("#vl-zip-status");
        const resetBtn = modal.querySelector("#vl-zip-reset");

        const redraw = () => {
          board.querySelectorAll(".vl-zip-cell").forEach((cell) => {
            const idx = Number(cell.dataset.idx);
            cell.classList.toggle("is-visited", visited.includes(idx));
            cell.classList.toggle("is-current", visited[visited.length - 1] === idx);
          });
        };

        board.addEventListener("click", (e) => {
          const cell = e.target.closest(".vl-zip-cell");
          if (!cell) return;
          const idx = Number(cell.dataset.idx);
          if (visited.includes(idx)) return;
          if (visited.length === 0) {
            if (idx !== 0) {
              status.textContent = "Start by clicking dot 1.";
              return;
            }
          } else {
            const prev = visited[visited.length - 1];
            const dist = Math.abs(Math.floor(prev / 4) - Math.floor(idx / 4)) + Math.abs((prev % 4) - (idx % 4));
            if (dist !== 1) {
              status.textContent = "Move horizontally or vertically to an adjacent cell.";
              return;
            }
          }
          if (dots[idx]) {
            if (dots[idx] !== nextDot) {
              status.textContent = `Visit dot ${nextDot} before dot ${dots[idx]}.`;
              return;
            }
            nextDot += 1;
          }
          visited.push(idx);
          redraw();
          if (visited.length === 16 && nextDot === 6) {
            status.style.color = "var(--vl-green)";
            status.textContent = "Solved! All 16 cells connected in order.";
          } else {
            status.style.color = "var(--vl-text-secondary)";
            status.textContent = `${visited.length}/16 cells filled · Next dot: ${nextDot <= 5 ? nextDot : "fill remaining"}`;
          }
        });

        resetBtn.addEventListener("click", () => {
          visited.length = 0;
          nextDot = 1;
          status.style.color = "var(--vl-text-secondary)";
          status.textContent = "Start at dot 1";
          redraw();
        });
      }
    });
  }

  function openSettingsModal() {
    openModal({
      title: "Settings & Offline Data",
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:14px;color:var(--vl-text-secondary);">All profiles, posts, connections, messages, and notifications run completely offline in this standalone environment.</p>
        <div style="padding:12px 14px;border-radius:8px;background:var(--vl-surface-cool);font-size:13px;margin-bottom:16px;">
          <div><strong>Persistence backend:</strong> ${esc(store.storageMode)}</div>
          <div style="margin-top:4px;"><strong>Seed source:</strong> ${esc(store.seedSource)}</div>
          <div style="margin-top:4px;"><strong>Stored posts:</strong> ${store.state.posts.length} · <strong>Messages:</strong> ${store.state.conversations.reduce((n, c) => n + c.messages.length, 0)}</div>
        </div>
        <button type="button" class="vl-btn vl-btn--outline-dark vl-btn--full" id="vl-export-json">Export current state as JSON</button>
        <div class="vl-menu-divider" style="margin:16px 0;"></div>
        <p style="margin:0 0 10px;font-size:13px;color:var(--vl-text-secondary);">Reset restores the original seeded dataset and clears local edits.</p>
        <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--full" style="border-color:var(--vl-red);color:var(--vl-red);" id="vl-reset-data">Reset all seeded data</button>`,
      onMount: (modal) => {
        modal.querySelector("#vl-export-json").addEventListener("click", () => {
          const blob = new Blob([JSON.stringify(store.state, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "vanta-linkedin-state.json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast("Exported local dataset JSON.");
        });
        modal.querySelector("#vl-reset-data").addEventListener("click", async () => {
          await store.resetAll();
          viewCtx.expandedPosts.clear();
          viewCtx.openComments.clear();
          closeModal();
          navigate("#/feed");
          showToast("Seeded dataset restored.");
        });
      }
    });
  }

  function openJobDetailModal(jobId) {
    const job = store.getJob(jobId);
    if (!job) return;
    const org = store.getOrg(job.orgId);
    const applied = store.state.appliedJobIds.includes(job.id);
    const saved = store.state.savedJobIds.includes(job.id);

    openModal({
      title: job.title,
      bodyHtml: `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          ${window.vlOrgLogoSvg(org, 48)}
          <div>
            <div style="font-size:15px;font-weight:600;">${esc(job.company)}</div>
            <div style="font-size:13px;color:var(--vl-text-secondary);">${esc(job.location)} · ${esc(job.posted)}</div>
            <div style="font-size:13px;color:var(--vl-green);font-weight:600;margin-top:2px;">${esc(job.salary)}</div>
          </div>
        </div>
        <p style="font-size:14px;line-height:1.5;margin:0 0 12px;">${esc(job.description)}</p>
        <h3 style="margin:0 0 6px;font-size:14px;font-weight:600;">Requirements</h3>
        <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.5;">
          ${(job.requirements || []).map((r) => `<li>${esc(r)}</li>`).join("")}
        </ul>`,
      footHtml: `
        <button type="button" class="vl-btn vl-btn--outline-dark" id="vl-job-save-btn">${saved ? "Saved" : "Save"}</button>
        <button type="button" class="vl-btn vl-btn--primary" id="vl-job-apply-btn" ${applied ? "disabled" : ""}>${applied ? "✓ Applied" : job.easyApply ? "Easy Apply" : "Apply (simulated)"}</button>`,
      onMount: (modal) => {
        modal.querySelector("#vl-job-save-btn").addEventListener("click", (e) => {
          const nowSaved = store.toggleSaveJob(job.id);
          e.currentTarget.textContent = nowSaved ? "Saved" : "Save";
          showToast(nowSaved ? "Job saved." : "Job removed from saved.");
        });
        modal.querySelector("#vl-job-apply-btn").addEventListener("click", (e) => {
          store.applyJob(job.id);
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = "✓ Applied";
          showToast(`Application submitted locally to ${job.company}.`);
        });
      }
    });
  }

  function openConnectionsListModal(mode = "connections") {
    const ids = mode === "following" ? store.state.connections.followingIds : store.state.connections.connectedIds;
    const list = (ids || []).map((id) => store.getProfile(id)).filter(Boolean);
    openModal({
      title: mode === "following" ? `Following (${list.length})` : `Connections (${list.length})`,
      bodyHtml: list.length
        ? list
            .map(
              (p) => `
            <div class="vl-search-person">
              <div class="vl-search-person__left">
                ${COMP.renderAvatar(p, 48)}
                <div>
                  <button type="button" class="vl-post__author-name" data-action="open-profile" data-id="${esc(p.id)}">${esc(p.name)}</button>
                  <div style="font-size:12px;color:var(--vl-text-secondary);">${esc(p.headline)}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="message-profile" data-id="${esc(p.id)}">Message</button>
                ${mode === "connections" ? `<button type="button" class="vl-btn vl-btn--ghost vl-btn--sm" data-action="remove-connection" data-id="${esc(p.id)}">Remove</button>` : ""}
              </div>
            </div>`
            )
            .join("")
        : `<p style="color:var(--vl-text-secondary);font-size:14px;">None listed yet.</p>`
    });
  }

  /* ================================================================
     GLOBAL EVENT DELEGATION
     ================================================================ */
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");

    // Close active popover when clicking outside it
    if (activePopover && !activePopover.el.contains(e.target) && (!target || !activePopover.triggerEl?.contains(target))) {
      closePopover();
    }

    if (e.target.id === "vl-search-backdrop") {
      closeSearchDropdown();
      return;
    }

    if (e.target.id === "vl-search-input") {
      openSearchDropdown();
      return;
    }

    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;

    // Prevent row clicks when clicking nested buttons
    if (action === "open-notif" && e.target.closest("button")) return;

    switch (action) {
      case "nav": {
        const route = target.dataset.route;
        if (route === "search") {
          navigate(`#/search?q=${encodeURIComponent(target.dataset.q || "")}&type=all`);
        } else {
          navigate(`#/${route === "home" ? "feed" : route}`);
        }
        break;
      }
      case "open-profile":
        closeModal();
        navigate(`#/profile/${id}`);
        window.scrollTo({ top: 0 });
        break;
      case "open-org":
        closeModal();
        navigate(`#/org/${id}`);
        window.scrollTo({ top: 0 });
        break;
      case "open-post-detail":
        navigate(`#/post/${id}`);
        window.scrollTo({ top: 0 });
        break;
      case "search-tag":
        navigate(`#/search?q=${encodeURIComponent(target.dataset.tag.replace(/^#/, ""))}&type=posts`);
        break;
      case "run-search": {
        const q = target.dataset.q || "";
        store.addRecentSearch(q);
        closeSearchDropdown();
        navigate(`#/search?q=${encodeURIComponent(q)}&type=all`);
        break;
      }
      case "clear-search":
        closeSearchDropdown();
        navigate("#/search?q=&type=all");
        break;
      case "clear-recent-searches":
        store.clearRecentSearches();
        populateSearchDropdown("");
        break;
      case "set-search-type":
        navigate(`#/search?q=${encodeURIComponent(target.dataset.q || "")}&type=${encodeURIComponent(target.dataset.type || "all")}`);
        break;
      case "set-feed-tab":
        store.updateUI({ feedTab: target.dataset.tab });
        break;
      case "toggle-sort-menu":
        showSortMenu(target);
        break;
      case "set-feed-sort":
        store.updateUI({ feedSort: target.dataset.sort });
        closePopover();
        break;
      case "toggle-me-menu":
        showMeMenu(target);
        break;
      case "toggle-biz-menu":
        showBusinessMenu(target);
        break;
      case "open-composer":
        lastTriggerEl = target;
        openComposerModal(target.dataset.mode || "text");
        break;
      case "open-edit-post":
        lastTriggerEl = target;
        openComposerModal("text", id);
        break;
      case "composer-insert-prompt": {
        const ta = document.getElementById("vl-composer-text");
        if (ta) {
          ta.value = ta.value ? `${ta.value}\n\nWhat practices have worked best for your team?` : "Sharing a quick lesson from this week's design review: clarity beats novelty every time.\n\n#DesignSystems #ProductDesign";
          ta.dispatchEvent(new Event("input"));
          ta.focus();
        }
        break;
      }
      case "composer-insert-emoji": {
        const ta = document.getElementById("vl-composer-text");
        if (ta) {
          ta.value += " 🙌";
          ta.dispatchEvent(new Event("input"));
          ta.focus();
        }
        break;
      }
      case "composer-insert-hashtag": {
        const ta = document.getElementById("vl-composer-text");
        if (ta) {
          ta.value += (ta.value && !ta.value.endsWith(" ") ? " " : "") + "#DesignSystems";
          ta.dispatchEvent(new Event("input"));
          ta.focus();
        }
        break;
      }
      case "react-post":
        store.reactToPost(id, target.dataset.reaction || "like");
        break;
      case "toggle-comments":
        if (viewCtx.openComments.has(id)) {
          viewCtx.openComments.delete(id);
          render();
        } else {
          viewCtx.openComments.add(id);
          render();
          setTimeout(() => {
            document.querySelector(`[data-form="comment"][data-post-id="${CSS.escape(id)}"] input`)?.focus();
          }, 20);
        }
        break;
      case "toggle-comment-like":
        store.toggleCommentLike(target.dataset.postId, target.dataset.commentId);
        break;
      case "toggle-repost":
        store.toggleRepost(id);
        showToast(store.getPost(id)?.reposted ? "Reposted to your network." : "Repost removed.");
        break;
      case "open-post-menu":
        showPostMenu(target, id);
        break;
      case "toggle-save-post": {
        const saved = store.toggleSavePost(id);
        closePopover();
        showToast(saved ? "Post saved." : "Removed from saved items.", saved ? "View" : null, () => navigate("#/saved"));
        break;
      }
      case "copy-post-link":
        closePopover();
        showToast("Simulated post link copied.");
        break;
      case "embed-post":
        closePopover();
        openModal({
          title: "Embed this post",
          bodyHtml: `<textarea class="vl-textarea" readonly>&lt;iframe src="index.html#/post/${esc(id)}" width="552" height="420"&gt;&lt;/iframe&gt;</textarea>`
        });
        break;
      case "hide-post":
        closePopover();
        store.hidePost(id);
        showToast("Post hidden from your feed.", "Undo", () => store.unhidePost(id));
        break;
      case "unhide-post":
        store.unhidePost(id);
        break;
      case "mute-author":
        closePopover();
        store.muteAuthor(id);
        showToast("Posts by this author are now hidden in this session.");
        break;
      case "report-post":
        closePopover();
        showToast("Thanks for letting us know (recorded locally).");
        break;
      case "confirm-delete-post":
        closePopover();
        openModal({
          title: "Delete post?",
          bodyHtml: `<p style="margin:0;font-size:14px;">Are you sure you want to permanently remove this post from your local feed?</p>`,
          footHtml: `
            <button type="button" class="vl-btn vl-btn--outline-dark" data-action="close-modal">Cancel</button>
            <button type="button" class="vl-btn vl-btn--primary" style="background:var(--vl-red);" id="vl-confirm-del">Delete</button>`,
          onMount: (modal) => {
            modal.querySelector("#vl-confirm-del").addEventListener("click", () => {
              store.deletePost(id);
              closeModal();
              showToast("Post deleted.");
              if (currentRoute.name === "post") navigate("#/feed");
            });
          }
        });
        break;
      case "expand-post-text":
        viewCtx.expandedPosts.add(id);
        render();
        break;
      case "toggle-video-play": {
        const media = target.closest("[data-video-post]");
        const fill = media?.querySelector(".vl-video-progress__fill");
        const iconWrap = media?.querySelector(".vl-video-play-btn");
        if (!fill || !iconWrap) break;
        if (videoInterval && media.dataset.playing === "true") {
          clearInterval(videoInterval);
          videoInterval = null;
          media.dataset.playing = "false";
          iconWrap.innerHTML = ICONS.play;
        } else {
          if (videoInterval) clearInterval(videoInterval);
          let pct = parseFloat(fill.style.width) || 0;
          media.dataset.playing = "true";
          iconWrap.innerHTML = ICONS.pause;
          videoInterval = setInterval(() => {
            pct += 4;
            if (pct >= 100) {
              pct = 0;
              clearInterval(videoInterval);
              videoInterval = null;
              media.dataset.playing = "false";
              iconWrap.innerHTML = ICONS.play;
            }
            fill.style.width = `${pct}%`;
          }, 220);
        }
        break;
      }
      case "open-send-post": {
        const peers = store.state.profiles.filter((p) => p.id !== store.state.currentUserId);
        openModal({
          title: "Send post in message",
          bodyHtml: `
            <div class="vl-field">
              <label for="vl-sp-to">Send to</label>
              <select id="vl-sp-to" class="vl-select">${peers.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}</select>
            </div>
            <div class="vl-field">
              <label for="vl-sp-note">Optional note</label>
              <textarea id="vl-sp-note" class="vl-textarea" placeholder="Thought you'd find this relevant…"></textarea>
            </div>`,
          footHtml: `<button type="button" class="vl-btn vl-btn--primary" id="vl-sp-send">Send</button>`,
          onMount: (modal) => {
            modal.querySelector("#vl-sp-send").addEventListener("click", () => {
              const pid = modal.querySelector("#vl-sp-to").value;
              const note = modal.querySelector("#vl-sp-note").value.trim();
              const conv = store.getOrCreateConversation(pid);
              store.sendMessage(conv.id, note ? `${note}\n[Shared post #${id}]` : `Shared a post from your feed (#${id}).`);
              closeModal();
              showToast("Post sent locally.", "Open chat", () => navigate(`#/messaging/${conv.id}`));
            });
          }
        });
        break;
      }
      case "toggle-follow": {
        const nowFollowing = store.toggleFollow(id);
        const p = store.getProfile(id);
        showToast(nowFollowing ? `You’re now following ${p?.name || "this profile"}.` : `Unfollowed ${p?.name || "this profile"}.`);
        break;
      }
      case "connect-profile":
        store.sendConnectionRequest(id);
        showToast(`Invitation sent to ${store.getProfile(id)?.name || "member"}.`);
        break;
      case "cancel-connect":
        store.cancelConnectionRequest(id);
        showToast("Invitation withdrawn.");
        break;
      case "accept-request": {
        const req = store.acceptRequest(id);
        showToast(`Connected with ${store.getProfile(req?.profileId)?.name || "member"}.`);
        break;
      }
      case "ignore-request":
        store.ignoreRequest(id);
        showToast("Invitation ignored.");
        break;
      case "remove-connection":
        store.removeConnection(id);
        closeModal();
        showToast("Connection removed.");
        break;
      case "dismiss-suggestion":
        store.dismissSuggestion(id);
        break;
      case "dismiss-hiring-card":
        store.updateUI({ hiringCardDismissed: true });
        break;
      case "dismiss-viewers-card":
        store.updateUI({ profileViewersDismissed: true });
        break;
      case "toggle-news-expand":
        store.updateUI({ newsExpanded: !store.state.ui.newsExpanded });
        break;
      case "open-news": {
        const n = store.state.news.find((x) => x.id === id);
        if (n) {
          openModal({
            title: n.title,
            bodyHtml: `<div style="font-size:12px;color:var(--vl-text-secondary);margin-bottom:10px;">${esc(n.time)} • ${esc(n.readers)}</div><p style="margin:0;font-size:14px;line-height:1.55;">${esc(n.summary)}</p>`
          });
        }
        break;
      }
      case "open-puzzle":
        openZipPuzzleModal();
        break;
      case "set-network-tab":
        store.updateUI({ networkTab: target.dataset.tab });
        navigate(`#/network/${target.dataset.tab}`);
        break;
      case "set-catchup-filter":
        store.updateUI({ catchUpFilter: target.dataset.filter });
        break;
      case "toggle-catchup-like":
        store.toggleCatchUpLike(id);
        break;
      case "mark-catchup-read":
        store.markCatchUpRead(id);
        break;
      case "send-congrats": {
        const conv = store.getOrCreateConversation(target.dataset.profileId);
        store.sendMessage(conv.id, target.dataset.text.replace(/\.\.\.$/, "!"));
        store.markCatchUpRead(target.dataset.itemId);
        showToast("Congratulations message sent!", "Open chat", () => navigate(`#/messaging/${conv.id}`));
        break;
      }
      case "open-connections-modal":
        openConnectionsListModal("connections");
        break;
      case "open-following-modal":
        openConnectionsListModal("following");
        break;
      case "toggle-jobs-prefs":
        store.updateUI({ jobsPrefsCollapsed: !store.state.ui.jobsPrefsCollapsed });
        break;
      case "set-jobs-section":
        store.updateUI({ jobsSection: target.dataset.section });
        break;
      case "open-job-detail":
        openJobDetailModal(id);
        break;
      case "toggle-save-job": {
        const s = store.toggleSaveJob(id);
        showToast(s ? "Job saved." : "Removed from saved jobs.");
        break;
      }
      case "dismiss-job":
        store.dismissJob(id);
        showToast("Job dismissed from recommendations.");
        break;
      case "open-job-prefs":
        openModal({
          title: "Job preferences",
          bodyHtml: `
            <div class="vl-field"><label for="vl-jp-titles">Job titles</label><input id="vl-jp-titles" class="vl-input" value="${esc(store.state.jobPreferences.titles)}" /></div>
            <div class="vl-field"><label for="vl-jp-loc">Preferred locations</label><input id="vl-jp-loc" class="vl-input" value="${esc(store.state.jobPreferences.locations)}" /></div>`,
          footHtml: `<button type="button" class="vl-btn vl-btn--primary" id="vl-jp-save">Save</button>`,
          onMount: (modal) => {
            modal.querySelector("#vl-jp-save").addEventListener("click", () => {
              store.state.jobPreferences.titles = modal.querySelector("#vl-jp-titles").value.trim() || "Product Designer";
              store.state.jobPreferences.locations = modal.querySelector("#vl-jp-loc").value.trim() || "Remote";
              store.persist();
              closeModal();
              render();
              showToast("Job preferences saved.");
            });
          }
        });
        break;
      case "set-msg-filter":
        store.updateUI({ msgFilter: target.dataset.filter });
        break;
      case "select-conv":
        store.state.ui.activeConversationId = id;
        store.markConversationRead(id, false);
        break;
      case "toggle-conv-star":
        store.toggleConversationStar(id);
        break;
      case "toggle-conv-unread": {
        const c = store.state.conversations.find((x) => x.id === id);
        if (c) store.markConversationRead(id, !c.unread);
        break;
      }
      case "open-new-message":
        lastTriggerEl = target;
        openNewMessageModal();
        break;
      case "message-profile": {
        const conv = store.getOrCreateConversation(id);
        closeModal();
        navigate(`#/messaging/${conv.id}`);
        break;
      }
      case "insert-msg-emoji": {
        const input = document.getElementById("vl-msg-compose-input");
        if (input) {
          input.value += " 😊";
          input.focus();
        }
        break;
      }
      case "toggle-msg-dock":
        store.updateUI({ msgDockOpen: !store.state.ui.msgDockOpen });
        break;
      case "open-dock-chat":
        store.markConversationRead(id, false);
        store.updateUI({ msgDockConvId: id });
        break;
      case "close-dock-chat":
        store.updateUI({ msgDockConvId: null });
        break;
      case "nav-conv":
        store.updateUI({ msgDockConvId: null, msgDockOpen: false });
        navigate(`#/messaging/${id}`);
        break;
      case "set-notif-filter":
        store.updateUI({ notifFilter: target.dataset.filter });
        break;
      case "open-notif": {
        const n = store.state.notifications.find((x) => x.id === id);
        if (!n) break;
        store.markNotificationRead(id, false);
        if (n.targetType === "post") navigate(`#/post/${n.targetId}`);
        else if (n.targetType === "profile") navigate(`#/profile/${n.targetId}`);
        else if (n.targetType === "jobs") navigate("#/jobs");
        break;
      }
      case "notif-cta": {
        const ca = target.dataset.ctaAction;
        const tid = target.dataset.targetId;
        store.markNotificationRead(target.dataset.notifId, false);
        if (ca === "open-job") openJobDetailModal(tid);
        else if (ca === "open-profile") navigate(`#/profile/${tid}`);
        else if (ca === "message-profile") {
          const conv = store.getOrCreateConversation(tid);
          navigate(`#/messaging/${conv.id}`);
        }
        break;
      }
      case "open-notif-menu":
        showNotifMenu(target, id);
        break;
      case "toggle-notif-read": {
        const n = store.state.notifications.find((x) => x.id === id);
        if (n) store.markNotificationRead(id, !n.unread);
        closePopover();
        break;
      }
      case "delete-notif":
        store.deleteNotification(id);
        closePopover();
        break;
      case "mark-all-notifs-read":
        store.markAllNotificationsRead();
        showToast("All notifications marked as read.");
        break;
      case "open-edit-profile":
        lastTriggerEl = target;
        openEditProfileModal();
        break;
      case "open-contact-info": {
        const p = store.getProfile(id);
        openModal({
          title: p?.name || "Contact info",
          bodyHtml: `
            <div style="display:flex;flex-direction:column;gap:14px;font-size:14px;">
              <div><strong>Profile URL</strong><div style="color:var(--vl-blue);margin-top:2px;">linkedin.local/in/${esc(p?.id)}</div></div>
              ${p?.email ? `<div><strong>Email</strong><div style="color:var(--vl-blue);margin-top:2px;">${esc(p.email)}</div></div>` : ""}
              ${p?.website ? `<div><strong>Website</strong><div style="color:var(--vl-blue);margin-top:2px;">${esc(p.website)}</div></div>` : ""}
              <div><strong>Location</strong><div style="color:var(--vl-text-secondary);margin-top:2px;">${esc(p?.location)}</div></div>
            </div>`
        });
        break;
      }
      case "open-profile-more":
        openPopover(
          target,
          `<div class="vl-menu-list" style="min-width:200px;">
            <button type="button" class="vl-menu-item" data-action="open-contact-info" data-id="${esc(id)}">Contact info</button>
            <button type="button" class="vl-menu-item" style="color:var(--vl-red);" data-action="remove-connection" data-id="${esc(id)}">Remove connection</button>
          </div>`
        );
        break;
      case "set-rec-tab":
        viewCtx.recTab = target.dataset.tab;
        render();
        break;
      case "open-settings":
        closePopover();
        openSettingsModal();
        break;
      case "open-hiring-modal":
        closePopover();
        openModal({
          title: "Post a free job (simulated)",
          bodyHtml: `<p style="margin:0 0 12px;font-size:14px;color:var(--vl-text-secondary);">Hiring workflows are simulated locally. View current open roles in the Jobs section.</p>`,
          footHtml: `<button type="button" class="vl-btn vl-btn--primary" data-action="nav" data-route="jobs">Go to Jobs</button>`
        });
        break;
      case "open-premium-modal":
        closePopover();
        openModal({
          title: "LinkedIn Premium",
          bodyHtml: `<p style="margin:0;font-size:14px;line-height:1.5;color:var(--vl-text-secondary);">This offline recreation includes Premium upsell surfaces purely for visual fidelity to the current desktop interface. No subscription or payment is connected.</p>`
        });
        break;
      case "set-design-mode": {
        const mode = target.dataset.mode === "classic" ? "classic" : "redesign";
        rdPrefs.designMode = mode;
        saveRdPrefs();
        render();
        showToast(mode === "classic" ? "Viewing Classic 2026 LinkedIn." : "Viewing Editorial Redesign Concept.");
        break;
      }
      case "toggle-theme":
        rdPrefs.theme = rdPrefs.theme === "dark" ? "light" : "dark";
        saveRdPrefs();
        render();
        showToast(`Theme switched to ${rdPrefs.theme === "dark" ? "Obsidian Dark" : "Paper Light"}.`);
        break;
      case "toggle-focus":
        rdPrefs.focusMode = !rdPrefs.focusMode;
        saveRdPrefs();
        render();
        showToast(rdPrefs.focusMode ? "Focus mode on — sidebars & promos hidden." : "Focus mode off.");
        break;
      case "set-feed-topic":
        viewCtx.feedTopic = target.dataset.topic || "all";
        render();
        break;
      case "open-command-palette":
        lastTriggerEl = target;
        openCommandPalette();
        break;
      case "dismiss-concept-bar":
        rdPrefs.conceptBarHidden = true;
        saveRdPrefs();
        applyRdAttrs();
        break;
      case "restore-concept-bar":
        rdPrefs.conceptBarHidden = false;
        saveRdPrefs();
        applyRdAttrs();
        break;
      case "open-about-sim":
        closePopover();
        openModal({
          title: "About This Redesign Concept",
          bodyHtml: `<p style="margin:0;font-size:14px;line-height:1.6;color:var(--vl-text-secondary);">This is an unofficial, fan-made website redesign concept for LinkedIn built with vanilla HTML, CSS, and JavaScript. Use the top bar to compare <strong>Classic 2026 LinkedIn</strong> vs. the <strong>Editorial Redesign</strong> live, toggle <strong>Paper Light / Obsidian Dark</strong> themes, enter <strong>Focus Mode</strong>, or press <strong>⌘K / Ctrl+K</strong> to jump anywhere. All profiles, posts, jobs, and messages are fictional and stored locally in your browser.</p>`
        });
        break;
      case "close-modal":
        closeModal();
        break;
    }
  });

  /* Form submissions */
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (form.id === "vl-search-form") {
      e.preventDefault();
      const q = document.getElementById("vl-search-input")?.value || "";
      store.addRecentSearch(q);
      closeSearchDropdown();
      navigate(`#/search?q=${encodeURIComponent(q)}&type=all`);
      return;
    }
    if (form.dataset.form === "comment") {
      e.preventDefault();
      const input = form.querySelector('input[name="commentText"]');
      if (!input.value.trim()) return;
      store.addComment(form.dataset.postId, input.value);
      viewCtx.openComments.add(form.dataset.postId);
      input.value = "";
      return;
    }
    if (form.dataset.form === "message" || form.dataset.form === "dock-message") {
      e.preventDefault();
      const field = form.querySelector('[name="msgText"]');
      if (!field.value.trim()) return;
      store.sendMessage(form.dataset.convId, field.value);
      field.value = "";
    }
  });

  /* Live input handling */
  document.addEventListener("focusin", (e) => {
    if (e.target.id === "vl-search-input") {
      openSearchDropdown();
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "vl-search-input") {
      populateSearchDropdown(e.target.value);
    }
    if (e.target.id === "vl-msg-compose-input") {
      const btn = document.getElementById("vl-msg-send-btn");
      if (btn) btn.disabled = !e.target.value.trim();
    }
    if (e.target.id === "vl-msg-search-input") {
      store.state.ui.msgSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("vl-msg-search-input");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.dataset.action === "change-language") {
      store.updateUI({ language: e.target.value });
      showToast(`Language preference set to ${e.target.value}.`);
    }
  });

  /* Keyboard shortcuts & accessibility */
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (document.getElementById("vl-modal-root").hidden) {
        openCommandPalette();
      } else {
        closeModal();
      }
      return;
    }
    const modalRoot = document.getElementById("vl-modal-root");
    if (!modalRoot.hidden) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      trapFocus(modalRoot.querySelector(".vl-modal"), e);
      return;
    }
    if (e.key === "Escape") {
      closePopover();
      closeSearchDropdown();
    }
    if (e.key === "Enter" && e.target.id === "vl-msg-compose-input" && !e.shiftKey) {
      e.preventDefault();
      e.target.closest("form")?.requestSubmit();
    }
  });

  window.addEventListener("scroll", updateProfileStickyVisibility, { passive: true });
  window.addEventListener("hashchange", render);

  /* Bootstrap */
  store.subscribe(() => render());

  (async function boot() {
    try {
      await store.init();
      if (!location.hash) location.hash = "#/feed";
      render();
    } catch (err) {
      console.error("Initialization error:", err);
      const main = document.getElementById("vl-main-content");
      if (main) {
        main.innerHTML = `<div class="vl-card vl-empty-state"><h2 class="vl-empty-state__title">Could not initialize local data</h2><p class="vl-empty-state__copy">${esc(err.message)}</p></div>`;
      }
    }
  })();
})();
