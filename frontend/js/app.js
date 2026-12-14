/**
 * NoteFlow — Personal Notes Manager Frontend Application
 */
(() => {
  "use strict";

  // Conditionally load popover polyfill only when native Popover API is missing
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(
      () => {}
    );
  }

  // Application State
  const state = {
    notes: [],
    currentView: "dashboard", // "dashboard" | "create" | "detail" | "edit"
    activeNoteId: null,
    searchQuery: "",
    pendingDeleteId: null,
    isLoading: false,
  };

  // DOM Elements
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    openSidebarBtn: document.getElementById("open-sidebar-btn"),
    closeSidebarBtn: document.getElementById("close-sidebar-btn"),
    navItems: document.querySelectorAll(".nav-item[data-nav]"),
    navNotesCount: document.getElementById("nav-notes-count"),

    pageTitle: document.getElementById("page-title"),
    pageSubtitle: document.getElementById("page-subtitle"),
    searchWrapper: document.getElementById("search-wrapper"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    headerAddBtn: document.getElementById("header-add-btn"),

    errorBanner: document.getElementById("error-banner"),
    errorBannerMessage: document.getElementById("error-banner-message"),
    retryFetchBtn: document.getElementById("retry-fetch-btn"),

    views: {
      dashboard: document.getElementById("view-dashboard"),
      create: document.getElementById("view-create"),
      detail: document.getElementById("view-detail"),
      edit: document.getElementById("view-edit"),
    },

    loadingState: document.getElementById("loading-state"),
    emptyState: document.getElementById("empty-state"),
    emptySearchState: document.getElementById("empty-search-state"),
    resetSearchBtn: document.getElementById("reset-search-btn"),
    notesGrid: document.getElementById("notes-grid"),

    createForm: document.getElementById("create-form"),
    createTitle: document.getElementById("create-title"),
    createContent: document.getElementById("create-content"),
    createSubmitBtn: document.getElementById("create-submit-btn"),

    detailTitle: document.getElementById("detail-title"),
    detailDate: document.getElementById("detail-date"),
    detailContent: document.getElementById("detail-content"),
    detailEditBtn: document.getElementById("detail-edit-btn"),
    detailDeleteBtn: document.getElementById("detail-delete-btn"),

    editForm: document.getElementById("edit-form"),
    editId: document.getElementById("edit-id"),
    editTitle: document.getElementById("edit-title"),
    editContent: document.getElementById("edit-content"),
    editSubmitBtn: document.getElementById("edit-submit-btn"),
    editBackBtn: document.getElementById("edit-back-btn"),
    editCancelBtn: document.getElementById("edit-cancel-btn"),

    deleteDialog: document.getElementById("delete-dialog"),
    deleteDialogDesc: document.getElementById("delete-dialog-desc"),
    toastRegion: document.getElementById("toast-region"),
    srAnnouncer: document.getElementById("sr-announcer"),
  };

  // =========================================================================
  // Helpers
  // =========================================================================

  function formatDate(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  function formatShortDate(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  function announce(message) {
    if (typeof document.ariaNotify === "function") {
      document.ariaNotify(message);
      return;
    }
    el.srAnnouncer.textContent = "";
    setTimeout(() => {
      el.srAnnouncer.textContent = message;
    }, 50);
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("popover", "manual");

    const text = document.createElement("span");
    text.className = "toast-text";
    text.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "icon-btn toast-close";
    closeBtn.setAttribute("aria-label", "Close notification");
    closeBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    toast.append(text, closeBtn);
    el.toastRegion.append(toast);

    const dismiss = () => {
      if (toast.isConnected) {
        try {
          toast.hidePopover();
        } catch (_) {}
        toast.remove();
      }
    };

    closeBtn.addEventListener("click", dismiss);

    try {
      toast.showPopover();
    } catch (_) {
      toast.classList.add(":popover-open");
    }

    announce(message);

    let timer = setTimeout(dismiss, 4000);
    toast.addEventListener("focusin", () => clearTimeout(timer));
    toast.addEventListener("focusout", () => {
      timer = setTimeout(dismiss, 2500);
    });
  }

  function setErrorBanner(message) {
    if (!message) {
      el.errorBanner.hidden = true;
      return;
    }
    el.errorBannerMessage.textContent = message;
    el.errorBanner.hidden = false;
  }

  // =========================================================================
  // Post-interaction Validation ARIA Sync (+ :user-invalid fallback)
  // =========================================================================

  function initFormValidation(form) {
    const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap();

    const linkError = (input, shown) => {
      const errorId = input.dataset.error;
      if (!errorId) return;
      const ids = (input.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) input.setAttribute("aria-describedby", ids.join(" "));
      else input.removeAttribute("aria-describedby");
    };

    const syncField = (input, isInvalid) => {
      input.setAttribute("aria-invalid", isInvalid ? "true" : "false");
      linkError(input, isInvalid);
      if (!supportsUserInvalid) {
        input.classList.toggle("user-invalid-fallback", isInvalid);
        input.classList.toggle("user-valid-fallback", !isInvalid);
      }
    };

    const evaluate = (input) => {
      if (!input.matches("input, textarea")) return;
      const trimmedValid = input.value.trim().length > 0 && input.validity.valid;
      if (!trimmedValid && input.value.length > 0 && input.value.trim() === "") {
        input.setCustomValidity("This field cannot be blank spaces.");
      } else {
        input.setCustomValidity("");
      }

      if (supportsUserInvalid) {
        syncField(input, input.matches(":user-invalid"));
      } else {
        syncField(input, !input.validity.valid);
      }
    };

    form.querySelectorAll("input, textarea").forEach((input) => {
      input.setAttribute("aria-invalid", "false");
    });

    form.addEventListener(
      "blur",
      (e) => {
        const input = e.target;
        if (!input.matches?.("input, textarea")) return;
        const st = dirtyState.get(input) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(input, st);
        if (supportsUserInvalid || st.interacted) {
          evaluate(input);
        }
      },
      true
    );

    form.addEventListener("input", (e) => {
      const input = e.target;
      if (!input.matches?.("input, textarea")) return;
      const st = dirtyState.get(input) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(input, st);
      if (supportsUserInvalid || st.blurred) {
        evaluate(input);
      }
    });

    form.addEventListener("reset", () => {
      setTimeout(() => {
        form.querySelectorAll("input, textarea").forEach((input) => {
          dirtyState.delete(input);
          input.setCustomValidity("");
          input.setAttribute("aria-invalid", "false");
          input.classList.remove("user-invalid-fallback", "user-valid-fallback");
          linkError(input, false);
        });
      });
    });

    return {
      validateAll() {
        let firstInvalid = null;
        form.querySelectorAll("input, textarea").forEach((input) => {
          const trimmed = input.value.trim();
          if (!trimmed) {
            input.setCustomValidity("Required");
          } else {
            input.setCustomValidity("");
          }
          const isValid = input.checkValidity();
          syncField(input, !isValid);
          if (!isValid && !firstInvalid) {
            firstInvalid = input;
          }
        });
        if (firstInvalid) {
          firstInvalid.focus();
          return false;
        }
        return true;
      },
    };
  }

  const createValidator = initFormValidation(el.createForm);
  const editValidator = initFormValidation(el.editForm);

  // =========================================================================
  // Sidebar Drawer (Mobile/Tablet)
  // =========================================================================

  function openSidebar() {
    el.sidebar.classList.add("is-open");
    el.sidebarBackdrop.hidden = false;
    el.openSidebarBtn.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    el.sidebar.classList.remove("is-open");
    el.sidebarBackdrop.hidden = true;
    el.openSidebarBtn.setAttribute("aria-expanded", "false");
  }

  el.openSidebarBtn.addEventListener("click", openSidebar);
  el.closeSidebarBtn.addEventListener("click", closeSidebar);
  el.sidebarBackdrop.addEventListener("click", closeSidebar);

  // =========================================================================
  // Navigation & View Switching
  // =========================================================================

  const VIEW_META = {
    dashboard: {
      title: "All Notes",
      subtitle: "Organize your thoughts, ideas, and daily tasks",
      showSearch: true,
      showAdd: true,
    },
    create: {
      title: "Create Note",
      subtitle: "Write a new personal note",
      showSearch: false,
      showAdd: false,
    },
    detail: {
      title: "View Note",
      subtitle: "Full note details",
      showSearch: false,
      showAdd: true,
    },
    edit: {
      title: "Edit Note",
      subtitle: "Update your note title or content",
      showSearch: false,
      showAdd: false,
    },
  };

  function navigateTo(view, noteId = null) {
    state.currentView = view;
    state.activeNoteId = noteId;
    closeSidebar();
    setErrorBanner(null);

    Object.entries(el.views).forEach(([key, section]) => {
      section.hidden = key !== view;
    });

    const meta = VIEW_META[view];
    el.pageTitle.textContent = meta.title;
    el.pageSubtitle.textContent = meta.subtitle;
    el.searchWrapper.hidden = !meta.showSearch;
    el.headerAddBtn.hidden = !meta.showAdd;

    el.navItems.forEach((item) => {
      const isActive = item.dataset.nav === view;
      item.classList.toggle("is-active", isActive);
      if (isActive) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });

    if (view === "create") {
      el.createForm.reset();
      el.createTitle.focus();
    } else if (view === "detail" && noteId) {
      loadNoteDetail(noteId);
    } else if (view === "edit" && noteId) {
      loadNoteForEdit(noteId);
    } else if (view === "dashboard") {
      renderDashboard();
    }
  }

  document.addEventListener("click", (e) => {
    const navTrigger = e.target.closest("[data-nav]");
    if (!navTrigger) return;
    e.preventDefault();
    navigateTo(navTrigger.dataset.nav);
  });

  // =========================================================================
  // Data Fetching & Rendering
  // =========================================================================

  async function fetchNotes() {
    state.isLoading = true;
    setErrorBanner(null);
    renderDashboard();

    try {
      const notes = await NotesAPI.getAll();
      state.notes = Array.isArray(notes) ? notes : [];
      el.navNotesCount.textContent = String(state.notes.length);
    } catch (err) {
      setErrorBanner(err.message || "Failed to load notes from the server.");
    } finally {
      state.isLoading = false;
      if (state.currentView === "dashboard") {
        renderDashboard();
      }
    }
  }

  function getFilteredNotes() {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return state.notes;
    return state.notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }

  function createNoteCard(note) {
    const card = document.createElement("article");
    card.className = "note-card";
    card.tabIndex = 0;
    card.setAttribute("aria-label", `Open note: ${note.title}`);

    const title = document.createElement("h2");
    title.className = "note-card-title";
    title.textContent = note.title;

    const preview = document.createElement("p");
    preview.className = "note-card-preview";
    preview.textContent = note.content;

    const footer = document.createElement("div");
    footer.className = "note-card-footer";

    const date = document.createElement("time");
    date.className = "note-date";
    date.dateTime = note.createdAt;
    date.textContent = formatShortDate(note.createdAt);

    const actions = document.createElement("div");
    actions.className = "note-card-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn";
    editBtn.setAttribute("aria-label", `Edit ${note.title}`);
    editBtn.title = "Edit note";
    editBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn danger";
    deleteBtn.setAttribute("aria-label", `Delete ${note.title}`);
    deleteBtn.title = "Delete note";
    deleteBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';

    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigateTo("edit", note._id);
    });

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      requestDeleteNote(note._id, note.title);
    });

    card.addEventListener("click", () => {
      navigateTo("detail", note._id);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target === card) {
          e.preventDefault();
          navigateTo("detail", note._id);
        }
      }
    });

    actions.append(editBtn, deleteBtn);
    footer.append(date, actions);
    card.append(title, preview, footer);
    return card;
  }

  function renderDashboard() {
    el.navNotesCount.textContent = String(state.notes.length);

    if (state.isLoading) {
      el.loadingState.hidden = false;
      el.emptyState.hidden = true;
      el.emptySearchState.hidden = true;
      el.notesGrid.hidden = true;
      return;
    }

    el.loadingState.hidden = true;

    if (state.notes.length === 0) {
      el.emptyState.hidden = false;
      el.emptySearchState.hidden = true;
      el.notesGrid.hidden = true;
      el.notesGrid.replaceChildren();
      return;
    }

    const filtered = getFilteredNotes();
    el.emptyState.hidden = true;

    if (filtered.length === 0) {
      el.emptySearchState.hidden = false;
      el.notesGrid.hidden = true;
      el.notesGrid.replaceChildren();
      return;
    }

    el.emptySearchState.hidden = true;
    el.notesGrid.hidden = false;

    const fragment = document.createDocumentFragment();
    filtered.forEach((note) => fragment.append(createNoteCard(note)));
    el.notesGrid.replaceChildren(fragment);
  }

  async function loadNoteDetail(id) {
    let note = state.notes.find((n) => n._id === id);
    if (!note) {
      try {
        note = await NotesAPI.getById(id);
      } catch (err) {
        setErrorBanner(err.message || "Could not load note.");
        navigateTo("dashboard");
        return;
      }
    }

    el.detailTitle.textContent = note.title;
    el.detailDate.dateTime = note.createdAt;
    el.detailDate.textContent = formatDate(note.createdAt);
    el.detailContent.textContent = note.content;

    el.detailEditBtn.onclick = () => navigateTo("edit", note._id);
    el.detailDeleteBtn.onclick = () => requestDeleteNote(note._id, note.title);
  }

  async function loadNoteForEdit(id) {
    el.editForm.reset();
    let note = state.notes.find((n) => n._id === id);
    if (!note) {
      try {
        note = await NotesAPI.getById(id);
      } catch (err) {
        setErrorBanner(err.message || "Could not load note for editing.");
        navigateTo("dashboard");
        return;
      }
    }

    el.editId.value = note._id;
    el.editTitle.value = note.title;
    el.editContent.value = note.content;
    el.editTitle.focus();
  }

  // =========================================================================
  // Search Handlers
  // =========================================================================

  el.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    el.clearSearchBtn.hidden = state.searchQuery.length === 0;
    if (state.currentView === "dashboard") {
      renderDashboard();
    }
  });

  function clearSearch() {
    state.searchQuery = "";
    el.searchInput.value = "";
    el.clearSearchBtn.hidden = true;
    renderDashboard();
    el.searchInput.focus();
  }

  el.clearSearchBtn.addEventListener("click", clearSearch);
  el.resetSearchBtn.addEventListener("click", clearSearch);
  el.retryFetchBtn.addEventListener("click", fetchNotes);

  // =========================================================================
  // Create & Edit Form Submissions
  // =========================================================================

  el.createForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!createValidator.validateAll()) return;

    const title = el.createTitle.value.trim();
    const content = el.createContent.value.trim();

    el.createSubmitBtn.disabled = true;
    el.createSubmitBtn.textContent = "Saving...";
    setErrorBanner(null);

    try {
      const created = await NotesAPI.create({ title, content });
      state.notes.unshift(created);
      navigateTo("dashboard");
      showToast("Note created successfully.");
    } catch (err) {
      setErrorBanner(err.message || "Failed to create note.");
      showToast(err.message || "Failed to create note.", "error");
    } finally {
      el.createSubmitBtn.disabled = false;
      el.createSubmitBtn.textContent = "Save Note";
    }
  });

  el.editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editValidator.validateAll()) return;

    const id = el.editId.value;
    const title = el.editTitle.value.trim();
    const content = el.editContent.value.trim();

    el.editSubmitBtn.disabled = true;
    el.editSubmitBtn.textContent = "Saving...";
    setErrorBanner(null);

    try {
      const updated = await NotesAPI.update(id, { title, content });
      const idx = state.notes.findIndex((n) => n._id === id);
      if (idx !== -1) state.notes[idx] = updated;
      navigateTo("detail", id);
      showToast("Note updated successfully.");
    } catch (err) {
      setErrorBanner(err.message || "Failed to update note.");
      showToast(err.message || "Failed to update note.", "error");
    } finally {
      el.editSubmitBtn.disabled = false;
      el.editSubmitBtn.textContent = "Save Changes";
    }
  });

  el.editBackBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (state.activeNoteId) navigateTo("detail", state.activeNoteId);
    else navigateTo("dashboard");
  });

  el.editCancelBtn.addEventListener("click", () => {
    if (state.activeNoteId) navigateTo("detail", state.activeNoteId);
    else navigateTo("dashboard");
  });

  // =========================================================================
  // Delete Confirmation Dialog (<dialog>)
  // =========================================================================

  function requestDeleteNote(id, title) {
    state.pendingDeleteId = id;
    el.deleteDialogDesc.textContent = `Are you sure you want to permanently delete "${title}"? This action cannot be undone.`;
    el.deleteDialog.showModal();
  }

  el.deleteDialog.addEventListener("close", async () => {
    const action = el.deleteDialog.returnValue;
    el.deleteDialog.returnValue = "";

    const idToDelete = state.pendingDeleteId;
    state.pendingDeleteId = null;

    if (action !== "delete" || !idToDelete) return;

    try {
      await NotesAPI.remove(idToDelete);
      state.notes = state.notes.filter((n) => n._id !== idToDelete);
      if (state.currentView === "detail" || state.currentView === "edit") {
        navigateTo("dashboard");
      } else {
        renderDashboard();
      }
      showToast("Note deleted.");
    } catch (err) {
      setErrorBanner(err.message || "Failed to delete note.");
      showToast(err.message || "Failed to delete note.", "error");
    }
  });

  // =========================================================================
  // Initialize
  // =========================================================================

  fetchNotes();
})();
