/* Shared UI component renderers matching live 2026 LinkedIn desktop anatomy */
(function () {
  "use strict";

  const { esc, formatNumber, formatRichText, totalReactions, topReactionTypes } = window.VL_UTILS;
  const ICONS = window.VL_ICONS;
  const REACTIONS = window.VL_REACTIONS;

  function renderAvatar(profile, size = 48, extraClass = "") {
    if (!profile) {
      return `<span class="vl-avatar vl-avatar--${size} ${extraClass}" aria-hidden="true">?</span>`;
    }
    if (profile.avatar) {
      return `<span class="vl-avatar vl-avatar--${size} ${extraClass}"><img src="${esc(profile.avatar)}" alt="${esc(profile.name)}" /></span>`;
    }
    const initials = profile.initials || profile.name.split(/\s+/).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
    const tint = profile.avatarTint || "#56687a";
    return `<span class="vl-avatar vl-avatar--${size} ${extraClass}" style="background:${esc(tint)};color:#fff;" aria-label="${esc(profile.name)}">${esc(initials)}</span>`;
  }

  function renderAvatarWithPresence(profile, size = 48) {
    const dot = profile?.online ? `<span class="vl-presence-dot ${size >= 48 ? "vl-presence-dot--lg" : ""}" aria-label="Active now"></span>` : "";
    return `<span class="vl-avatar-wrap">${renderAvatar(profile, size)}${dot}</span>`;
  }

  function renderVerified(flag) {
    return flag ? `<span class="vl-verified" title="Verified member">${ICONS.verified}</span>` : "";
  }

  function renderConceptBar(rdPrefs) {
    const isRedesign = rdPrefs.designMode === "redesign";
    const isDark = rdPrefs.theme === "dark";
    const isFocus = Boolean(rdPrefs.focusMode);
    if (rdPrefs.conceptBarHidden) return "";
    return `
      <div class="vl-concept-bar__inner">
        <div class="vl-concept-bar__left">
          <span class="vl-concept-badge"><span class="vl-concept-pulse" aria-hidden="true"></span>Unofficial Redesign</span>
          <span class="vl-concept-tagline">Editorial Career Atelier · Live interactive concept (not affiliated with LinkedIn)</span>
        </div>
        <div class="vl-concept-bar__controls">
          <div class="vl-seg-switch" role="group" aria-label="Compare design versions">
            <button type="button" class="vl-seg-switch__btn ${!isRedesign ? "is-active" : ""}" data-action="set-design-mode" data-mode="classic" aria-pressed="${!isRedesign}">Classic</button>
            <button type="button" class="vl-seg-switch__btn ${isRedesign ? "is-active" : ""}" data-action="set-design-mode" data-mode="redesign" aria-pressed="${isRedesign}">Redesign</button>
          </div>
          ${isRedesign ? `
            <button type="button" class="vl-concept-btn ${isDark ? "is-active" : ""}" data-action="toggle-theme" aria-label="Switch color theme">
              <span>${isDark ? "☾ Obsidian" : "☀ Paper"}</span>
            </button>
            <button type="button" class="vl-concept-btn vl-concept-btn--hide-sm ${isFocus ? "is-active" : ""}" data-action="toggle-focus" aria-pressed="${isFocus}">
              <span>${isFocus ? "Exit Focus" : "Focus"}</span>
            </button>
            <button type="button" class="vl-concept-btn vl-concept-btn--hide-sm" data-action="open-command-palette" aria-label="Open command palette">
              <kbd>⌘K</kbd><span>Jump</span>
            </button>` : ""}
          <button type="button" class="vl-concept-dismiss" data-action="dismiss-concept-bar" aria-label="Hide concept banner" title="Hide bar">×</button>
        </div>
      </div>`;
  }

  function extractTopicTag(post) {
    if (post.promoted) return { label: "Sponsored", isPromo: true };
    const m = String(post.body || "").match(/#([A-Za-z][A-Za-z0-9]+)/);
    if (m) {
      const pretty = m[1].replace(/([a-z])([A-Z])/g, "$1 $2");
      return { label: pretty, isPromo: false };
    }
    if (post.media?.type === "article") return { label: "Report", isPromo: false };
    if (post.media?.type === "video") return { label: "Video Note", isPromo: false };
    return { label: "Field Note", isPromo: false };
  }

  function estimateReadTime(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 180));
    return `${mins} min read`;
  }

  function renderHeader(route, searchQuery, ui) {
    const store = window.VL_STORE;
    const me = store.getCurrentUser();
    const unreadNotifs = store.getUnreadNotificationCount();
    const unreadMsgs = store.getUnreadMessageCount();
    const pendingInvites = store.getPendingInvitesCount();
    const isSearch = route.name === "search";
    const placeholder = route.name === "jobs" ? "Describe the job you want" : "Search";

    const navItem = (id, label, outlineIcon, filledIcon, badgeHtml = "") => {
      const active = route.name === id || (id === "home" && route.name === "post");
      return `
        <li class="vl-nav__item">
          <button type="button" class="vl-nav__btn ${active ? "is-active" : ""}" data-action="nav" data-route="${id}" aria-label="${esc(label)}" ${active ? 'aria-current="page"' : ""}>
            <span class="vl-nav__icon-wrap">
              ${active ? filledIcon : outlineIcon}
              ${badgeHtml}
            </span>
            <span class="vl-nav__label">${esc(label)}</span>
          </button>
        </li>`;
    };

    const homeDot = route.name !== "home" && ui.homeBadgeUnread ? `<span class="vl-nav__badge-dot" aria-label="New updates"></span>` : "";
    const netBadge = pendingInvites > 0 ? `<span class="vl-nav__badge-count" aria-label="${pendingInvites} pending invitations">${pendingInvites}</span>` : "";
    const msgBadge = unreadMsgs > 0 ? `<span class="vl-nav__badge-count" aria-label="${unreadMsgs} unread messages">${unreadMsgs}</span>` : "";
    const notifBadge = unreadNotifs > 0 ? `<span class="vl-nav__badge-count" aria-label="${unreadNotifs} unread notifications">${unreadNotifs}</span>` : "";

    return `
      <div class="vl-header__inner">
        <div class="vl-header__left">
          <a href="#/feed" class="vl-logo-btn" aria-label="LinkedIn Home">${ICONS.linkedinLogo}<span class="vl-logo-mark-tag vl-rd-only">Concept</span></a>
          <div class="vl-search-wrap ${isSearch ? "is-expanded" : ""}" id="vl-search-wrap">
            <form class="vl-search-bar" id="vl-search-form" role="search">
              <span class="vl-search-bar__icon">${ICONS.search}</span>
              <input
                type="text"
                id="vl-search-input"
                class="vl-search-bar__input"
                placeholder="${esc(placeholder)}"
                value="${esc(searchQuery || "")}"
                autocomplete="off"
                aria-label="Search profiles, posts, jobs, and organizations"
                aria-expanded="false"
                aria-controls="vl-search-dropdown"
              />
              ${searchQuery ? `<button type="button" class="vl-search-bar__clear" data-action="clear-search" aria-label="Clear search">${ICONS.close}</button>` : `<button type="button" class="vl-kbd-hint vl-rd-only" data-action="open-command-palette" aria-label="Open command palette">⌘K</button>`}
            </form>
            <div id="vl-search-dropdown" class="vl-search-dropdown" hidden></div>
          </div>
        </div>

        <nav class="vl-nav" aria-label="Primary navigation">
          <ul class="vl-nav__list">
            ${navItem("home", "Home", ICONS.homeOutline, ICONS.homeFilled, homeDot)}
            ${navItem("network", "Network", ICONS.networkOutline, ICONS.networkFilled, netBadge)}
            ${navItem("jobs", "Jobs", ICONS.jobsOutline, ICONS.jobsFilled)}
            ${navItem("messaging", "Messaging", ICONS.messagingOutline, ICONS.messagingFilled, msgBadge)}
            ${navItem("notifications", "Notifications", ICONS.notificationsOutline, ICONS.notificationsFilled, notifBadge)}
            <li class="vl-nav__item">
              <button type="button" class="vl-nav__btn" id="vl-me-trigger" data-action="toggle-me-menu" aria-haspopup="menu" aria-expanded="false" aria-label="Me menu">
                <span class="vl-nav__icon-wrap">${renderAvatar(me, 24)}</span>
                <span class="vl-nav__label">Me ${ICONS.caretDown}</span>
              </button>
            </li>
            <li class="vl-nav__divider" aria-hidden="true"></li>
            <li class="vl-nav__item">
              <button type="button" class="vl-nav__btn" id="vl-biz-trigger" data-action="toggle-biz-menu" aria-haspopup="menu" aria-expanded="false" aria-label="For Business">
                <span class="vl-nav__icon-wrap">${ICONS.gridBusiness}</span>
                <span class="vl-nav__label">For Business ${ICONS.caretDown}</span>
              </button>
            </li>
            <li class="vl-nav__item">
              <button type="button" class="vl-nav__btn vl-nav__premium" data-action="open-premium-modal" aria-label="Try Premium for $0">
                <span class="vl-nav__icon-wrap">${ICONS.premiumSquare}</span>
                <span class="vl-nav__label">Try Premium for $0</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>`;
  }

  function renderMiniProfileCard() {
    const store = window.VL_STORE;
    const me = store.getCurrentUser();
    const org = store.getOrg(me?.orgId);
    const coverHtml = me?.cover ? `<img src="${esc(me.cover)}" alt="" />` : "";
    return `
      <section class="vl-card" aria-label="Your profile summary">
        <div class="vl-mini-profile__cover">${coverHtml}</div>
        <div class="vl-mini-profile__body">
          <button type="button" class="vl-mini-profile__avatar-btn" data-action="open-profile" data-id="${esc(me.id)}" aria-label="View ${esc(me.name)}'s profile">
            ${renderAvatar(me, 72)}
          </button>
          <h2 class="vl-mini-profile__name">
            <a href="#/profile/${esc(me.id)}">${esc(me.name)}</a>
            ${renderVerified(me.verified)}
          </h2>
          <p class="vl-mini-profile__headline">${esc(me.headline)}</p>
          <p class="vl-mini-profile__location">${esc(me.location.replace(", United States", ""))}</p>
          ${org ? `
            <button type="button" class="vl-mini-profile__org" data-action="open-org" data-id="${esc(org.id)}">
              ${window.vlOrgLogoSvg(org, 20)}
              <span>${esc(org.name)}</span>
            </button>` : ""}
        </div>
      </section>`;
  }

  function renderHomeLeftSidebar() {
    const me = window.VL_STORE.getCurrentUser();
    return `
      <aside class="vl-stack" aria-label="Sidebar">
        ${renderMiniProfileCard()}
        <section class="vl-card">
          <button type="button" class="vl-premium-card" data-action="open-premium-modal">
            <div class="vl-premium-card__hint">See your profile viewers and message anyone on LinkedIn</div>
            <div class="vl-premium-card__cta">${ICONS.premiumSquareSm}<span>Try Premium for $0</span></div>
          </button>
        </section>
        <section class="vl-card vl-stats-card" aria-label="Analytics shortcuts">
          <button type="button" class="vl-stats-row" data-action="open-profile" data-id="${esc(me.id)}">
            <span>Profile viewers</span>
            <span class="vl-stats-row__val">${formatNumber(me.profileViewers)}</span>
          </button>
          <button type="button" class="vl-stats-row" data-action="open-profile" data-id="${esc(me.id)}">
            <span>Post impressions</span>
            <span class="vl-stats-row__val">${formatNumber(me.postImpressions)}</span>
          </button>
        </section>
        <section class="vl-card vl-quick-links" aria-label="Quick links">
          <button type="button" class="vl-quick-links__item" data-action="nav" data-route="saved">
            <span class="vl-quick-links__icon">${ICONS.bookmark}</span>
            <span>Saved items</span>
          </button>
          <button type="button" class="vl-quick-links__item" data-action="nav" data-route="network">
            <span class="vl-quick-links__icon">${ICONS.groups}</span>
            <span>Groups</span>
          </button>
          <button type="button" class="vl-quick-links__item" data-action="nav" data-route="saved">
            <span class="vl-quick-links__icon">${ICONS.newsletters}</span>
            <span>Newsletters</span>
          </button>
          <button type="button" class="vl-quick-links__item" data-action="nav" data-route="network">
            <span class="vl-quick-links__icon">${ICONS.events}</span>
            <span>Events</span>
          </button>
        </section>
      </aside>`;
  }

  function renderCompactFooter() {
    return `
      <footer class="vl-footer" aria-label="Footer">
        <div class="vl-footer__links">
          <button type="button" data-action="open-about-sim">About</button>
          <button type="button" data-action="open-about-sim">Accessibility</button>
          <button type="button" data-action="open-settings">Help Center</button>
          <button type="button" data-action="open-settings">Privacy &amp; Terms ${ICONS.caretDown}</button>
          <button type="button" data-action="open-about-sim">Ad Choices</button>
          <button type="button" data-action="open-about-sim">Advertising</button>
          <button type="button" data-action="toggle-biz-menu">Business Services ${ICONS.caretDown}</button>
          <button type="button" data-action="open-settings">Reset demo data</button>
        </div>
        <div class="vl-footer__brand">
          ${ICONS.linkedinWordmark}
          <span>LinkedIn Corporation © 2026</span>
        </div>
      </footer>`;
  }

  function renderFullFooter() {
    const lang = window.VL_STORE.state.ui.language || "English (English)";
    return `
      <footer class="vl-full-footer" aria-label="LinkedIn Footer">
        <div class="vl-full-footer__col">
          <button type="button" data-action="open-about-sim">About</button>
          <button type="button" data-action="open-about-sim">Community Guidelines</button>
          <button type="button" data-action="open-settings">Privacy &amp; Terms ▾</button>
          <button type="button" data-action="open-about-sim">Sales Solutions</button>
          <button type="button" data-action="open-about-sim">Safety Center</button>
          <div style="margin-top:6px;font-weight:400;">LinkedIn Corporation © 2026</div>
        </div>
        <div class="vl-full-footer__col">
          <button type="button" data-action="open-about-sim">Accessibility</button>
          <button type="button" data-action="nav" data-route="jobs">Careers</button>
          <button type="button" data-action="open-about-sim">Ad Choices</button>
          <button type="button" data-action="open-about-sim">Mobile</button>
        </div>
        <div class="vl-full-footer__col">
          <button type="button" data-action="nav" data-route="jobs">Talent Solutions</button>
          <button type="button" data-action="open-about-sim">Marketing Solutions</button>
          <button type="button" data-action="open-about-sim">Advertising</button>
          <button type="button" data-action="open-about-sim">Small Business</button>
        </div>
        <div class="vl-full-footer__col">
          <div class="vl-full-footer__help">
            ${ICONS.helpCircle}
            <div><strong>Questions?</strong><span>Visit our Help Center.</span></div>
          </div>
          <div class="vl-full-footer__help">
            ${ICONS.settingsGear}
            <div><strong>Manage your account and privacy</strong><button type="button" data-action="open-settings" style="font-weight:400;">Go to your Settings.</button></div>
          </div>
          <div class="vl-full-footer__help">
            ${ICONS.shield}
            <div><strong>Recommendation transparency</strong><span>Simulated local content feed.</span></div>
          </div>
        </div>
        <div class="vl-full-footer__col">
          <label for="vl-footer-lang" style="font-size:12px;">Select language</label>
          <select id="vl-footer-lang" class="vl-lang-select" data-action="change-language">
            <option ${lang === "English (English)" ? "selected" : ""}>English (English)</option>
            <option ${lang === "Español (Spanish)" ? "selected" : ""}>Español (Spanish)</option>
            <option ${lang === "Français (French)" ? "selected" : ""}>Français (French)</option>
            <option ${lang === "Deutsch (German)" ? "selected" : ""}>Deutsch (German)</option>
          </select>
        </div>
      </footer>`;
  }

  function renderPremiumAdCard() {
    const me = window.VL_STORE.getCurrentUser();
    const first = (me?.name || "You").split(/\s+/)[0];
    return `
      <section class="vl-card vl-ad-card" aria-label="Promoted">
        <div class="vl-ad-card__tag"><span>Ad</span>${ICONS.ellipsis}</div>
        <p class="vl-ad-card__copy">Premium subscribers have more profile views and connections on average.</p>
        <div class="vl-ad-card__row">
          ${renderAvatar(me, 56)}
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:600;">${ICONS.premiumSquareSm} Premium</span>
        </div>
        <p class="vl-ad-card__headline">${esc(first)}, explore Premium features locally</p>
        <button type="button" class="vl-btn vl-btn--outline-blue" data-action="open-premium-modal">Try for free</button>
      </section>`;
  }

  function renderHiringAdCard() {
    return `
      <section class="vl-card" aria-label="Hiring banner">
        <div class="vl-hiring-ad">
          <div>
            <div style="margin-bottom:10px;display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;">Linked ${ICONS.linkedinInMini}</div>
            <div class="vl-hiring-ad__copy">See <span>who’s hiring</span> on LinkedIn</div>
          </div>
          <div class="vl-hiring-ad__img">
            <img src="assets/images/ad_hiring.jpg" alt="Professional working at a laptop" />
          </div>
        </div>
      </section>`;
  }

  function renderHomeRightSidebar() {
    const store = window.VL_STORE;
    const expanded = store.state.ui.newsExpanded;
    const visibleNews = expanded ? store.state.news : store.state.news.slice(0, 5);
    return `
      <aside class="vl-stack" aria-label="News and widgets">
        <section class="vl-card vl-news-card">
          <div class="vl-news-card__head">
            <h2 class="vl-news-card__title">LinkedIn News</h2>
            <button type="button" class="vl-icon-btn" data-action="open-about-sim" aria-label="About LinkedIn News">${ICONS.info}</button>
          </div>
          <h3 class="vl-news-card__sub">Top stories</h3>
          <div>
            ${visibleNews
              .map(
                (n, idx) => `
              <button type="button" class="vl-news-item" data-action="open-news" data-id="${esc(n.id)}">
                <span class="vl-news-num vl-rd-only">${String(idx + 1).padStart(2, "0")}</span>
                <div>
                  <div class="vl-news-item__title">${esc(n.title)}</div>
                  <div class="vl-news-item__meta">${esc(n.time)} • ${esc(n.readers)}</div>
                </div>
              </button>`
              )
              .join("")}
          </div>
          <button type="button" class="vl-news-more" data-action="toggle-news-expand">
            <span>${expanded ? "Show less" : "Show more news"}</span>
            ${expanded ? ICONS.chevronUp : ICONS.chevronDown}
          </button>
        </section>

        <section class="vl-card vl-puzzle-card">
          <h2 class="vl-puzzle-card__title">LinkedIn Puzzle Games</h2>
          <p class="vl-puzzle-card__sub">Can you fix this?</p>
          <div class="vl-puzzle-preview">
            <div class="vl-zip-mini" aria-hidden="true">
              <svg class="vl-zip-mini__path" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <pattern id="vl-zip-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="8" height="8" fill="#d94e4e"/>
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#e57676" stroke-width="2.2"/>
                  </pattern>
                </defs>
                <path d="M12.5 12.5 H87.5 V62.5" fill="none" stroke="url(#vl-zip-hatch)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div class="vl-zip-mini__cell"><span class="vl-zip-mini__dot">1</span></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"><span class="vl-zip-mini__dot">2</span></div>
              <div class="vl-zip-mini__cell"><span class="vl-zip-mini__dot">3</span></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"><span class="vl-zip-mini__dot">4</span></div>
              <div class="vl-zip-mini__cell"><span class="vl-zip-mini__dot">5</span></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <div class="vl-zip-mini__cell"></div>
              <span class="vl-zip-mini__cursor">${ICONS.cursorPointer}</span>
            </div>
            <div class="vl-puzzle-legend">
              <div>
                <div class="vl-puzzle-dots"><span>1</span><span>2</span><span>3</span></div>
                <div style="margin-top:5px;">Connect the dots in order</div>
              </div>
              <div>
                <div style="display:flex;justify-content:center;margin-bottom:5px;">${ICONS.puzzleFillLegend}</div>
                <div>Fill every cell</div>
              </div>
            </div>
          </div>
          <button type="button" class="vl-btn vl-btn--outline-dark vl-btn--full" style="height:36px;" data-action="open-puzzle">Solve Zip</button>
        </section>

        <div class="vl-sticky-col vl-stack">
          ${renderCompactFooter()}
          ${renderPremiumAdCard()}
        </div>
      </aside>`;
  }

  function renderPostCard(post, options = {}) {
    const store = window.VL_STORE;
    const isHidden = store.state.hiddenPostIds.includes(post.id);
    if (isHidden) {
      return `
        <article class="vl-card vl-hidden-card" data-post-id="${esc(post.id)}">
          <span>Post removed from your feed.</span>
          <button type="button" class="vl-btn vl-btn--link-blue" data-action="unhide-post" data-id="${esc(post.id)}">Undo</button>
        </article>`;
    }

    const isOrg = post.authorType === "organization";
    const org = isOrg ? store.getOrg(post.authorId) : null;
    const author = isOrg ? null : store.getProfile(post.authorId);
    const name = isOrg ? org?.name || "Organization" : author?.name || "Member";
    const headline = isOrg
      ? `${org?.followers || "10,000"} followers`
      : author?.headline || "";
    const verified = isOrg ? org?.verified : author?.verified;
    const degree = isOrg || post.promoted ? "" : store.getDegreeLabel(author);
    const isSelf = !isOrg && author?.id === store.state.currentUserId;
    const isFollowing = !isOrg && store.isFollowing(author?.id);
    const contextPerson = post.contextLabel ? store.getProfile(post.contextLabel.profileId) : null;

    const totalReacts = totalReactions(post.reactions);
    const topTypes = topReactionTypes(post.reactions, 3);
    const activeReaction = post.myReaction ? REACTIONS[post.myReaction] : null;
    const isExpanded = Boolean(options.expanded || options.forceExpandBody);
    const bodyMax = 165;
    const shouldClamp = !isExpanded && post.body.length > bodyMax;
    const clampedText = shouldClamp ? post.body.slice(0, bodyMax).replace(/\s+\S*$/, "") : post.body;
    const commentOpen = Boolean(options.commentOpen);

    let mediaHtml = "";
    if (post.media?.type === "image" && post.media.src) {
      mediaHtml = `<div class="vl-post__media"><img src="${esc(post.media.src)}" alt="${esc(post.media.alt || "Post image")}" /></div>`;
    } else if (post.media?.type === "video" && post.media.src) {
      mediaHtml = `
        <div class="vl-post__media" data-video-post="${esc(post.id)}">
          <img src="${esc(post.media.src)}" alt="${esc(post.media.alt || "Video preview")}" />
          <button type="button" class="vl-video-overlay" data-action="toggle-video-play" data-id="${esc(post.id)}" aria-label="Play simulated video">
            <span class="vl-video-play-btn">${ICONS.play}</span>
          </button>
          <span class="vl-video-badge">${esc(post.media.duration || "1:00")}</span>
          <div class="vl-video-progress"><div class="vl-video-progress__fill"></div></div>
        </div>`;
    } else if (post.media?.type === "article") {
      mediaHtml = `
        <button type="button" class="vl-article-card" data-action="open-post-detail" data-id="${esc(post.id)}">
          <div class="vl-article-card__graphic">
            <span class="vl-article-card__kicker">Published report · 2026</span>
            <div class="vl-article-card__headline">${esc(post.media.title)}</div>
          </div>
          <div class="vl-article-card__footer">
            <span class="vl-article-card__title">${esc(post.media.title)}</span>
            <span class="vl-article-card__domain">${esc(post.media.domain || "article.example")}</span>
          </div>
        </button>`;
    } else if (post.media?.type === "promo") {
      mediaHtml = `
        <div class="vl-promo-strip">
          <div>
            <div class="vl-promo-strip__title">${esc(post.media.headline)}</div>
            <div class="vl-promo-strip__sub">${esc(post.media.subline)}</div>
          </div>
          <button type="button" class="vl-btn vl-btn--outline-blue" data-action="open-org" data-id="${esc(post.authorId)}">${esc(post.media.cta || "Learn more")}</button>
        </div>`;
    }

    const avatarHtml = isOrg
      ? `<button type="button" style="border:0;background:transparent;padding:0;" data-action="open-org" data-id="${esc(org.id)}" aria-label="View ${esc(name)}">${window.vlOrgLogoSvg(org, 48)}</button>`
      : `<button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(author.id)}" aria-label="View ${esc(name)}'s profile">${renderAvatar(author, 48)}</button>`;

    const commentsList = post.comments || [];
    const me = store.getCurrentUser();
    const commentsHtml = commentOpen
      ? `
        <div class="vl-comments">
          <form class="vl-comment-form" data-form="comment" data-post-id="${esc(post.id)}">
            ${renderAvatar(me, 32)}
            <input type="text" class="vl-comment-input" name="commentText" placeholder="Add a comment…" aria-label="Add a comment" />
            <button type="submit" class="vl-btn vl-btn--primary vl-btn--sm">Post</button>
          </form>
          ${commentsList
            .map((c) => {
              const ca = store.getProfile(c.authorId);
              return `
                <div class="vl-comment-item">
                  <button type="button" style="border:0;background:transparent;padding:0;border-radius:50%;" data-action="open-profile" data-id="${esc(c.authorId)}">${renderAvatar(ca, 32)}</button>
                  <div style="flex:1 1 auto;min-width:0;">
                    <div class="vl-comment-bubble">
                      <div class="vl-comment-bubble__top">
                        <button type="button" class="vl-comment-bubble__author" data-action="open-profile" data-id="${esc(c.authorId)}">${esc(ca?.name || "Member")}</button>
                        <span class="vl-comment-bubble__time">${esc(c.createdAt)}</span>
                      </div>
                      <div class="vl-comment-bubble__headline">${esc(ca?.headline || "")}</div>
                      <div class="vl-comment-bubble__text">${formatRichText(c.text)}</div>
                    </div>
                    <div class="vl-comment-meta-bar">
                      <button type="button" class="vl-comment-like-btn ${c.liked ? "is-liked" : ""}" data-action="toggle-comment-like" data-post-id="${esc(post.id)}" data-comment-id="${esc(c.id)}">
                        ${c.liked ? "Liked" : "Like"}${c.likes > 0 ? ` · ${c.likes}` : ""}
                      </button>
                    </div>
                  </div>
                </div>`;
            })
            .join("")}
        </div>`
      : "";

    const trayButtons = window.VL_REACTION_ORDER.map(
      (key) => `<button type="button" class="vl-reaction-tray__btn" data-action="react-post" data-id="${esc(post.id)}" data-reaction="${key}" data-label="${REACTIONS[key].label}" aria-label="${REACTIONS[key].label}">${REACTIONS[key].svg}</button>`
    ).join("");

    const reactionBadges = topTypes.length
      ? topTypes.map((k) => `<span class="vl-reaction-chip" title="${REACTIONS[k].label}">${REACTIONS[k].svg}</span>`).join("")
      : "";

    const topicMeta = extractTopicTag(post);
    const readTime = estimateReadTime(post.body);

    return `
      <article class="vl-card vl-post ${post.promoted ? "is-promoted" : ""}" data-post-id="${esc(post.id)}">
        ${contextPerson ? `
          <div class="vl-post__context">
            <div class="vl-post__context-left">
              ${renderAvatar(contextPerson, 24)}
              <span><strong>${esc(contextPerson.name)}</strong> ${esc(post.contextLabel.text)}</span>
            </div>
            <button type="button" class="vl-icon-btn" data-action="open-post-menu" data-id="${esc(post.id)}" aria-label="Post options">${ICONS.ellipsis}</button>
          </div>` : ""}

        <div class="vl-post__rd-meta vl-rd-only vl-rd-flex">
          <span class="vl-topic-badge ${topicMeta.isPromo ? "vl-topic-badge--promo" : ""}">${esc(topicMeta.label)}</span>
          <span class="vl-read-time">${post.promoted ? "Featured partner" : esc(readTime)}</span>
        </div>

        <div class="vl-post__header">
          <div class="vl-post__author-wrap">
            ${avatarHtml}
            <div class="vl-post__author-meta">
              <div class="vl-post__author-line">
                <button type="button" class="vl-post__author-name" data-action="${isOrg ? "open-org" : "open-profile"}" data-id="${esc(isOrg ? org.id : author.id)}">${esc(name)}</button>
                ${renderVerified(verified)}
                ${degree ? `<span class="vl-post__degree">• ${esc(degree)}</span>` : ""}
              </div>
              <div class="vl-post__headline">${esc(headline)}</div>
              <div class="vl-post__time">
                ${post.promoted ? "Promoted" : `<span>${esc(post.createdAt)}${post.edited ? " (edited)" : ""}</span><span>•</span>${ICONS.globe}`}
              </div>
            </div>
          </div>
          <div class="vl-post__header-controls">
            ${!isOrg && !isSelf && !isFollowing && degree !== "1st" ? `<button type="button" class="vl-post__follow-btn" data-action="toggle-follow" data-id="${esc(author.id)}">${ICONS.plus} Follow</button>` : ""}
            <button type="button" class="vl-icon-btn" data-action="open-post-menu" data-id="${esc(post.id)}" aria-haspopup="menu" aria-label="Open post menu">${ICONS.ellipsis}</button>
            ${!post.promoted && !options.detailView ? `<button type="button" class="vl-icon-btn" data-action="hide-post" data-id="${esc(post.id)}" aria-label="Hide post">${ICONS.close}</button>` : ""}
          </div>
        </div>

        <div class="vl-post__body">
          ${shouldClamp
            ? `<div>${formatRichText(clampedText)}<span class="vl-post__ellipsis">…</span><button type="button" class="vl-post__more-inline" data-action="expand-post-text" data-id="${esc(post.id)}">more</button></div>`
            : `<div>${formatRichText(post.body)}</div>`}
        </div>

        ${mediaHtml}

        <div class="vl-post__bar">
          <div class="vl-post__actions">
            <div class="vl-post__action-wrap">
              <div class="vl-reaction-tray" role="group" aria-label="Reactions">${trayButtons}</div>
              <button
                type="button"
                class="vl-post__action ${activeReaction ? `is-reacted-${activeReaction.id}` : ""}"
                data-action="react-post"
                data-id="${esc(post.id)}"
                data-reaction="${activeReaction ? activeReaction.id : "like"}"
                aria-label="${activeReaction ? `Remove ${activeReaction.label} reaction` : "Like post"}"
              >
                ${activeReaction ? ICONS.likeFilled : ICONS.like}
                <span>${totalReacts > 0 ? formatNumber(totalReacts) : "Like"}</span>
              </button>
            </div>
            <button type="button" class="vl-post__action" data-action="toggle-comments" data-id="${esc(post.id)}" aria-expanded="${commentOpen}" aria-label="Comment (${commentsList.length})">
              ${ICONS.comment}
              <span>${commentsList.length > 0 ? formatNumber(commentsList.length) : "Comment"}</span>
            </button>
            <button type="button" class="vl-post__action ${post.reposted ? "is-reposted" : ""}" data-action="toggle-repost" data-id="${esc(post.id)}" aria-label="Repost (${post.repostCount || 0})">
              ${ICONS.repost}
              <span>${post.repostCount > 0 ? formatNumber(post.repostCount) : "Repost"}</span>
            </button>
            <button type="button" class="vl-post__action" data-action="open-send-post" data-id="${esc(post.id)}" aria-label="Send post">
              ${ICONS.send}
            </button>
          </div>
          ${reactionBadges ? `<button type="button" class="vl-post__reaction-stack" data-action="open-post-detail" data-id="${esc(post.id)}" aria-label="${formatNumber(totalReacts)} reactions">${reactionBadges}</button>` : ""}
        </div>

        ${commentsHtml}
      </article>`;
  }

  function renderMessagingDock(route) {
    if (route.name === "messaging") return "";
    const store = window.VL_STORE;
    const me = store.getCurrentUser();
    const ui = store.state.ui;
    const convs = store.state.conversations;
    const activeConv = ui.msgDockConvId ? convs.find((c) => c.id === ui.msgDockConvId) : null;

    let chatHtml = "";
    if (activeConv) {
      const peer = store.getProfile(activeConv.participantId);
      chatHtml = `
        <div class="vl-dock-chat" aria-label="Chat with ${esc(peer?.name || "Member")}">
          <div class="vl-dock-header" style="cursor:default;">
            <div class="vl-dock-header__left">
              ${renderAvatarWithPresence(peer, 32)}
              <button type="button" style="border:0;background:transparent;padding:0;font-weight:600;font-size:14px;" data-action="open-profile" data-id="${esc(peer?.id)}">${esc(peer?.name || "Member")}</button>
            </div>
            <div>
              <button type="button" class="vl-icon-btn" data-action="nav-conv" data-id="${esc(activeConv.id)}" title="Open in Messaging" aria-label="Open full conversation">${ICONS.arrowRight}</button>
              <button type="button" class="vl-icon-btn" data-action="close-dock-chat" aria-label="Close chat">${ICONS.close}</button>
            </div>
          </div>
          <div class="vl-msg-stream" style="padding:10px 12px;">
            ${activeConv.messages
              .map((m) => {
                const sender = store.getProfile(m.senderId);
                const isSelf = m.senderId === store.state.currentUserId;
                return `
                  <div class="vl-msg-item ${isSelf ? "is-self" : ""}">
                    ${renderAvatar(sender, 24)}
                    <div style="min-width:0;">
                      <div class="vl-msg-item__head"><span class="vl-msg-item__sender">${esc(sender?.name?.split(" ")[0] || "")}</span><span class="vl-msg-item__time">${esc(m.time)}</span></div>
                      <div class="vl-msg-item__text" style="font-size:13px;">${esc(m.text)}</div>
                    </div>
                  </div>`;
              })
              .join("")}
          </div>
          <form data-form="dock-message" data-conv-id="${esc(activeConv.id)}" style="border-top:1px solid var(--vl-border-subtle);padding:8px 10px;display:flex;gap:6px;">
            <input type="text" class="vl-input" name="msgText" placeholder="Write a message…" style="border-radius:999px;padding:6px 12px;font-size:13px;" aria-label="Write a message" />
            <button type="submit" class="vl-btn vl-btn--primary vl-btn--sm">Send</button>
          </form>
        </div>`;
    }

    const listBody = ui.msgDockOpen
      ? `
        <div class="vl-dock-body">
          ${convs
            .map((c) => {
              const p = store.getProfile(c.participantId);
              const last = c.messages[c.messages.length - 1];
              return `
                <button type="button" class="vl-conv-row ${c.unread ? "is-unread" : ""}" data-action="open-dock-chat" data-id="${esc(c.id)}">
                  ${renderAvatarWithPresence(p, 40)}
                  <div class="vl-conv-row__body">
                    <div class="vl-conv-row__top">
                      <span class="vl-conv-row__name">${esc(p?.name || "Member")}</span>
                      <span class="vl-conv-row__date">${esc(c.dateLabel)}</span>
                    </div>
                    <div class="vl-conv-row__snippet">${last ? esc(last.text) : "Start a conversation"}</div>
                  </div>
                </button>`;
            })
            .join("")}
        </div>`
      : "";

    return `
      ${chatHtml}
      <div class="vl-dock-panel">
        <div class="vl-dock-header" data-action="toggle-msg-dock" role="button" tabindex="0" aria-expanded="${ui.msgDockOpen}">
          <div class="vl-dock-header__left">
            ${renderAvatarWithPresence(me, 32)}
            <span>Messaging</span>
          </div>
          <div style="display:flex;align-items:center;gap:2px;">
            <button type="button" class="vl-icon-btn" data-action="nav" data-route="messaging" aria-label="Open Messaging">${ICONS.ellipsis}</button>
            <button type="button" class="vl-icon-btn" data-action="open-new-message" aria-label="New message">${ICONS.compose}</button>
            <span class="vl-icon-btn" aria-hidden="true">${ui.msgDockOpen ? ICONS.chevronDown : ICONS.chevronUp}</span>
          </div>
        </div>
        ${listBody}
      </div>`;
  }

  window.VL_COMP = {
    renderConceptBar,
    renderAvatar,
    renderAvatarWithPresence,
    renderVerified,
    renderHeader,
    renderMiniProfileCard,
    renderHomeLeftSidebar,
    renderHomeRightSidebar,
    renderCompactFooter,
    renderFullFooter,
    renderPremiumAdCard,
    renderHiringAdCard,
    renderPostCard,
    renderMessagingDock
  };
})();
