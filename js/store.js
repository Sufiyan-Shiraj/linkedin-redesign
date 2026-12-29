/* Offline-first data layer: loads data/*.json (HTTP) or data/seed-bundle.js (file://), persists via IndexedDB with localStorage fallback */
(function () {
  "use strict";

  const DB_NAME = "vanta_linkedin_db";
  const DB_VERSION = 1;
  const STORE_NAME = "state";
  const STATE_KEY = "app_state_v1";
  const LS_KEY = "vanta_linkedin_state_v1";
  const PREFS_KEY = "vanta_linkedin_prefs_v1";

  const JSON_FILES = [
    ["organizations", "data/organizations.json"],
    ["profiles", "data/profiles.json"],
    ["connections", "data/connections.json"],
    ["posts", "data/posts.json"],
    ["messages", "data/messages.json"],
    ["notifications", "data/notifications.json"],
    ["jobs", "data/jobs.json"],
    ["news", "data/news.json"]
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
      promise.then(
        (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  function openIdb() {
    return withTimeout(
      new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") {
          reject(new Error("IndexedDB unavailable"));
          return;
        }
        let req;
        try {
          req = indexedDB.open(DB_NAME, DB_VERSION);
        } catch (err) {
          reject(err);
          return;
        }
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
        req.onblocked = () => reject(new Error("IndexedDB blocked"));
      }),
      350,
      "IndexedDB open"
    );
  }

  async function idbGet(key) {
    const db = await openIdb();
    return withTimeout(
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      }),
      350,
      "IndexedDB get"
    );
  }

  async function idbSet(key, value) {
    const db = await openIdb();
    return withTimeout(
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      }),
      500,
      "IndexedDB set"
    );
  }

  async function idbClear() {
    const db = await openIdb();
    return withTimeout(
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const req = tx.objectStore(STORE_NAME).clear();
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      }),
      500,
      "IndexedDB clear"
    );
  }

  async function fetchSeedData() {
    const canFetch = location.protocol === "http:" || location.protocol === "https:";
    if (canFetch) {
      try {
        const entries = await Promise.all(
          JSON_FILES.map(async ([key, path]) => {
            const res = await fetch(path, { cache: "no-cache" });
            if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
            return [key, await res.json()];
          })
        );
        const seed = {};
        entries.forEach(([k, v]) => (seed[k] = v));
        return { seed, source: "json-files" };
      } catch (err) {
        console.warn("Falling back to bundled seed data:", err.message);
      }
    }
    if (window.VANTA_LINKEDIN_SEED) {
      return { seed: deepClone(window.VANTA_LINKEDIN_SEED), source: "seed-bundle" };
    }
    throw new Error("No seed dataset available.");
  }

  function buildInitialState(seed) {
    return {
      version: 1,
      currentUserId: seed.profiles.currentUserId || "elena-vasquez",
      organizations: deepClone(seed.organizations.organizations || []),
      profiles: deepClone(seed.profiles.profiles || []),
      connections: deepClone(seed.connections || {}),
      posts: deepClone(seed.posts.posts || []),
      conversations: deepClone(seed.messages.conversations || []),
      notifications: deepClone(seed.notifications.notifications || []),
      jobs: deepClone(seed.jobs.jobs || []),
      news: deepClone(seed.news.news || []),
      puzzles: deepClone(seed.news.puzzles || []),
      suggestedSearches: deepClone(seed.news.suggestedSearches || []),
      hiddenPostIds: [],
      mutedAuthorIds: [],
      savedJobIds: [],
      appliedJobIds: [],
      dismissedJobIds: [],
      jobPreferences: {
        titles: "Product Designer, Design Systems Lead",
        locations: "Seattle, WA · Remote",
        workTypes: ["Hybrid", "Remote"]
      },
      recentSearches: [],
      ui: {
        feedTab: "foryou",
        feedSort: "top",
        hiringCardDismissed: false,
        profileViewersDismissed: false,
        newsExpanded: false,
        networkTab: "grow",
        catchUpFilter: "all",
        msgFilter: "focused",
        msgSearch: "",
        activeConversationId: (seed.messages.conversations || [])[0]?.id || null,
        msgDockOpen: false,
        msgDockConvId: null,
        notifFilter: "all",
        jobsPrefsCollapsed: false,
        jobsSection: "recommended",
        homeBadgeUnread: true,
        language: "English (English)"
      }
    };
  }

  class VantaLinkedInStore {
    constructor() {
      this.state = null;
      this.seedSource = "unknown";
      this.storageMode = "memory";
      this.listeners = new Set();
      this.saveTimer = null;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify(reason = "update") {
      this.listeners.forEach((fn) => {
        try {
          fn(this.state, reason);
        } catch (err) {
          console.error("Store listener error:", err);
        }
      });
    }

    async init() {
      const { seed, source } = await fetchSeedData();
      this.seedSource = source;
      this._rawSeed = seed;

      let loaded = null;
      try {
        loaded = await idbGet(STATE_KEY);
        this.storageMode = "indexeddb";
      } catch {
        try {
          const raw = localStorage.getItem(LS_KEY);
          if (raw) loaded = JSON.parse(raw);
          this.storageMode = "localstorage";
        } catch {
          this.storageMode = "memory";
        }
      }

      if (loaded && loaded.version === 1 && Array.isArray(loaded.profiles)) {
        this.state = loaded;
        // Merge any missing UI defaults safely
        this.state.ui = Object.assign(buildInitialState(seed).ui, loaded.ui || {});
      } else {
        this.state = buildInitialState(seed);
        await this.persistNow();
      }

      try {
        const prefsRaw = localStorage.getItem(PREFS_KEY);
        if (prefsRaw) {
          const prefs = JSON.parse(prefsRaw);
          if (prefs.feedSort) this.state.ui.feedSort = prefs.feedSort;
        }
      } catch {
        // Ignore restricted storage
      }

      return this.state;
    }

    persist() {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => this.persistNow(), 120);
    }

    async persistNow() {
      if (!this.state) return;
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify({ feedSort: this.state.ui.feedSort }));
      } catch {
        // Ignore
      }
      if (this.storageMode === "indexeddb") {
        try {
          await idbSet(STATE_KEY, this.state);
          return;
        } catch (err) {
          console.warn("IndexedDB write failed, trying localStorage:", err);
          this.storageMode = "localstorage";
        }
      }
      if (this.storageMode === "localstorage") {
        try {
          localStorage.setItem(LS_KEY, JSON.stringify(this.state));
        } catch (err) {
          console.warn("localStorage quota or restriction:", err);
          window.VL_UTILS?.showToast("Storage is full or unavailable — changes remain in memory for this session.");
          this.storageMode = "memory";
        }
      }
    }

    async resetAll() {
      try {
        const { seed, source } = await fetchSeedData();
        this._rawSeed = seed;
        this.seedSource = source;
      } catch {
        // Reuse cached seed
      }
      this.state = buildInitialState(this._rawSeed);
      try {
        await idbClear();
      } catch {
        // Ignore
      }
      try {
        localStorage.removeItem(LS_KEY);
        localStorage.removeItem(PREFS_KEY);
      } catch {
        // Ignore
      }
      await this.persistNow();
      this.notify("reset");
    }

    /* Selectors */
    getCurrentUser() {
      return this.getProfile(this.state.currentUserId);
    }
    getProfile(id) {
      return this.state.profiles.find((p) => p.id === id) || null;
    }
    getOrg(id) {
      return this.state.organizations.find((o) => o.id === id) || null;
    }
    getPost(id) {
      return this.state.posts.find((p) => p.id === id) || null;
    }
    getJob(id) {
      return this.state.jobs.find((j) => j.id === id) || null;
    }
    isConnected(id) {
      return (this.state.connections.connectedIds || []).includes(id);
    }
    isFollowing(id) {
      return (this.state.connections.followingIds || []).includes(id);
    }
    isPendingOutgoing(id) {
      return (this.state.connections.outgoingRequestIds || []).includes(id);
    }
    getIncomingRequestFor(profileId) {
      return (this.state.connections.incomingRequests || []).find((r) => r.profileId === profileId) || null;
    }
    getUnreadNotificationCount() {
      return this.state.notifications.filter((n) => n.unread).length;
    }
    getUnreadMessageCount() {
      return this.state.conversations.filter((c) => c.unread).length;
    }
    getPendingInvitesCount() {
      return (this.state.connections.incomingRequests || []).length;
    }
    getDegreeLabel(profile) {
      if (!profile || profile.id === this.state.currentUserId) return "";
      if (this.isConnected(profile.id)) return "1st";
      return profile.degree === "self" ? "" : profile.degree || "3rd+";
    }
    getMutualProfiles(profile) {
      if (!profile || !Array.isArray(profile.mutualIds)) return [];
      return profile.mutualIds
        .map((id) => this.getProfile(id))
        .filter((p) => p && p.id !== this.state.currentUserId);
    }

    /* Mutations */
    updateUI(patch, reason = "ui") {
      Object.assign(this.state.ui, patch);
      this.persist();
      this.notify(reason);
    }

    reactToPost(postId, reactionType) {
      const post = this.getPost(postId);
      if (!post) return;
      if (!post.reactions) post.reactions = { like: 0, celebrate: 0, support: 0, love: 0, insightful: 0, funny: 0 };
      const prev = post.myReaction;
      if (prev && post.reactions[prev] > 0) post.reactions[prev] -= 1;
      if (prev === reactionType) {
        post.myReaction = null;
      } else {
        post.myReaction = reactionType;
        post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
      }
      window.VL_UTILS.emitNarrativeTriggers(post.triggers, { action: "react", postId, reactionType: post.myReaction });
      this.persist();
      this.notify("post");
    }

    addComment(postId, text) {
      const post = this.getPost(postId);
      if (!post || !text.trim()) return null;
      const comment = {
        id: window.VL_UTILS.uid("cmt"),
        authorId: this.state.currentUserId,
        createdAt: "Just now",
        text: text.trim(),
        likes: 0,
        liked: false
      };
      if (!Array.isArray(post.comments)) post.comments = [];
      post.comments.push(comment);
      this.persist();
      this.notify("post");
      return comment;
    }

    toggleCommentLike(postId, commentId) {
      const post = this.getPost(postId);
      const comment = post?.comments?.find((c) => c.id === commentId);
      if (!comment) return;
      comment.liked = !comment.liked;
      comment.likes = Math.max(0, (comment.likes || 0) + (comment.liked ? 1 : -1));
      this.persist();
      this.notify("post");
    }

    toggleRepost(postId) {
      const post = this.getPost(postId);
      if (!post) return;
      post.reposted = !post.reposted;
      post.repostCount = Math.max(0, (post.repostCount || 0) + (post.reposted ? 1 : -1));
      this.persist();
      this.notify("post");
    }

    toggleSavePost(postId) {
      const post = this.getPost(postId);
      if (!post) return false;
      post.saved = !post.saved;
      this.persist();
      this.notify("post");
      return post.saved;
    }

    hidePost(postId) {
      if (!this.state.hiddenPostIds.includes(postId)) {
        this.state.hiddenPostIds.push(postId);
        this.persist();
        this.notify("post");
      }
    }

    unhidePost(postId) {
      this.state.hiddenPostIds = this.state.hiddenPostIds.filter((id) => id !== postId);
      this.persist();
      this.notify("post");
    }

    muteAuthor(authorId) {
      if (!this.state.mutedAuthorIds.includes(authorId)) {
        this.state.mutedAuthorIds.push(authorId);
        this.persist();
        this.notify("post");
      }
    }

    createPost({ body, visibility = "anyone", media = null }) {
      const post = {
        id: window.VL_UTILS.uid("post"),
        authorId: this.state.currentUserId,
        createdAt: "Just now",
        timestampMs: Date.now(),
        visibility,
        feedBuckets: ["foryou", "network"],
        contextLabel: null,
        body: body.trim(),
        media,
        reactions: { like: 0, celebrate: 0, support: 0, love: 0, insightful: 0, funny: 0 },
        myReaction: null,
        repostCount: 0,
        reposted: false,
        saved: false,
        comments: [],
        triggers: []
      };
      this.state.posts.unshift(post);
      const me = this.getCurrentUser();
      if (me) me.postImpressions = (me.postImpressions || 0) + 1;
      this.persist();
      this.notify("post");
      return post;
    }

    editPost(postId, body) {
      const post = this.getPost(postId);
      if (!post || post.authorId !== this.state.currentUserId) return;
      post.body = body.trim();
      post.edited = true;
      this.persist();
      this.notify("post");
    }

    deletePost(postId) {
      this.state.posts = this.state.posts.filter((p) => p.id !== postId);
      this.persist();
      this.notify("post");
    }

    toggleFollow(profileId) {
      const set = new Set(this.state.connections.followingIds || []);
      let following = false;
      if (set.has(profileId)) {
        set.delete(profileId);
      } else {
        set.add(profileId);
        following = true;
      }
      this.state.connections.followingIds = Array.from(set);
      const target = this.getProfile(profileId);
      if (target) target.followersCount = Math.max(0, (target.followersCount || 0) + (following ? 1 : -1));
      this.persist();
      this.notify("network");
      return following;
    }

    sendConnectionRequest(profileId) {
      if (this.isConnected(profileId) || this.isPendingOutgoing(profileId)) return;
      this.state.connections.outgoingRequestIds = [...(this.state.connections.outgoingRequestIds || []), profileId];
      this.persist();
      this.notify("network");
    }

    cancelConnectionRequest(profileId) {
      this.state.connections.outgoingRequestIds = (this.state.connections.outgoingRequestIds || []).filter((id) => id !== profileId);
      this.persist();
      this.notify("network");
    }

    acceptRequest(reqId) {
      const req = (this.state.connections.incomingRequests || []).find((r) => r.id === reqId);
      if (!req) return null;
      this.state.connections.incomingRequests = this.state.connections.incomingRequests.filter((r) => r.id !== reqId);
      if (!this.isConnected(req.profileId)) {
        this.state.connections.connectedIds.push(req.profileId);
        const me = this.getCurrentUser();
        if (me) me.connectionsCount = (me.connectionsCount || 0) + 1;
      }
      if (!this.isFollowing(req.profileId)) {
        this.state.connections.followingIds.push(req.profileId);
      }
      const p = this.getProfile(req.profileId);
      if (p) p.degree = "1st";
      this.state.notifications.unshift({
        id: window.VL_UTILS.uid("notif"),
        category: "all",
        unread: true,
        time: "Just now",
        actorId: req.profileId,
        targetType: "profile",
        targetId: req.profileId,
        text: `You and <strong>${window.VL_UTILS.esc(p?.name || "Connection")}</strong> are now connected.`,
        cta: { label: "Message", action: "message-profile", targetId: req.profileId }
      });
      this.persist();
      this.notify("network");
      return req;
    }

    ignoreRequest(reqId) {
      this.state.connections.incomingRequests = (this.state.connections.incomingRequests || []).filter((r) => r.id !== reqId);
      this.persist();
      this.notify("network");
    }

    removeConnection(profileId) {
      this.state.connections.connectedIds = (this.state.connections.connectedIds || []).filter((id) => id !== profileId);
      const me = this.getCurrentUser();
      if (me) me.connectionsCount = Math.max(0, (me.connectionsCount || 0) - 1);
      const p = this.getProfile(profileId);
      if (p && p.degree === "1st") p.degree = "2nd";
      this.persist();
      this.notify("network");
    }

    dismissSuggestion(profileId) {
      if (!this.state.connections.dismissedSuggestionIds.includes(profileId)) {
        this.state.connections.dismissedSuggestionIds.push(profileId);
        this.persist();
        this.notify("network");
      }
    }

    toggleCatchUpLike(itemId) {
      const item = (this.state.connections.catchUpItems || []).find((c) => c.id === itemId);
      if (!item) return;
      item.liked = !item.liked;
      item.likes = Math.max(0, (item.likes || 0) + (item.liked ? 1 : -1));
      item.unread = false;
      this.persist();
      this.notify("network");
    }

    markCatchUpRead(itemId) {
      const item = (this.state.connections.catchUpItems || []).find((c) => c.id === itemId);
      if (!item) return;
      item.unread = false;
      this.persist();
      this.notify("network");
    }

    updateCurrentProfile(patch) {
      const me = this.getCurrentUser();
      if (!me) return;
      Object.assign(me, patch);
      window.VL_UTILS.emitNarrativeTriggers(me.triggers, { action: "edit-profile", fields: Object.keys(patch) });
      this.persist();
      this.notify("profile");
    }

    getOrCreateConversation(profileId) {
      let conv = this.state.conversations.find((c) => c.participantId === profileId);
      if (!conv) {
        conv = {
          id: window.VL_UTILS.uid("conv"),
          participantId: profileId,
          dateLabel: window.VL_UTILS.formatDateShort(),
          unread: false,
          starred: false,
          categories: ["focused", this.isConnected(profileId) ? "connections" : "inmail"],
          messages: []
        };
        this.state.conversations.unshift(conv);
        this.persist();
      }
      return conv;
    }

    sendMessage(convId, text) {
      const conv = this.state.conversations.find((c) => c.id === convId);
      if (!conv || !text.trim()) return null;
      const msg = {
        id: window.VL_UTILS.uid("m"),
        senderId: this.state.currentUserId,
        time: window.VL_UTILS.formatTimeNow(),
        dayLabel: "TODAY",
        text: text.trim()
      };
      conv.messages.push(msg);
      conv.dateLabel = window.VL_UTILS.formatDateShort();
      conv.unread = false;
      conv.categories = Array.from(new Set([...(conv.categories || ["focused"]), "focused"])).filter((c) => c !== "unread");
      // Move conversation to top
      this.state.conversations = [conv, ...this.state.conversations.filter((c) => c.id !== convId)];
      this.persist();
      this.notify("messaging");
      return msg;
    }

    markConversationRead(convId, unread = false) {
      const conv = this.state.conversations.find((c) => c.id === convId);
      if (!conv) return;
      conv.unread = unread;
      if (unread) {
        conv.categories = Array.from(new Set([...(conv.categories || ["focused"]), "unread"]));
      } else {
        conv.categories = (conv.categories || []).filter((c) => c !== "unread");
      }
      this.persist();
      this.notify("messaging");
    }

    toggleConversationStar(convId) {
      const conv = this.state.conversations.find((c) => c.id === convId);
      if (!conv) return;
      conv.starred = !conv.starred;
      if (conv.starred) {
        conv.categories = Array.from(new Set([...(conv.categories || ["focused"]), "starred"]));
      } else {
        conv.categories = (conv.categories || []).filter((c) => c !== "starred");
      }
      this.persist();
      this.notify("messaging");
    }

    markNotificationRead(notifId, unread = false) {
      const n = this.state.notifications.find((item) => item.id === notifId);
      if (!n) return;
      n.unread = unread;
      this.persist();
      this.notify("notifications");
    }

    markAllNotificationsRead() {
      this.state.notifications.forEach((n) => (n.unread = false));
      this.persist();
      this.notify("notifications");
    }

    deleteNotification(notifId) {
      this.state.notifications = this.state.notifications.filter((n) => n.id !== notifId);
      this.persist();
      this.notify("notifications");
    }

    toggleSaveJob(jobId) {
      const set = new Set(this.state.savedJobIds || []);
      let saved = false;
      if (set.has(jobId)) set.delete(jobId);
      else {
        set.add(jobId);
        saved = true;
      }
      this.state.savedJobIds = Array.from(set);
      this.persist();
      this.notify("jobs");
      return saved;
    }

    applyJob(jobId) {
      if (!this.state.appliedJobIds.includes(jobId)) {
        this.state.appliedJobIds.push(jobId);
        const job = this.getJob(jobId);
        this.state.notifications.unshift({
          id: window.VL_UTILS.uid("notif"),
          category: "jobs",
          unread: true,
          time: "Just now",
          actorId: job?.orgId || "org-meridian",
          actorType: "organization",
          targetType: "jobs",
          targetId: jobId,
          text: `Your application was submitted to <strong>${window.VL_UTILS.esc(job?.company || "Company")}</strong> for <strong>${window.VL_UTILS.esc(job?.title || "role")}</strong>.`,
          cta: null
        });
        this.persist();
        this.notify("jobs");
      }
    }

    dismissJob(jobId) {
      if (!this.state.dismissedJobIds.includes(jobId)) {
        this.state.dismissedJobIds.push(jobId);
        this.persist();
        this.notify("jobs");
      }
    }

    addRecentSearch(query) {
      const q = String(query || "").trim();
      if (!q) return;
      this.state.recentSearches = [q, ...this.state.recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5);
      this.persist();
    }

    clearRecentSearches() {
      this.state.recentSearches = [];
      this.persist();
      this.notify("search");
    }
  }

  window.VL_STORE = new VantaLinkedInStore();
})();
