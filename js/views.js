/* Full page views: Home, Network (Grow/Catch up), Jobs, Messaging, Notifications, Profile, Organization, Search, Saved, Post Detail */
(function () {
  "use strict";

  const { esc, formatNumber, formatRichText, totalReactions, topReactionTypes, sanitizeRichHtml, matchQuery } = window.VL_UTILS;
  const ICONS = window.VL_ICONS;
  const COMP = window.VL_COMP;

  /* ================================================================
     HOME FEED
     ================================================================ */
  function getGreetingPrefix() {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }

  function renderHomeView(uiState, viewCtx) {
    const store = window.VL_STORE;
    const me = store.getCurrentUser();
    const tab = store.state.ui.feedTab || "foryou";
    const sort = store.state.ui.feedSort || "top";
    const activeTopic = viewCtx.feedTopic || "all";
    const unreadNotifs = store.getUnreadNotificationCount();
    const isFocus = Boolean(viewCtx.focusMode);

    let posts = store.state.posts.filter((p) => {
      if (store.state.mutedAuthorIds.includes(p.authorId)) return false;
      if (tab === "network") {
        const inNet =
          p.authorId === me.id ||
          store.isConnected(p.authorId) ||
          store.isFollowing(p.authorId) ||
          (p.feedBuckets || []).includes("network");
        if (!inNet) return false;
      }
      if (activeTopic !== "all") {
        const needle = activeTopic.toLowerCase();
        const hay = `${p.body || ""} ${p.media?.title || ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    const topics = [
      { id: "all", label: "All signals" },
      { id: "designsystems", label: "#DesignSystems" },
      { id: "engineering", label: "#Engineering" },
      { id: "uxresearch", label: "#UXResearch" },
      { id: "accessibility", label: "#Accessibility" },
      { id: "reliability", label: "#Reliability" },
      { id: "opendata", label: "#OpenData" }
    ];

    if (sort === "recent") {
      posts = [...posts].sort((a, b) => (b.timestampMs || 0) - (a.timestampMs || 0));
    } else {
      posts = [...posts].sort((a, b) => {
        const aSelf = a.createdAt === "Just now" ? 1 : 0;
        const bSelf = b.createdAt === "Just now" ? 1 : 0;
        if (aSelf !== bSelf) return bSelf - aSelf;
        // Mirror LinkedIn's Top feed: combine engagement with freshness so recent visual posts lead the fold
        const ageHoursA = Math.max(1, (1797870000000 - (a.timestampMs || 0)) / 3600000);
        const ageHoursB = Math.max(1, (1797870000000 - (b.timestampMs || 0)) / 3600000);
        const aScore = (totalReactions(a.reactions) + (a.comments?.length || 0) * 8) / Math.pow(ageHoursA, 1.15);
        const bScore = (totalReactions(b.reactions) + (b.comments?.length || 0) * 8) / Math.pow(ageHoursB, 1.15);
        return bScore - aScore;
      });
    }

    const firstName = (me.name || "").split(/\s+/)[0];
    const hiringCard = !store.state.ui.hiringCardDismissed
      ? `
        <section class="vl-card vl-prompt-card" aria-label="Hiring prompt">
          <button type="button" class="vl-icon-btn vl-prompt-card__dismiss" data-action="dismiss-hiring-card" aria-label="Dismiss prompt">${ICONS.close}</button>
          <div class="vl-prompt-card__ring">
            ${me.avatar ? `<img src="${esc(me.avatar)}" alt="" />` : COMP.renderAvatar(me, 104)}
            <svg class="vl-prompt-card__arc" viewBox="0 0 112 112" aria-hidden="true">
              <defs>
                <clipPath id="vl-hiring-circle-clip"><circle cx="56" cy="56" r="56"/></clipPath>
                <path id="vl-hiring-text-curve" d="M 11 58 A 45 45 0 0 0 82 95"/>
              </defs>
              <g clip-path="url(#vl-hiring-circle-clip)">
                <path d="M 0 56 A 56 56 0 0 0 88 102" fill="none" stroke="#6f42c1" stroke-width="34" opacity="0.9"/>
                <text fill="#fff" font-size="9.5" font-weight="700" letter-spacing="0.1em">
                  <textPath href="#vl-hiring-text-curve" startOffset="16%">#HIRING</textPath>
                </text>
              </g>
            </svg>
          </div>
          <h2 class="vl-prompt-card__title">Hi ${esc(firstName)}, are you hiring?</h2>
          <p class="vl-prompt-card__sub">Share open roles with your network and surface qualified candidates faster.</p>
          <div class="vl-prompt-card__actions">
            <button type="button" class="vl-btn vl-btn--primary" data-action="open-hiring-modal">Yes, I’m hiring</button>
            <button type="button" class="vl-btn vl-btn--outline-blue" data-action="dismiss-hiring-card">No, not right now</button>
          </div>
        </section>`
      : "";

    return `
      <div class="vl-grid-3">
        ${COMP.renderHomeLeftSidebar()}
        <section class="vl-stack" aria-label="Feed">
          <section class="vl-editorial-hero vl-rd-only vl-rd-flex" aria-label="Daily briefing overview">
            <div class="vl-editorial-hero__top">
              <div>
                <div class="vl-editorial-hero__eyebrow"><span class="vl-editorial-hero__dot" aria-hidden="true"></span>Daily briefing · Signal over noise</div>
                <h1 class="vl-editorial-hero__title">${getGreetingPrefix()}, ${esc(firstName)}.<br /><em>Here’s what matters.</em></h1>
                <p class="vl-editorial-hero__sub">A calmer LinkedIn feed designed for thoughtful writing, sharp typography, and zero clutter.</p>
              </div>
              <div class="vl-editorial-hero__actions">
                <button type="button" class="vl-hero-chip-btn ${isFocus ? "is-active" : ""}" data-action="toggle-focus">${isFocus ? "Exit Focus" : "Focus mode"}</button>
                <button type="button" class="vl-hero-chip-btn" data-action="open-command-palette">⌘K</button>
              </div>
            </div>
            <div class="vl-editorial-hero__metrics">
              <button type="button" class="vl-hero-metric" data-action="open-profile" data-id="${esc(me.id)}">
                <span class="vl-hero-metric__val">${formatNumber(me.profileViewers)}</span>
                <span class="vl-hero-metric__label">Profile viewers</span>
              </button>
              <button type="button" class="vl-hero-metric" data-action="open-profile" data-id="${esc(me.id)}">
                <span class="vl-hero-metric__val">${formatNumber(me.postImpressions)}</span>
                <span class="vl-hero-metric__label">Post impressions</span>
              </button>
              <button type="button" class="vl-hero-metric" data-action="nav" data-route="notifications">
                <span class="vl-hero-metric__val">${formatNumber(unreadNotifs)}</span>
                <span class="vl-hero-metric__label">Unread alerts</span>
              </button>
            </div>
          </section>

          <div class="vl-topic-strip vl-rd-only vl-rd-flex" role="group" aria-label="Filter feed by topic">
            ${topics.map((t) => `<button type="button" class="vl-topic-chip ${activeTopic === t.id ? "is-active" : ""}" data-action="set-feed-topic" data-topic="${esc(t.id)}" aria-pressed="${activeTopic === t.id}">${esc(t.label)}</button>`).join("")}
          </div>

          <div class="vl-card vl-feed-tabs" role="tablist" aria-label="Feed filter">
            <button type="button" class="vl-feed-tab ${tab === "foryou" ? "is-active" : ""}" role="tab" aria-selected="${tab === "foryou"}" data-action="set-feed-tab" data-tab="foryou">For you</button>
            <button type="button" class="vl-feed-tab ${tab === "network" ? "is-active" : ""}" role="tab" aria-selected="${tab === "network"}" data-action="set-feed-tab" data-tab="network">Network</button>
          </div>

          ${hiringCard}

          <section class="vl-card vl-composer" aria-label="Create a post">
            <div class="vl-composer__top">
              <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(me.id)}" aria-label="View profile">${COMP.renderAvatar(me, 48)}</button>
              <button type="button" class="vl-composer__trigger" data-action="open-composer">Start a post</button>
            </div>
            <div class="vl-composer__actions">
              <button type="button" class="vl-composer__action vl-composer__action--video" data-action="open-composer" data-mode="video">${ICONS.video}<span>Video</span></button>
              <button type="button" class="vl-composer__action vl-composer__action--photo" data-action="open-composer" data-mode="photo">${ICONS.photo}<span>Photo</span></button>
              <button type="button" class="vl-composer__action vl-composer__action--article" data-action="open-composer" data-mode="article">${ICONS.article}<span>Write article</span></button>
            </div>
          </section>

          <div class="vl-sort-row">
            <button type="button" class="vl-sort-btn" id="vl-sort-trigger" data-action="toggle-sort-menu" aria-haspopup="menu" aria-expanded="false">
              <span>Sort by:</span>
              <strong>${sort === "recent" ? "Recent" : "Top"}</strong>
              ${ICONS.caretDown}
            </button>
          </div>

          ${posts.length
            ? posts.map((p) => COMP.renderPostCard(p, { expanded: viewCtx.expandedPosts.has(p.id), commentOpen: viewCtx.openComments.has(p.id) })).join("")
            : `<div class="vl-card vl-empty-state"><h3 class="vl-empty-state__title">No posts to show right now</h3><p class="vl-empty-state__copy">Switch back to For you or publish an update to start the conversation.</p><button type="button" class="vl-btn vl-btn--primary" data-action="open-composer">Start a post</button></div>`}
        </section>
        ${COMP.renderHomeRightSidebar()}
      </div>`;
  }

  /* ================================================================
     MY NETWORK (Grow / Catch up / Connections modal)
     ================================================================ */
  function renderNetworkView(subtab) {
    const store = window.VL_STORE;
    const activeTab = subtab || store.state.ui.networkTab || "grow";
    const incoming = store.state.connections.incomingRequests || [];
    const connectedIds = store.state.connections.connectedIds || [];
    const followingIds = store.state.connections.followingIds || [];
    const counts = store.state.connections.sidebarCounts || { groups: 6, events: 2, pages: 18, newsletters: 3 };
    const dismissed = store.state.connections.dismissedSuggestionIds || [];
    const suggestions = (store.state.connections.suggestionIds || [])
      .filter((id) => !connectedIds.includes(id) && !dismissed.includes(id) && !incoming.some((r) => r.profileId === id))
      .map((id) => store.getProfile(id))
      .filter(Boolean);

    const sidebar = `
      <aside class="vl-stack" aria-label="Manage my network">
        <section class="vl-card">
          <div class="vl-net-sidebar__title">Manage my network</div>
          <button type="button" class="vl-net-sidebar__row" data-action="open-connections-modal">
            <span class="vl-net-sidebar__row-left">${ICONS.networkOutline}<span>Connections</span></span>
            <span>${connectedIds.length}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="open-following-modal">
            <span class="vl-net-sidebar__row-left">${ICONS.userSingle}<span>Following &amp; followers</span></span>
            <span>${followingIds.length}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="open-about-sim">
            <span class="vl-net-sidebar__row-left">${ICONS.groups}<span>Groups</span></span>
            <span>${counts.groups}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="open-about-sim">
            <span class="vl-net-sidebar__row-left">${ICONS.events}<span>Events</span></span>
            <span>${counts.events}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="open-about-sim">
            <span class="vl-net-sidebar__row-left">${ICONS.building}<span>Pages</span></span>
            <span>${counts.pages}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="nav" data-route="saved">
            <span class="vl-net-sidebar__row-left">${ICONS.newsletters}<span>Newsletters</span></span>
            <span>${counts.newsletters}</span>
          </button>
          <button type="button" class="vl-net-sidebar__row" data-action="open-about-sim">
            <span class="vl-net-sidebar__row-left">${ICONS.shield}<span>Network verifications</span></span>
          </button>
        </section>
        ${COMP.renderPremiumAdCard()}
        ${COMP.renderCompactFooter()}
      </aside>`;

    let mainContent = "";
    if (activeTab === "catchup") {
      const filter = store.state.ui.catchUpFilter || "all";
      const allCatch = store.state.connections.catchUpItems || [];
      const items = filter === "all" ? allCatch : allCatch.filter((c) => c.category === filter);
      const pill = (id, label) => `<button type="button" class="vl-pill ${filter === id ? "is-active" : ""}" data-action="set-catchup-filter" data-filter="${id}">${label}</button>`;
      mainContent = `
        <section class="vl-card">
          <div style="padding:12px 16px;" class="vl-pill-bar">
            ${pill("all", "All")}
            ${pill("job-change", "Job changes")}
            ${pill("birthday", "Birthdays")}
            ${pill("work-anniversary", "Work anniversaries")}
            ${pill("education", "Education")}
          </div>
          ${items.length
            ? items
                .map((item) => {
                  const p = store.getProfile(item.profileId);
                  return `
                    <div class="vl-catchup-row ${item.unread ? "is-unread" : ""}">
                      <span class="vl-unread-dot ${item.unread ? "" : "vl-unread-dot--spacer"}" aria-hidden="true"></span>
                      <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(p?.id)}">${COMP.renderAvatar(p, 56)}</button>
                      <div class="vl-catchup-row__body">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                          <button type="button" class="vl-invite-row__name" data-action="open-profile" data-id="${esc(p?.id)}">${esc(p?.name || "Connection")}</button>
                          <button type="button" class="vl-icon-btn" data-action="mark-catchup-read" data-id="${esc(item.id)}" aria-label="Mark as read">${ICONS.ellipsis}</button>
                        </div>
                        <p class="vl-catchup-row__text">${esc(item.text)}${item.highlight ? ` <strong>${esc(item.highlight)}</strong>` : ""}</p>
                        <div class="vl-catchup-row__footer">
                          <button type="button" class="vl-btn vl-btn--outline-blue" data-action="send-congrats" data-profile-id="${esc(p?.id)}" data-text="${esc(item.cta)}" data-item-id="${esc(item.id)}">
                            ${ICONS.sendSm}<span>${esc(item.cta)}</span>
                          </button>
                          <div class="vl-catchup-row__reactions">
                            <button type="button" class="vl-post__action ${item.liked ? "is-reacted-like" : ""}" data-action="toggle-catchup-like" data-id="${esc(item.id)}" aria-label="Like update">
                              ${item.liked ? ICONS.likeFilled : ICONS.like}<span>${item.likes}</span>
                            </button>
                            <span style="display:inline-flex;align-items:center;gap:4px;font-size:13px;">${ICONS.comment}<span>${item.comments || ""}</span></span>
                          </div>
                        </div>
                      </div>
                    </div>`;
                })
                .join("")
            : `<div class="vl-empty-state"><h3 class="vl-empty-state__title">No updates in this filter</h3><p class="vl-empty-state__copy">Try switching back to All to see milestones across your connections.</p></div>`}
        </section>`;
    } else {
      mainContent = `
        <section class="vl-card">
          <div class="vl-section-head">
            <h2 class="vl-section-head__title">${incoming.length ? `Invitations (${incoming.length})` : "No pending invitations"}</h2>
            <button type="button" class="vl-btn vl-btn--ghost vl-btn--sm" data-action="open-connections-modal">Manage</button>
          </div>
          ${incoming
            .map((req) => {
              const p = store.getProfile(req.profileId);
              if (!p) return "";
              return `
                <div class="vl-invite-row">
                  <div class="vl-invite-row__info">
                    <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(p.id)}">${COMP.renderAvatar(p, 56)}</button>
                    <div style="min-width:0;flex:1 1 auto;">
                      <button type="button" class="vl-invite-row__name" data-action="open-profile" data-id="${esc(p.id)}">${esc(p.name)} ${COMP.renderVerified(p.verified)}</button>
                      <div class="vl-invite-row__headline">${esc(p.headline)}</div>
                      <div style="font-size:12px;color:var(--vl-text-secondary);margin-top:2px;">${esc(req.sentAt)}</div>
                      ${req.note ? `<div class="vl-invite-row__note">${esc(req.note)}</div>` : ""}
                    </div>
                  </div>
                  <div class="vl-invite-row__actions">
                    <button type="button" class="vl-btn vl-btn--ghost" data-action="ignore-request" data-id="${esc(req.id)}">Ignore</button>
                    <button type="button" class="vl-btn vl-btn--outline-blue" data-action="accept-request" data-id="${esc(req.id)}">Accept</button>
                  </div>
                </div>`;
            })
            .join("")}
        </section>

        <section class="vl-card">
          <div class="vl-section-head">
            <h2 class="vl-section-head__title">Wind down with a puzzle</h2>
            <div class="vl-carousel-arrows">
              <button type="button" class="vl-carousel-arrow" disabled aria-label="Previous puzzles">${ICONS.chevronLeft}</button>
              <button type="button" class="vl-carousel-arrow" aria-label="Next puzzles" data-action="open-puzzle">${ICONS.chevronRight}</button>
            </div>
          </div>
          <div class="vl-puzzle-carousel">
            ${store.state.puzzles
              .map((pz) => {
                const icon = pz.id === "zip" ? ICONS.puzzleIconZip : pz.id === "sumbreak" ? ICONS.puzzleIconSumbreak : ICONS.puzzleIconQueens;
                return `
              <div class="vl-puzzle-mini-card">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <div style="flex:0 0 40px;display:flex;">${icon}</div>
                  <div style="min-width:0;">
                    <div style="font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pz.name)}</div>
                    <div style="font-size:11px;color:var(--vl-text-secondary);white-space:nowrap;">${esc(pz.players)}</div>
                  </div>
                </div>
                <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="open-puzzle">Solve</button>
              </div>`;
              })
              .join("")}
          </div>
        </section>

        ${!store.state.ui.profileViewersDismissed
          ? `
        <section class="vl-card">
          <div class="vl-section-head">
            <div>
              <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--vl-text-secondary);margin-bottom:2px;">${ICONS.premiumSquareSm}<span>Premium</span></div>
              <h2 class="vl-section-head__title">People who viewed your profile</h2>
            </div>
            <div class="vl-carousel-arrows">
              <button type="button" class="vl-carousel-arrow" disabled aria-label="Previous">${ICONS.chevronLeft}</button>
              <button type="button" class="vl-carousel-arrow" aria-label="Next" data-action="open-premium-modal">${ICONS.chevronRight}</button>
              <button type="button" class="vl-icon-btn" data-action="dismiss-viewers-card" aria-label="Dismiss">${ICONS.close}</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:0 16px 16px;">
            ${["Product Lead at Redwood Cloud", "Someone at Northwave Systems", "Researcher at Pacific Grid"]
              .map(
                (label, idx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--vl-border-subtle);border-radius:8px;padding:12px;">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <span style="width:42px;height:42px;border-radius:50%;background:${["#9eb5ca", "#b8a99a", "#a3b8a2"][idx]};filter:blur(2px);flex:0 0 42px;"></span>
                  <div style="font-size:13px;font-weight:600;line-height:1.25;">${esc(label)}</div>
                </div>
                <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="open-premium-modal">View</button>
              </div>`
              )
              .join("")}
          </div>
        </section>`
          : ""}

        <section class="vl-card">
          <div class="vl-section-head">
            <h2 class="vl-section-head__title">People you may know based on your recent activity</h2>
            <button type="button" class="vl-btn vl-btn--ghost vl-btn--sm" data-action="nav" data-route="search" data-q="a">Show all</button>
          </div>
          ${suggestions.length
            ? `<div class="vl-pymk-grid">
                ${suggestions
                  .map((p, idx) => {
                    const pending = store.isPendingOutgoing(p.id);
                    const mutuals = store.getMutualProfiles(p);
                    return `
                      <article class="vl-pymk-card">
                        <div class="vl-pymk-card__cover vl-pymk-card__cover--v${idx % 4}"></div>
                        <button type="button" class="vl-pymk-card__dismiss" data-action="dismiss-suggestion" data-id="${esc(p.id)}" aria-label="Dismiss ${esc(p.name)}">${ICONS.close}</button>
                        <button type="button" class="vl-pymk-card__avatar" style="border:0;background:transparent;padding:0;" data-action="open-profile" data-id="${esc(p.id)}">${COMP.renderAvatar(p, 88)}</button>
                        <div class="vl-pymk-card__body">
                          <button type="button" class="vl-pymk-card__name" data-action="open-profile" data-id="${esc(p.id)}">${esc(p.name)} ${COMP.renderVerified(p.verified)}</button>
                          <div class="vl-pymk-card__headline">${esc(p.headline)}</div>
                          <div class="vl-pymk-card__mutuals">${mutuals.length ? `${mutuals.length} mutual connection${mutuals.length > 1 ? "s" : ""}` : "Suggested for you"}</div>
                          <div class="vl-pymk-card__cta">
                            ${pending
                              ? `<button type="button" class="vl-btn vl-btn--outline-dark vl-btn--full" data-action="cancel-connect" data-id="${esc(p.id)}">Pending</button>`
                              : `<button type="button" class="vl-btn vl-btn--outline-blue vl-btn--full" data-action="connect-profile" data-id="${esc(p.id)}">${ICONS.userPlus}<span>Connect</span></button>`}
                          </div>
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>`
            : `<div class="vl-empty-state"><p class="vl-empty-state__copy">You've reviewed all current suggestions.</p></div>`}
        </section>`;
    }

    return `
      <div class="vl-grid-2-wide-right">
        ${sidebar}
        <section class="vl-stack-lg" aria-label="My Network">
          <div class="vl-card vl-tabs-green" role="tablist">
            <button type="button" class="vl-tab-green ${activeTab === "grow" ? "is-active" : ""}" role="tab" aria-selected="${activeTab === "grow"}" data-action="set-network-tab" data-tab="grow">Grow</button>
            <button type="button" class="vl-tab-green ${activeTab === "catchup" ? "is-active" : ""}" role="tab" aria-selected="${activeTab === "catchup"}" data-action="set-network-tab" data-tab="catchup">Catch up</button>
          </div>
          ${mainContent}
        </section>
      </div>`;
  }

  /* ================================================================
     JOBS (/jobs)
     ================================================================ */
  function renderJobsView() {
    const store = window.VL_STORE;
    const section = store.state.ui.jobsSection || "recommended";
    const collapsed = store.state.ui.jobsPrefsCollapsed;
    const dismissed = store.state.dismissedJobIds || [];
    const saved = store.state.savedJobIds || [];
    const applied = store.state.appliedJobIds || [];

    const jobs = store.state.jobs.filter((j) => {
      if (section === "saved") return saved.includes(j.id);
      if (section === "applied") return applied.includes(j.id);
      return !dismissed.includes(j.id);
    });

    const titleMap = {
      recommended: "Jobs that match your profile",
      saved: `Saved jobs (${saved.length})`,
      applied: `Applied jobs (${applied.length})`
    };

    return `
      <div class="vl-grid-2-wide-right">
        <aside class="vl-stack" aria-label="Jobs sidebar">
          ${COMP.renderMiniProfileCard()}
          <section class="vl-card vl-quick-links">
            <button type="button" class="vl-quick-links__item" data-action="open-job-prefs" style="padding:11px 16px;font-size:14px;">
              <span class="vl-quick-links__icon">${ICONS.list}</span><span>Preferences</span>
            </button>
            <button type="button" class="vl-quick-links__item" data-action="set-jobs-section" data-section="saved" style="padding:11px 16px;font-size:14px;${section !== "recommended" ? "color:var(--vl-blue);" : ""}">
              <span class="vl-quick-links__icon">${ICONS.bookmark}</span><span>Job tracker${saved.length + applied.length > 0 ? ` (${saved.length + applied.length})` : ""}</span>
            </button>
            <button type="button" class="vl-quick-links__item" data-action="open-premium-modal" style="padding:11px 16px;font-size:14px;">
              <span class="vl-quick-links__icon">${ICONS.premiumSquareSm}</span><span>My Career Insights</span>
            </button>
            <div class="vl-menu-divider"></div>
            <button type="button" class="vl-quick-links__item" data-action="open-hiring-modal" style="padding:11px 16px;font-size:14px;color:var(--vl-blue);">
              <span class="vl-quick-links__icon" style="color:var(--vl-blue);">${ICONS.compose}</span><span>Post a free job</span>
            </button>
          </section>
          ${COMP.renderCompactFooter()}
        </aside>

        <section class="vl-stack-lg" aria-label="Job listings">
          <div class="vl-card vl-jobs-prefs-card">
            <button type="button" class="vl-icon-btn" style="position:absolute;top:12px;right:12px;" data-action="toggle-jobs-prefs" aria-label="${collapsed ? "Expand" : "Collapse"} preferences card">${collapsed ? ICONS.chevronDown : ICONS.chevronUp}</button>
            ${!collapsed ? `
              <div class="vl-jobs-skeleton" aria-hidden="true">
                <div class="vl-jobs-skeleton__title">Jobs based on your preferences</div>
                <div class="vl-jobs-skeleton__row">
                  <span style="width:28px;height:28px;border-radius:4px;background:#e06a1a;"></span>
                  <div class="vl-jobs-skeleton__bars"><div class="vl-skeleton-bar" style="width:65%;"></div><div class="vl-skeleton-bar" style="width:92%;"></div></div>
                </div>
                <div class="vl-jobs-skeleton__row">
                  <span style="width:28px;height:28px;border-radius:4px;background:#c5beb4;"></span>
                  <div class="vl-jobs-skeleton__bars"><div class="vl-skeleton-bar" style="width:50%;"></div><div class="vl-skeleton-bar" style="width:86%;"></div></div>
                </div>
              </div>
              <h2 style="margin:0 0 12px;font-size:20px;font-weight:600;">Tell us what you’re looking for to get matching jobs</h2>
              <p style="margin:0 0 14px;font-size:13px;color:var(--vl-text-secondary);">Current: ${esc(store.state.jobPreferences.titles)} · ${esc(store.state.jobPreferences.locations)}</p>
              <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--lg" data-action="open-job-prefs">Update job preferences</button>`
            : `<div style="text-align:left;font-weight:600;font-size:15px;">Job preferences: <span style="font-weight:400;color:var(--vl-text-secondary);">${esc(store.state.jobPreferences.titles)}</span></div>`}
          </div>

          <section class="vl-card">
            <div style="padding:16px 16px 8px;">
              <h2 style="margin:0;font-size:20px;font-weight:600;">${esc(titleMap[section])}</h2>
              <p style="margin:2px 0 0;font-size:13px;color:var(--vl-text-secondary);">Based on your profile and job criteria</p>
            </div>
            ${jobs.length
              ? jobs
                  .map((j) => {
                    const org = store.getOrg(j.orgId);
                    const isSaved = saved.includes(j.id);
                    const isApplied = applied.includes(j.id);
                    return `
                      <article class="vl-job-row">
                        <button type="button" style="border:0;background:transparent;padding:0;" data-action="open-org" data-id="${esc(j.orgId)}">${window.vlOrgLogoSvg(org, 56)}</button>
                        <div class="vl-job-row__body">
                          <button type="button" class="vl-job-row__title" data-action="open-job-detail" data-id="${esc(j.id)}">${esc(j.title)} ${COMP.renderVerified(org?.verified)}</button>
                          <div class="vl-job-row__company">${esc(j.company)} · ${esc(j.location)}</div>
                          ${j.topApplicant ? `<div class="vl-job-row__hint">${ICONS.premiumSquareSm}<span>You’d be a top applicant</span></div>` : ""}
                          <div class="vl-job-row__meta">
                            <span>${esc(j.promoted ? "Promoted" : j.posted)}</span>
                            ${j.earlyApplicant && !isApplied ? `<span>•</span><span class="vl-job-early">Be an early applicant</span>` : ""}
                            ${isApplied ? `<span>•</span><span class="vl-job-applied">✓ Applied</span>` : ""}
                            ${j.easyApply ? `<span>•</span><span style="display:inline-flex;align-items:center;gap:4px;">${ICONS.linkedinInMini} Easy Apply</span>` : ""}
                            <span>•</span><span>${esc(j.salary)}</span>
                          </div>
                          <div class="vl-job-tags vl-rd-only vl-rd-flex">
                            <span class="vl-job-tag vl-job-tag--${esc((j.workType || "hybrid").toLowerCase().replace(/[^a-z]/g, ""))}">${esc(j.workType || "Hybrid")}</span>
                            <span class="vl-job-tag vl-job-tag--salary">${esc(j.salary)}</span>
                            ${j.earlyApplicant && !isApplied ? `<span class="vl-job-tag vl-job-tag--remote">Early applicant</span>` : ""}
                          </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px;">
                          <button type="button" class="vl-icon-btn" data-action="toggle-save-job" data-id="${esc(j.id)}" aria-label="${isSaved ? "Unsave job" : "Save job"}">${isSaved ? ICONS.bookmark : ICONS.bookmarkOutline}</button>
                          ${section === "recommended" ? `<button type="button" class="vl-icon-btn" data-action="dismiss-job" data-id="${esc(j.id)}" aria-label="Dismiss job">${ICONS.close}</button>` : ""}
                        </div>
                      </article>`;
                  })
                  .join("")
              : `<div class="vl-empty-state"><h3 class="vl-empty-state__title">No jobs here yet</h3><p class="vl-empty-state__copy">Save or apply to roles from Top job picks to track them here.</p><button type="button" class="vl-btn vl-btn--outline-blue" data-action="set-jobs-section" data-section="recommended">Browse matching jobs</button></div>`}
            <button type="button" class="vl-card-footer-btn" data-action="set-jobs-section" data-section="recommended">Show all ${ICONS.arrowRight}</button>
            <div class="vl-jobs-upsell">
              <div style="display:flex;align-items:center;gap:12px;">
                ${COMP.renderAvatar(store.getCurrentUser(), 40)}
                <div>
                  <div style="font-size:14px;font-weight:600;">See the full list of jobs where you’d be a top applicant</div>
                  <div style="font-size:12px;color:var(--vl-text-secondary);margin-top:2px;">Millions of members use Premium</div>
                </div>
              </div>
              <button type="button" class="vl-btn vl-btn--gold vl-btn--sm" data-action="open-premium-modal">Activate Premium for $0</button>
            </div>
          </section>
        </section>
      </div>`;
  }

  /* ================================================================
     MESSAGING (/messaging)
     ================================================================ */
  function renderMessagingView() {
    const store = window.VL_STORE;
    const ui = store.state.ui;
    const filter = ui.msgFilter || "focused";
    const query = ui.msgSearch || "";

    const convs = store.state.conversations.filter((c) => {
      const p = store.getProfile(c.participantId);
      const matchesFilter = filter === "focused" || (c.categories || []).includes(filter) || (filter === "unread" && c.unread) || (filter === "starred" && c.starred);
      const matchesSearch = !query || matchQuery(p?.name, query) || c.messages.some((m) => matchQuery(m.text, query));
      return matchesFilter && matchesSearch;
    });

    let activeConv = store.state.conversations.find((c) => c.id === ui.activeConversationId);
    if (!activeConv && convs.length) activeConv = convs[0];
    const peer = activeConv ? store.getProfile(activeConv.participantId) : null;

    const filterPill = (id, label) => `<button type="button" class="vl-pill ${filter === id ? "is-active" : ""}" data-action="set-msg-filter" data-filter="${id}">${label}</button>`;

    let lastDay = "";
    const messagesHtml = activeConv?.messages.length
      ? activeConv.messages
          .map((m) => {
            const sender = store.getProfile(m.senderId);
            const isSelf = m.senderId === store.state.currentUserId;
            const sep = m.dayLabel && m.dayLabel !== lastDay ? `<div class="vl-msg-day-sep">${esc(m.dayLabel)}</div>` : "";
            lastDay = m.dayLabel || lastDay;
            return `
              ${sep}
              <div class="vl-msg-item ${isSelf ? "is-self" : ""}">
                <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(sender?.id)}">${COMP.renderAvatar(sender, 40)}</button>
                <div style="min-width:0;flex:1 1 auto;">
                  <div class="vl-msg-item__head">
                    <button type="button" style="border:0;background:transparent;padding:0;font-weight:600;" data-action="open-profile" data-id="${esc(sender?.id)}">${esc(sender?.name || "Member")}</button>
                    ${sender?.pronouns ? `<span style="font-size:12px;color:var(--vl-text-secondary);">(${esc(sender.pronouns)})</span>` : ""}
                    <span class="vl-msg-item__time">· ${esc(m.time)}</span>
                  </div>
                  <div class="vl-msg-item__text">${esc(m.text)}</div>
                </div>
              </div>`;
          })
          .join("")
      : `<div class="vl-empty-state"><h3 class="vl-empty-state__title">${peer ? `Start a conversation with ${esc(peer.name)}` : "No conversation selected"}</h3><p class="vl-empty-state__copy">Messages sent here stay stored locally in your browser.</p></div>`;

    return `
      <div class="vl-grid-messaging">
        <section class="vl-card vl-msg-shell" aria-label="Messaging workspace">
          <div class="vl-msg-topbar">
            <div class="vl-msg-topbar__left">
              <h1 class="vl-msg-topbar__title">Messaging</h1>
              <div class="vl-msg-search">
                ${ICONS.search}
                <input type="text" id="vl-msg-search-input" placeholder="Search messages" value="${esc(query)}" aria-label="Search messages" />
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" class="vl-icon-btn" data-action="open-settings" aria-label="Messaging settings">${ICONS.ellipsis}</button>
              <button type="button" class="vl-icon-btn" data-action="open-new-message" aria-label="Compose new message">${ICONS.compose}</button>
            </div>
          </div>

          <div class="vl-msg-filters">
            ${filterPill("focused", "Focused ▾")}
            <span class="vl-msg-filters__sep" aria-hidden="true"></span>
            ${filterPill("jobs", "Jobs")}
            ${filterPill("unread", "Unread")}
            ${filterPill("connections", "Connections")}
            ${filterPill("inmail", "InMail")}
            ${filterPill("starred", "Starred")}
          </div>

          <div class="vl-msg-body">
            <div class="vl-msg-list" role="listbox" aria-label="Conversations">
              ${convs.length
                ? convs
                    .map((c) => {
                      const p = store.getProfile(c.participantId);
                      const last = c.messages[c.messages.length - 1];
                      const selected = activeConv && c.id === activeConv.id;
                      const preview = last
                        ? `${last.senderId === store.state.currentUserId ? "You: " : ""}${last.text}`
                        : "No messages yet";
                      return `
                        <button type="button" class="vl-conv-row ${selected ? "is-selected" : ""} ${c.unread ? "is-unread" : ""}" role="option" aria-selected="${selected}" data-action="select-conv" data-id="${esc(c.id)}">
                          ${COMP.renderAvatarWithPresence(p, 48)}
                          <div class="vl-conv-row__body">
                            <div class="vl-conv-row__top">
                              <span class="vl-conv-row__name">${esc(p?.name || "Member")}${c.unread ? `<span class="vl-conv-row__unread-pill" aria-label="Unread"></span>` : ""}</span>
                              <span class="vl-conv-row__date">${esc(c.dateLabel)}</span>
                            </div>
                            <div class="vl-conv-row__snippet">${esc(preview)}</div>
                          </div>
                        </button>`;
                    })
                    .join("")
                : `<div class="vl-empty-state" style="padding:28px 16px;"><p class="vl-empty-state__copy">No conversations match.</p></div>`}
            </div>

            <div class="vl-msg-thread">
              ${activeConv && peer
                ? `
                  <div class="vl-msg-thread__head">
                    <button type="button" class="vl-msg-thread__user" data-action="open-profile" data-id="${esc(peer.id)}">
                      <div class="vl-msg-thread__name">${esc(peer.name)} ${peer.online ? `<span class="vl-presence-ring" title="Available"></span>` : ""}</div>
                      <div class="vl-msg-thread__headline">${esc(peer.headline)}</div>
                    </button>
                    <div style="display:flex;align-items:center;gap:2px;">
                      <button type="button" class="vl-icon-btn" data-action="toggle-conv-unread" data-id="${esc(activeConv.id)}" title="${activeConv.unread ? "Mark read" : "Mark unread"}" aria-label="Toggle unread">${ICONS.ellipsis}</button>
                      <button type="button" class="vl-icon-btn" data-action="toggle-conv-star" data-id="${esc(activeConv.id)}" aria-label="${activeConv.starred ? "Unstar conversation" : "Star conversation"}">${activeConv.starred ? ICONS.starFilled : ICONS.star}</button>
                    </div>
                  </div>
                  <div class="vl-msg-stream" id="vl-msg-stream">${messagesHtml}</div>
                  <form class="vl-msg-compose" data-form="message" data-conv-id="${esc(activeConv.id)}">
                    <div class="vl-msg-compose__row">
                      <div class="vl-msg-compose__box">
                        <textarea class="vl-msg-compose__textarea" name="msgText" id="vl-msg-compose-input" placeholder="Write a message…" aria-label="Write a message"></textarea>
                      </div>
                      <button type="button" class="vl-icon-btn" data-action="open-about-sim" aria-label="Expand composer" title="Expand">${ICONS.chevronUp}</button>
                    </div>
                    <div class="vl-msg-compose__toolbar">
                      <div style="display:flex;align-items:center;gap:2px;">
                        <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="insert-msg-emoji" aria-label="Add photo">${ICONS.photo}</button>
                        <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="open-about-sim" aria-label="Attach file">${ICONS.paperclip}</button>
                        <button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="insert-msg-emoji" aria-label="Add emoji">${ICONS.smile}</button>
                      </div>
                      <div style="display:flex;align-items:center;gap:4px;">
                        <button type="submit" class="vl-btn vl-btn--primary vl-btn--sm" id="vl-msg-send-btn" disabled>Send</button>
                        <button type="button" class="vl-icon-btn" data-action="open-about-sim" aria-label="Send options">${ICONS.ellipsis}</button>
                      </div>
                    </div>
                  </form>`
                : `<div class="vl-empty-state"><h3 class="vl-empty-state__title">No conversation open</h3><button type="button" class="vl-btn vl-btn--primary" data-action="open-new-message">New message</button></div>`}
            </div>
          </div>
        </section>

        <aside class="vl-stack" style="padding-top:24px;text-align:center;">
          <div style="font-size:12px;color:var(--vl-text-secondary);">LinkedIn Corporation © 2026</div>
        </aside>
      </div>`;
  }

  /* ================================================================
     NOTIFICATIONS (/notifications)
     ================================================================ */
  function renderNotificationsView() {
    const store = window.VL_STORE;
    const filter = store.state.ui.notifFilter || "all";
    const items = filter === "all" ? store.state.notifications : store.state.notifications.filter((n) => n.category === filter);
    const pill = (id, label) => `<button type="button" class="vl-pill ${filter === id ? "is-active" : ""}" data-action="set-notif-filter" data-filter="${id}">${label}</button>`;

    return `
      <div class="vl-grid-3">
        <aside class="vl-stack">
          ${COMP.renderMiniProfileCard()}
          <section class="vl-card">
            <button type="button" class="vl-stats-row" style="padding:14px 16px;font-size:14px;" data-action="open-settings">
              <span>Manage notifications</span>
              ${ICONS.chevronRight}
            </button>
          </section>
        </aside>

        <section class="vl-stack-lg" aria-label="Notifications">
          <div class="vl-card vl-card--padded vl-pill-bar">
            ${pill("all", "All")}
            ${pill("jobs", "Jobs")}
            ${pill("my-posts", "My posts")}
            ${pill("mentions", "Mentions")}
          </div>

          <section class="vl-card">
            ${items.length
              ? items
                  .map((n) => {
                    const isOrg = n.actorType === "organization";
                    const actor = isOrg ? store.getOrg(n.actorId) : store.getProfile(n.actorId);
                    const second = n.secondaryActorId ? store.getProfile(n.secondaryActorId) : null;
                    const primaryAvatar = isOrg ? window.vlOrgLogoSvg(actor, 48) : COMP.renderAvatar(actor, second ? 32 : 48);
                    const avatarBlock = second
                      ? `<div class="vl-notif-avatars is-dual"><span class="vl-notif-avatars__primary">${primaryAvatar}</span><span class="vl-notif-avatars__secondary">${COMP.renderAvatar(second, 30)}</span></div>`
                      : `<div class="vl-notif-avatars" style="display:grid;place-items:center;">${primaryAvatar}</div>`;

                    return `
                      <div class="vl-notif-row ${n.unread ? "is-unread" : ""}" data-action="open-notif" data-id="${esc(n.id)}" role="button" tabindex="0">
                        <span class="vl-unread-dot ${n.unread ? "" : "vl-unread-dot--spacer"}" aria-hidden="true"></span>
                        ${avatarBlock}
                        <div class="vl-notif-row__body">
                          <div class="vl-notif-row__text">${sanitizeRichHtml(n.text)}</div>
                          ${n.premiumHint ? `<div style="display:flex;align-items:center;gap:5px;margin-top:6px;font-size:12px;color:var(--vl-text-secondary);">${ICONS.premiumSquareSm} Premium insight</div>` : ""}
                          ${n.cta ? `<div style="margin-top:8px;"><button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="notif-cta" data-cta-action="${esc(n.cta.action)}" data-target-id="${esc(n.cta.targetId)}" data-notif-id="${esc(n.id)}">${esc(n.cta.label)}</button></div>` : ""}
                        </div>
                        <div class="vl-notif-row__right">
                          <span class="vl-notif-row__time">${esc(n.time)}</span>
                          <button type="button" class="vl-icon-btn" data-action="open-notif-menu" data-id="${esc(n.id)}" aria-label="Notification options">${ICONS.ellipsis}</button>
                        </div>
                      </div>`;
                  })
                  .join("")
              : `<div class="vl-empty-state"><h3 class="vl-empty-state__title">No notifications in this category</h3><p class="vl-empty-state__copy">You're all caught up.</p></div>`}
          </section>
        </section>

        <aside class="vl-stack">
          ${COMP.renderPremiumAdCard()}
          ${COMP.renderCompactFooter()}
        </aside>
      </div>`;
  }

  /* ================================================================
     PROFILE PAGE (/profile/<id>)
     ================================================================ */
  function renderProfileView(profileId, viewCtx) {
    const store = window.VL_STORE;
    const p = store.getProfile(profileId) || store.getCurrentUser();
    const isSelf = p.id === store.state.currentUserId;
    const org = store.getOrg(p.orgId);
    const school = store.getOrg(p.schoolId);
    const connected = store.isConnected(p.id);
    const following = store.isFollowing(p.id);
    const pendingOut = store.isPendingOutgoing(p.id);
    const incomingReq = store.getIncomingRequestFor(p.id);
    const myPosts = store.state.posts.filter((post) => post.authorId === p.id && !store.state.hiddenPostIds.includes(post.id));
    const moreProfiles = store.state.profiles.filter((x) => x.id !== p.id && x.id !== store.state.currentUserId).slice(0, 3);
    const pymk = store.state.profiles.filter((x) => x.id !== p.id && x.id !== store.state.currentUserId && !store.isConnected(x.id)).slice(0, 3);
    const recTab = viewCtx.recTab || "received";
    const recs = p.recommendations?.[recTab] || [];

    const primaryActions = isSelf
      ? `
        <button type="button" class="vl-btn vl-btn--primary" data-action="open-edit-profile">Edit profile</button>
        <button type="button" class="vl-btn vl-btn--outline-blue" data-action="open-composer">Add post</button>
        <button type="button" class="vl-btn vl-btn--outline-dark" data-action="open-contact-info" data-id="${esc(p.id)}">Contact info</button>`
      : incomingReq
        ? `
          <button type="button" class="vl-btn vl-btn--primary" data-action="accept-request" data-id="${esc(incomingReq.id)}">Accept invitation</button>
          <button type="button" class="vl-btn vl-btn--outline-blue" data-action="message-profile" data-id="${esc(p.id)}">${ICONS.sendSm} Message</button>
          <button type="button" class="vl-btn vl-btn--outline-dark" data-action="ignore-request" data-id="${esc(incomingReq.id)}">Ignore</button>`
        : `
          <button type="button" class="vl-btn vl-btn--primary" data-action="toggle-follow" data-id="${esc(p.id)}">${following ? "✓ Following" : `${ICONS.plus} Follow`}</button>
          <button type="button" class="vl-btn vl-btn--outline-blue" data-action="message-profile" data-id="${esc(p.id)}">${ICONS.sendSm} Message</button>
          ${connected
            ? `<button type="button" class="vl-btn vl-btn--outline-dark" data-action="open-profile-more" data-id="${esc(p.id)}">More</button>`
            : pendingOut
              ? `<button type="button" class="vl-btn vl-btn--outline-dark" data-action="cancel-connect" data-id="${esc(p.id)}">Pending</button>`
              : `<button type="button" class="vl-btn vl-btn--outline-dark" data-action="connect-profile" data-id="${esc(p.id)}">${ICONS.userPlus} Connect</button>`}`;

    return `
      <div class="vl-profile-sticky" id="vl-profile-sticky" role="toolbar" aria-label="Profile actions">
        <div class="vl-profile-sticky__inner">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            ${COMP.renderAvatar(p, 32)}
            <div style="min-width:0;">
              <div style="font-size:14px;font-weight:600;">${esc(p.name)}</div>
              <div style="font-size:12px;color:var(--vl-text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:440px;">${esc(p.headline)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">${primaryActions}</div>
        </div>
      </div>

      <div class="vl-grid-2-wide-left">
        <section class="vl-stack-lg">
          <article class="vl-card" id="vl-profile-hero">
            <div class="vl-profile-hero__cover">
              ${p.cover ? `<img src="${esc(p.cover)}" alt="" />` : ""}
              <div class="vl-profile-hero__cover-dots" aria-hidden="true">
                <span class="is-on"></span><span></span><span></span>
              </div>
            </div>
            <div class="vl-profile-hero__body">
              <div class="vl-profile-hero__top-row">
                <div class="vl-profile-hero__avatar">${COMP.renderAvatar(p, 160)}</div>
                <div class="vl-profile-hero__badges">
                  ${p.topVoice ? ICONS.linkedinInMini : ""}
                  ${p.premium ? ICONS.linkedinInGold : ""}
                  ${isSelf
                    ? `<button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="open-edit-profile" aria-label="Edit profile">${ICONS.edit}</button>`
                    : `<button type="button" class="vl-icon-btn vl-icon-btn--lg" data-action="toggle-follow" data-id="${esc(p.id)}" aria-label="Notify profile updates">${ICONS.bell}</button>`}
                </div>
              </div>

              <div class="vl-profile-hero__grid">
                <div>
                  <h1 class="vl-profile-hero__name">
                    <span>${esc(p.name)}</span>
                    ${COMP.renderVerified(p.verified)}
                    ${p.pronouns ? `<span class="vl-profile-hero__pronouns">${esc(p.pronouns)}</span>` : ""}
                  </h1>
                  <p class="vl-profile-hero__headline">${esc(p.headline)}</p>
                  <p class="vl-profile-hero__loc">
                    ${esc(p.location)} · <button type="button" class="vl-btn vl-btn--link-blue" style="padding:0;font-size:14px;" data-action="open-contact-info" data-id="${esc(p.id)}">Contact info</button>
                  </p>
                  <p class="vl-profile-hero__stats">
                    ${formatNumber(p.followersCount || 0)} followers · <span style="color:var(--vl-blue);">${p.connectionsCount >= 500 ? "500+" : formatNumber(p.connectionsCount || 0)} connections</span>
                  </p>
                  ${!isSelf && store.getMutualProfiles(p).length
                    ? `<div class="vl-mutual-row" style="margin-top:6px;">${ICONS.groups}<span>Followed by ${esc(store.getMutualProfiles(p).slice(0, 2).map((m) => m.name.split(" ")[0]).join(", "))}${store.getMutualProfiles(p).length > 2 ? ` and ${store.getMutualProfiles(p).length - 2} others you know` : ""}</span></div>`
                    : ""}
                </div>

                <div class="vl-profile-hero__orgs">
                  ${org ? `<button type="button" class="vl-profile-hero__org-btn" data-action="open-org" data-id="${esc(org.id)}">${window.vlOrgLogoSvg(org, 32)}<span>${esc(org.name)}</span></button>` : ""}
                  ${school ? `<button type="button" class="vl-profile-hero__org-btn" data-action="open-org" data-id="${esc(school.id)}">${window.vlOrgLogoSvg(school, 32)}<span>${esc(school.name)}</span></button>` : ""}
                </div>
              </div>

              <div class="vl-profile-hero__actions">${primaryActions}</div>
              <div class="vl-profile-insights vl-rd-only vl-rd-grid">
                <div class="vl-profile-stat"><div class="vl-profile-stat__val">${formatNumber(p.followersCount || 0)}</div><div class="vl-profile-stat__label">Followers</div></div>
                <div class="vl-profile-stat"><div class="vl-profile-stat__val">${p.connectionsCount >= 500 ? "500+" : formatNumber(p.connectionsCount || 0)}</div><div class="vl-profile-stat__label">Connections</div></div>
                <div class="vl-profile-stat"><div class="vl-profile-stat__val">${formatNumber(myPosts.length)}</div><div class="vl-profile-stat__label">Recent posts</div></div>
                <div class="vl-profile-stat"><div class="vl-profile-stat__val">${formatNumber(p.skills?.length || 0)}</div><div class="vl-profile-stat__label">Core skills</div></div>
              </div>
            </div>
            ${p.premium ? `<div class="vl-profile-hero__promo"><span style="display:flex;align-items:center;gap:8px;">${ICONS.premiumSquareSm} Profile enhanced with Premium</span>${ICONS.arrowRight}</div>` : ""}
          </article>

          ${p.about ? `
            <article class="vl-card vl-card--padded-lg">
              <div class="vl-profile-section__head">
                <h2 class="vl-profile-section__title">About</h2>
                ${isSelf ? `<button type="button" class="vl-icon-btn" data-action="open-edit-profile" aria-label="Edit about">${ICONS.edit}</button>` : ""}
              </div>
              <div style="font-size:14px;line-height:1.55;">${formatRichText(p.about)}</div>
            </article>` : ""}

          ${p.featured?.length ? `
            <article class="vl-card vl-card--padded-lg">
              <div class="vl-profile-section__head"><h2 class="vl-profile-section__title">Featured</h2></div>
              <div class="vl-featured-grid">
                ${p.featured
                  .map(
                    (f) => `
                  <div class="vl-featured-card">
                    <div style="font-size:12px;color:var(--vl-text-secondary);font-weight:600;margin-bottom:6px;">${esc(f.type)} · ${esc(f.source)}</div>
                    <div style="font-size:15px;font-weight:600;margin-bottom:6px;">${esc(f.title)}</div>
                    <div style="font-size:13px;color:var(--vl-text-secondary);line-height:1.4;">${esc(f.summary)}</div>
                  </div>`
                  )
                  .join("")}
              </div>
            </article>` : ""}

          <article class="vl-card">
            <div style="padding:24px 24px 16px;">
              <div class="vl-profile-section__head" style="margin-bottom:4px;">
                <div>
                  <h2 class="vl-profile-section__title">Activity</h2>
                  <div style="font-size:13px;color:var(--vl-text-secondary);">${formatNumber(p.followersCount || 0)} followers</div>
                </div>
                ${isSelf
                  ? `<button type="button" class="vl-btn vl-btn--outline-blue" data-action="open-composer">Create a post</button>`
                  : `<button type="button" class="vl-btn vl-btn--outline-blue" data-action="toggle-follow" data-id="${esc(p.id)}">${following ? "✓ Following" : "+ Follow"}</button>`}
              </div>
              <div class="vl-pill-bar" style="margin-top:10px;">
                <span class="vl-pill is-active">Posts</span>
                <span class="vl-pill">Comments</span>
                <span class="vl-pill">Images</span>
              </div>
              ${myPosts.length
                ? `<div class="vl-activity-grid">
                    ${myPosts.slice(0, 2)
                      .map(
                        (mp) => `
                      <div class="vl-activity-mini" data-action="open-post-detail" data-id="${esc(mp.id)}" role="button" tabindex="0">
                        <div>
                          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                            ${COMP.renderAvatar(p, 36)}
                            <div>
                              <div style="font-size:13px;font-weight:600;">${esc(p.name)}</div>
                              <div style="font-size:11px;color:var(--vl-text-secondary);">${esc(mp.createdAt)}</div>
                            </div>
                          </div>
                          <div style="font-size:13px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;">${esc(mp.body)}</div>
                        </div>
                        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--vl-text-secondary);padding-top:8px;border-top:1px solid var(--vl-border-subtle);">
                          <span>${formatNumber(totalReactions(mp.reactions))} reactions · ${mp.comments?.length || 0} comments</span>
                          <span style="display:inline-flex;">${topReactionTypes(mp.reactions, 2).map((k) => `<span class="vl-reaction-chip">${window.VL_REACTIONS[k].svg}</span>`).join("")}</span>
                        </div>
                      </div>`
                      )
                      .join("")}
                  </div>`
                : `<p style="font-size:14px;color:var(--vl-text-secondary);margin-top:14px;">No recent posts to display.</p>`}
            </div>
            <button type="button" class="vl-card-footer-btn" data-action="nav" data-route="search" data-q="${esc(p.name)}">Show all activity ${ICONS.arrowRight}</button>
          </article>

          ${p.experience?.length ? `
            <article class="vl-card vl-card--padded-lg">
              <div class="vl-profile-section__head">
                <h2 class="vl-profile-section__title">Experience</h2>
                ${isSelf ? `<button type="button" class="vl-icon-btn" data-action="open-edit-profile" aria-label="Edit experience">${ICONS.edit}</button>` : ""}
              </div>
              ${p.experience
                .map((ex) => {
                  const exOrg = store.getOrg(ex.orgId);
                  return `
                    <div class="vl-exp-row">
                      ${window.vlOrgLogoSvg(exOrg || { brandColor: "#56687a", accentColor: "#c2d3e4", initials: ex.company.slice(0, 2).toUpperCase(), logoStyle: "text" }, 48)}
                      <div class="vl-exp-row__body">
                        <div class="vl-exp-row__title-line">
                          <div style="font-size:16px;font-weight:600;">${esc(ex.title)}</div>
                          ${ex.current ? `<span class="vl-present-badge">Present</span>` : ""}
                        </div>
                        <div style="font-size:14px;">${esc(ex.company)}${ex.employmentType ? ` · ${esc(ex.employmentType)}` : ""}</div>
                        <div style="font-size:13px;color:var(--vl-text-secondary);">${esc(ex.dates)}${ex.duration ? ` · ${esc(ex.duration)}` : ""}</div>
                        ${ex.location ? `<div style="font-size:13px;color:var(--vl-text-secondary);">${esc(ex.location)}</div>` : ""}
                        ${ex.description ? `<p style="margin:8px 0 0;font-size:14px;line-height:1.45;">${esc(ex.description)}</p>` : ""}
                      </div>
                    </div>`;
                })
                .join("")}
            </article>` : ""}

          ${p.education?.length ? `
            <article class="vl-card vl-card--padded-lg">
              <div class="vl-profile-section__head"><h2 class="vl-profile-section__title">Education</h2></div>
              ${p.education
                .map((ed) => {
                  const edOrg = store.getOrg(ed.orgId);
                  return `
                    <div class="vl-exp-row">
                      ${window.vlOrgLogoSvg(edOrg || { brandColor: "#4b5563", accentColor: "#d1d5db", initials: ed.school.slice(0, 2).toUpperCase(), logoStyle: "text" }, 48)}
                      <div class="vl-exp-row__body">
                        <div style="font-size:16px;font-weight:600;">${esc(ed.school)}</div>
                        <div style="font-size:14px;">${esc(ed.degree)}</div>
                        <div style="font-size:13px;color:var(--vl-text-secondary);">${esc(ed.dates)}</div>
                      </div>
                    </div>`;
                })
                .join("")}
            </article>` : ""}

          ${p.skills?.length ? `
            <article class="vl-card vl-card--padded-lg">
              <div class="vl-profile-section__head"><h2 class="vl-profile-section__title">Skills</h2></div>
              <div class="vl-skill-list">${p.skills.map((s) => `<span class="vl-skill-chip">${esc(s)}</span>`).join("")}</div>
            </article>` : ""}

          <article class="vl-card vl-card--padded-lg">
            <h2 class="vl-profile-section__title" style="margin-bottom:10px;">Recommendations</h2>
            <div class="vl-pill-bar" style="margin-bottom:14px;">
              <button type="button" class="vl-pill ${recTab === "received" ? "is-active" : ""}" data-action="set-rec-tab" data-tab="received">Received (${p.recommendations?.received?.length || 0})</button>
              <button type="button" class="vl-pill ${recTab === "given" ? "is-active" : ""}" data-action="set-rec-tab" data-tab="given">Given (${p.recommendations?.given?.length || 0})</button>
            </div>
            ${recs.length
              ? recs
                  .map((r) => {
                    const ra = store.getProfile(r.authorId);
                    return `
                      <div class="vl-exp-row">
                        ${COMP.renderAvatar(ra, 48)}
                        <div class="vl-exp-row__body">
                          <div style="font-size:14px;font-weight:600;">${esc(ra?.name || "Colleague")}</div>
                          <div style="font-size:12px;color:var(--vl-text-secondary);">${esc(r.date)} · ${esc(r.relationship)}</div>
                          <p style="margin:6px 0 0;font-size:14px;line-height:1.45;">${esc(r.text)}</p>
                        </div>
                      </div>`;
                  })
                  .join("")
              : `<p style="font-size:14px;color:var(--vl-text-secondary);margin:0;"><strong>Nothing to see for now</strong><br>Recommendations will appear here.</p>`}
          </article>
        </section>

        <aside class="vl-stack-lg">
          ${COMP.renderHiringAdCard()}
          <section class="vl-card">
            <div style="padding:16px 16px 4px;"><h3 style="margin:0;font-size:16px;font-weight:600;">More profiles for you</h3></div>
            <div style="padding:0 16px;">
              ${moreProfiles
                .map((mp) => {
                  const mpFollow = store.isFollowing(mp.id);
                  return `
                    <div class="vl-rail-person">
                      ${COMP.renderAvatar(mp, 48)}
                      <div class="vl-rail-person__body">
                        <button type="button" class="vl-rail-person__name" data-action="open-profile" data-id="${esc(mp.id)}">${esc(mp.name)} ${mp.premium ? ICONS.linkedinInGold : mp.verified ? ICONS.linkedinInMini : ""} <span style="font-size:12px;font-weight:400;color:var(--vl-text-secondary);">• ${esc(store.getDegreeLabel(mp))}</span></button>
                        <div class="vl-rail-person__headline">${esc(mp.headline)}</div>
                        <button type="button" class="vl-btn vl-btn--outline-dark vl-btn--sm" data-action="toggle-follow" data-id="${esc(mp.id)}">${mpFollow ? "✓ Following" : "+ Follow"}</button>
                      </div>
                    </div>`;
                })
                .join("")}
            </div>
            <button type="button" class="vl-card-footer-btn" data-action="nav" data-route="network">Show all ${ICONS.arrowRight}</button>
          </section>

          <section class="vl-card vl-card--padded">
            <h3 style="margin:0 0 8px;font-size:16px;font-weight:600;">People you may know</h3>
            ${pymk
              .map((mp) => {
                const pending = store.isPendingOutgoing(mp.id);
                return `
                  <div class="vl-rail-person">
                    ${COMP.renderAvatar(mp, 48)}
                    <div class="vl-rail-person__body">
                      <button type="button" class="vl-rail-person__name" data-action="open-profile" data-id="${esc(mp.id)}">${esc(mp.name)}</button>
                      <div class="vl-rail-person__headline">${esc(mp.headline)}</div>
                      ${pending
                        ? `<button type="button" class="vl-btn vl-btn--outline-dark vl-btn--sm" data-action="cancel-connect" data-id="${esc(mp.id)}">Pending</button>`
                        : `<button type="button" class="vl-btn vl-btn--outline-dark vl-btn--sm" data-action="connect-profile" data-id="${esc(mp.id)}">${ICONS.userPlus} Connect</button>`}
                    </div>
                  </div>`;
              })
              .join("")}
          </section>
        </aside>
      </div>
      ${COMP.renderFullFooter()}`;
  }

  /* ================================================================
     ORGANIZATION PAGE (/org/<id>)
     ================================================================ */
  function renderOrgView(orgId) {
    const store = window.VL_STORE;
    const org = store.getOrg(orgId) || store.state.organizations[0];
    const people = store.state.profiles.filter((p) => p.orgId === org.id);
    const jobs = store.state.jobs.filter((j) => j.orgId === org.id);
    const posts = store.state.posts.filter((p) => p.authorId === org.id);

    return `
      <div class="vl-grid-2-wide-left">
        <section class="vl-stack-lg">
          <article class="vl-card">
            <div style="height:140px;background:linear-gradient(120deg, ${esc(org.brandColor)} 0%, ${esc(org.accentColor)} 100%);"></div>
            <div style="padding:0 24px 20px;">
              <div style="margin-top:-48px;margin-bottom:10px;width:96px;border:4px solid #fff;border-radius:8px;overflow:hidden;background:#fff;">${window.vlOrgLogoSvg(org, 88)}</div>
              <h1 style="margin:0;font-size:24px;font-weight:600;display:flex;align-items:center;gap:4px;">${esc(org.name)} ${COMP.renderVerified(org.verified)}</h1>
              <p style="margin:4px 0;font-size:15px;">${esc(org.tagline)}</p>
              <p style="margin:4px 0 12px;font-size:13px;color:var(--vl-text-secondary);">${esc(org.industry)} · ${esc(org.location)} · ${esc(org.followers)} followers · ${esc(org.size)}</p>
              <p style="margin:0;font-size:14px;line-height:1.5;">${esc(org.about)}</p>
            </div>
          </article>

          ${posts.map((post) => COMP.renderPostCard(post, { forceExpandBody: true })).join("")}

          <section class="vl-card vl-card--padded-lg">
            <h2 class="vl-profile-section__title" style="margin-bottom:12px;">People at ${esc(org.name)} (${people.length})</h2>
            ${people.length
              ? people
                  .map(
                    (p) => `
                  <div class="vl-search-person">
                    <div class="vl-search-person__left">
                      ${COMP.renderAvatar(p, 48)}
                      <div>
                        <button type="button" class="vl-post__author-name" data-action="open-profile" data-id="${esc(p.id)}">${esc(p.name)} ${COMP.renderVerified(p.verified)}</button>
                        <div style="font-size:13px;color:var(--vl-text-secondary);">${esc(p.headline)}</div>
                      </div>
                    </div>
                    <button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="open-profile" data-id="${esc(p.id)}">View</button>
                  </div>`
                  )
                  .join("")
              : `<p style="color:var(--vl-text-secondary);font-size:14px;">No listed employees in this dataset.</p>`}
          </section>

          ${jobs.length ? `
            <section class="vl-card">
              <div style="padding:16px 16px 8px;"><h2 class="vl-profile-section__title">Open roles</h2></div>
              ${jobs
                .map(
                  (j) => `
                <div class="vl-job-row">
                  <div class="vl-job-row__body">
                    <button type="button" class="vl-job-row__title" data-action="open-job-detail" data-id="${esc(j.id)}">${esc(j.title)}</button>
                    <div class="vl-job-row__company">${esc(j.location)} · ${esc(j.salary)}</div>
                  </div>
                </div>`
                )
                .join("")}
            </section>` : ""}
        </section>
        <aside class="vl-stack" style="padding-top:24px;text-align:center;">
          <div style="font-size:12px;color:var(--vl-text-secondary);">LinkedIn Corporation © 2026</div>
        </aside>
      </div>`;
  }

  /* ================================================================
     SEARCH RESULTS (#/search?q=...&type=...)
     ================================================================ */
  function renderSearchSubbar(query, type) {
    const pill = (id, label) => `<button type="button" class="vl-pill ${type === id ? "is-active" : ""}" data-action="set-search-type" data-type="${id}" data-q="${esc(query)}">${label}</button>`;
    return `
      <div class="vl-search-subbar__inner">
        ${pill("people", "People")}
        ${pill("posts", "Posts")}
        ${pill("jobs", "Jobs")}
        <button type="button" class="vl-pill" data-action="open-about-sim">Courses</button>
        <button type="button" class="vl-pill" data-action="nav" data-route="network">Groups</button>
        <button type="button" class="vl-pill" data-action="open-about-sim">Products</button>
        <button type="button" class="vl-pill" data-action="set-search-type" data-type="companies" data-q="${esc(query)}">Schools</button>
        <button type="button" class="vl-pill" data-action="nav" data-route="network">Events</button>
        ${pill("companies", "Companies")}
        <button type="button" class="vl-pill" data-action="open-about-sim">Services</button>
      </div>`;
  }

  function renderSearchView(query, type = "all") {
    const store = window.VL_STORE;
    const q = (query || "").trim();

    const matchedPeople = store.state.profiles.filter(
      (p) =>
        p.id !== store.state.currentUserId &&
        (!q || matchQuery(p.name, q) || matchQuery(p.headline, q) || matchQuery(p.location, q) || (p.skills || []).some((s) => matchQuery(s, q)))
    );
    const matchedPosts = store.state.posts.filter((post) => {
      if (store.state.hiddenPostIds.includes(post.id)) return false;
      const author = post.authorType === "organization" ? store.getOrg(post.authorId) : store.getProfile(post.authorId);
      return !q || matchQuery(post.body, q) || matchQuery(author?.name, q) || matchQuery(post.media?.title, q);
    });
    const matchedJobs = store.state.jobs.filter((j) => !q || matchQuery(j.title, q) || matchQuery(j.company, q) || matchQuery(j.location, q) || matchQuery(j.description, q));
    const matchedOrgs = store.state.organizations.filter((o) => !q || matchQuery(o.name, q) || matchQuery(o.industry, q) || matchQuery(o.tagline, q));

    const nothingFound = !matchedPeople.length && !matchedPosts.length && !matchedJobs.length && !matchedOrgs.length;

    const renderPersonRow = (p) => {
      const connected = store.isConnected(p.id);
      const pending = store.isPendingOutgoing(p.id);
      const mutuals = store.getMutualProfiles(p);
      return `
        <div class="vl-search-person">
          <div class="vl-search-person__left">
            <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(p.id)}">${COMP.renderAvatar(p, 48)}</button>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:4px;">
                <button type="button" class="vl-post__author-name" style="font-size:15px;" data-action="open-profile" data-id="${esc(p.id)}">${esc(p.name)}</button>
                ${COMP.renderVerified(p.verified)}
                <span style="font-size:13px;color:var(--vl-text-secondary);">• ${esc(store.getDegreeLabel(p))}</span>
              </div>
              <div style="font-size:13px;color:var(--vl-text-primary);margin-top:1px;">${esc(p.headline)}</div>
              <div style="font-size:12px;color:var(--vl-text-secondary);margin-top:2px;">${esc(p.location)}</div>
              ${mutuals.length ? `
                <div class="vl-mutual-row">
                  <span class="vl-mutual-avatars">${mutuals.slice(0, 2).map((m) => COMP.renderAvatar(m, 24)).join("")}</span>
                  <span>${esc(mutuals[0].name)}${mutuals.length > 1 ? ` and ${mutuals.length - 1} other mutual connection${mutuals.length > 2 ? "s" : ""}` : " is a mutual connection"}</span>
                </div>` : ""}
            </div>
          </div>
          ${connected
            ? `<button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="message-profile" data-id="${esc(p.id)}">Message</button>`
            : pending
              ? `<button type="button" class="vl-btn vl-btn--outline-dark vl-btn--sm" data-action="cancel-connect" data-id="${esc(p.id)}">Pending</button>`
              : `<button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="connect-profile" data-id="${esc(p.id)}">${ICONS.userPlus} Connect</button>`}
        </div>`;
    };

    if (nothingFound) {
      return `
        <div class="vl-grid-2-wide-left">
          <section class="vl-card vl-empty-state">
            <h2 class="vl-empty-state__title">No results found for “${esc(q)}”</h2>
            <p class="vl-empty-state__copy">Try shortening or rephrasing your search — for example, “design”, “storage”, “Meridian”, or “engineer”.</p>
            <button type="button" class="vl-btn vl-btn--outline-blue" data-action="clear-search">Clear search</button>
          </section>
          <aside class="vl-stack">${COMP.renderPremiumAdCard()}${COMP.renderCompactFooter()}</aside>
        </div>`;
    }

    if (type !== "all") {
      let body = "";
      if (type === "people") body = matchedPeople.length ? matchedPeople.map(renderPersonRow).join("") : `<div class="vl-empty-state"><p class="vl-empty-state__copy">No matching people.</p></div>`;
      if (type === "posts") body = matchedPosts.length ? matchedPosts.map((p) => COMP.renderPostCard(p)).join("") : `<div class="vl-card vl-empty-state"><p class="vl-empty-state__copy">No matching posts.</p></div>`;
      if (type === "jobs") {
        body = matchedJobs.length
          ? matchedJobs.map((j) => `<div class="vl-job-row">${window.vlOrgLogoSvg(store.getOrg(j.orgId), 48)}<div class="vl-job-row__body"><button type="button" class="vl-job-row__title" data-action="open-job-detail" data-id="${esc(j.id)}">${esc(j.title)}</button><div class="vl-job-row__company">${esc(j.company)} · ${esc(j.location)}</div></div></div>`).join("")
          : `<div class="vl-empty-state"><p class="vl-empty-state__copy">No matching jobs.</p></div>`;
      }
      if (type === "companies") {
        body = matchedOrgs.length
          ? matchedOrgs.map((o) => `<div class="vl-search-person"><div class="vl-search-person__left">${window.vlOrgLogoSvg(o, 48)}<div><button type="button" class="vl-post__author-name" data-action="open-org" data-id="${esc(o.id)}">${esc(o.name)} ${COMP.renderVerified(o.verified)}</button><div style="font-size:13px;color:var(--vl-text-secondary);">${esc(o.industry)} · ${esc(o.location)}</div><div style="font-size:12px;color:var(--vl-text-secondary);">${esc(o.followers)} followers</div></div></div><button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="open-org" data-id="${esc(o.id)}">View</button></div>`).join("")
          : `<div class="vl-empty-state"><p class="vl-empty-state__copy">No matching companies.</p></div>`;
      }
      return `
        <div class="vl-grid-2-wide-left">
          <section class="${type === "posts" ? "vl-stack" : "vl-card"}">${body}</section>
          <aside class="vl-stack">${COMP.renderHiringAdCard()}${COMP.renderCompactFooter()}</aside>
        </div>`;
    }

    return `
      <div class="vl-grid-3">
        <aside class="vl-card vl-anchor-card">
          <h2 class="vl-anchor-card__title">On this page</h2>
          <button type="button" class="vl-anchor-card__link" data-action="set-search-type" data-type="people" data-q="${esc(q)}">People (${matchedPeople.length})</button>
          <button type="button" class="vl-anchor-card__link" data-action="set-search-type" data-type="posts" data-q="${esc(q)}">Posts (${matchedPosts.length})</button>
          <button type="button" class="vl-anchor-card__link" data-action="set-search-type" data-type="jobs" data-q="${esc(q)}">Jobs (${matchedJobs.length})</button>
          <button type="button" class="vl-anchor-card__link" data-action="set-search-type" data-type="companies" data-q="${esc(q)}">Companies (${matchedOrgs.length})</button>
        </aside>

        <section class="vl-stack-lg">
          ${matchedPeople.length ? `
            <div class="vl-card">
              <div style="padding:14px 16px 8px;">
                <h2 class="vl-section-head__title" style="margin-bottom:10px;">People</h2>
                <div class="vl-pill-bar">
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="people" data-q="${esc(q)}">1st</button>
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="people" data-q="${esc(q)}">2nd</button>
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="people" data-q="${esc(q)}">3rd+</button>
                </div>
              </div>
              ${matchedPeople.slice(0, 3).map(renderPersonRow).join("")}
              <button type="button" class="vl-card-footer-btn" data-action="set-search-type" data-type="people" data-q="${esc(q)}">Show all ${ICONS.arrowRight}</button>
            </div>` : ""}

          ${matchedOrgs.length ? `
            <div class="vl-card">
              <div class="vl-section-head"><h2 class="vl-section-head__title">Companies</h2></div>
              ${matchedOrgs.slice(0, 2).map((o) => `<div class="vl-search-person"><div class="vl-search-person__left">${window.vlOrgLogoSvg(o, 48)}<div><button type="button" class="vl-post__author-name" data-action="open-org" data-id="${esc(o.id)}">${esc(o.name)} ${COMP.renderVerified(o.verified)}</button><div style="font-size:13px;color:var(--vl-text-secondary);">${esc(o.industry)} · ${esc(o.location)}</div></div></div><button type="button" class="vl-btn vl-btn--outline-blue vl-btn--sm" data-action="open-org" data-id="${esc(o.id)}">View</button></div>`).join("")}
              <button type="button" class="vl-card-footer-btn" data-action="set-search-type" data-type="companies" data-q="${esc(q)}">Show all companies ${ICONS.arrowRight}</button>
            </div>` : ""}

          ${matchedPosts.length ? `
            <div class="vl-stack">
              <div class="vl-card" style="padding:14px 16px;">
                <h2 class="vl-section-head__title" style="margin-bottom:10px;">Posts</h2>
                <div class="vl-pill-bar">
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="posts" data-q="${esc(q)}">From my network</button>
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="posts" data-q="${esc(q)}">Past 24 hours</button>
                  <button type="button" class="vl-pill" style="height:28px;font-size:13px;" data-action="set-search-type" data-type="posts" data-q="${esc(q)}">Past week</button>
                </div>
              </div>
              ${matchedPosts.slice(0, 2).map((p) => COMP.renderPostCard(p)).join("")}
            </div>` : ""}

          ${matchedJobs.length ? `
            <div class="vl-card">
              <div class="vl-section-head"><h2 class="vl-section-head__title">Jobs</h2></div>
              ${matchedJobs.slice(0, 2).map((j) => `<div class="vl-job-row">${window.vlOrgLogoSvg(store.getOrg(j.orgId), 48)}<div class="vl-job-row__body"><button type="button" class="vl-job-row__title" data-action="open-job-detail" data-id="${esc(j.id)}">${esc(j.title)}</button><div class="vl-job-row__company">${esc(j.company)} · ${esc(j.location)}</div></div></div>`).join("")}
              <button type="button" class="vl-card-footer-btn" data-action="set-search-type" data-type="jobs" data-q="${esc(q)}">Show all jobs ${ICONS.arrowRight}</button>
            </div>` : ""}
        </section>

        <aside class="vl-stack">
          ${COMP.renderPremiumAdCard()}
          ${COMP.renderCompactFooter()}
        </aside>
      </div>`;
  }

  /* ================================================================
     SAVED ITEMS & POST DETAIL
     ================================================================ */
  function renderSavedView(viewCtx) {
    const store = window.VL_STORE;
    const savedPosts = store.state.posts.filter((p) => p.saved);
    return `
      <div class="vl-grid-3">
        ${COMP.renderHomeLeftSidebar()}
        <section class="vl-stack-lg">
          <div class="vl-card vl-card--padded">
            <h1 style="margin:0;font-size:20px;font-weight:600;">Saved items (${savedPosts.length})</h1>
            <p style="margin:4px 0 0;font-size:13px;color:var(--vl-text-secondary);">Posts you bookmark from your feed are stored here locally.</p>
          </div>
          ${savedPosts.length
            ? savedPosts.map((p) => COMP.renderPostCard(p, { expanded: viewCtx.expandedPosts.has(p.id), commentOpen: viewCtx.openComments.has(p.id) })).join("")
            : `<div class="vl-card vl-empty-state"><h3 class="vl-empty-state__title">No saved posts yet</h3><p class="vl-empty-state__copy">Click the … menu on any post and choose Save to keep it here.</p><button type="button" class="vl-btn vl-btn--primary" data-action="nav" data-route="home">Back to Home</button></div>`}
        </section>
        ${COMP.renderHomeRightSidebar()}
      </div>`;
  }

  function renderPostDetailView(postId) {
    const post = window.VL_STORE.getPost(postId);
    if (!post) {
      return `<div class="vl-card vl-empty-state"><h2 class="vl-empty-state__title">Post not found</h2><button type="button" class="vl-btn vl-btn--primary" data-action="nav" data-route="home">Return to Feed</button></div>`;
    }
    return `
      <div class="vl-grid-3">
        ${COMP.renderHomeLeftSidebar()}
        <section class="vl-stack-lg">
          <button type="button" class="vl-btn vl-btn--ghost" style="align-self:flex-start;" data-action="nav" data-route="home">${ICONS.chevronLeft} Back to feed</button>
          ${COMP.renderPostCard(post, { forceExpandBody: true, commentOpen: true, detailView: true })}
        </section>
        ${COMP.renderHomeRightSidebar()}
      </div>`;
  }

  window.VL_VIEWS = {
    renderHomeView,
    renderNetworkView,
    renderJobsView,
    renderMessagingView,
    renderNotificationsView,
    renderProfileView,
    renderOrgView,
    renderSearchSubbar,
    renderSearchView,
    renderSavedView,
    renderPostDetailView
  };
})();
