/**
 * Personal Notes Manager — Phase 1 UI Preview Application
 * Pure Vanilla JavaScript (ES6+)
 * Uses realistic in-memory sample notes for Phase 1 UI inspection.
 */

(() => {
  'use strict';

  /* ========================================================================
     Sample Notes Data (Phase 1 UI Preview)
     ======================================================================== */
  const SAMPLE_NOTES = [
    {
      id: 'note-1',
      title: 'REST API Architecture & Status Codes',
      content:
        'Design endpoints around resource nouns rather than verbs:\n\n' +
        '• GET /api/notes — Fetch all notes sorted by newest first (200 OK)\n' +
        '• GET /api/notes/:id — Retrieve a single note by ID (200 OK / 404 Not Found)\n' +
        '• POST /api/notes — Validate title & content, persist to MongoDB (201 Created / 400 Bad Request)\n' +
        '• PUT /api/notes/:id — Update existing note fields (200 OK / 400 / 404)\n' +
        '• DELETE /api/notes/:id — Remove record permanently (200 OK / 404)\n\n' +
        'Always return structured JSON error messages and never expose stack traces in production.',
      createdAt: '2026-12-06T10:30:00.000Z',
    },
    {
      id: 'note-2',
      title: 'DInterns Week 1 Deliverables',
      content:
        'Complete Project 01 (Personal Notes Manager) in clean incremental phases:\n\n' +
        '1. Finalize UI/UX wireframes and responsive design system (#2563EB accent on white surface).\n' +
        '2. Build semantic HTML5 views for Dashboard, Create, View, and Edit screens.\n' +
        '3. Implement Express REST API with Mongoose validation and proper HTTP codes.\n' +
        '4. Connect frontend fetch() calls to MongoDB Atlas / local MongoDB and write README documentation.',
      createdAt: '2026-12-05T16:15:00.000Z',
    },
    {
      id: 'note-3',
      title: 'UI Accessibility Checklist',
      content:
        'Key accessibility practices verified for the notes workspace:\n\n' +
        '• Use native <dialog> with showModal() for destructive delete confirmations.\n' +
        '• Defer field validation feedback with :user-invalid so empty forms do not show errors on load.\n' +
        '• Keep aria-invalid and aria-describedby synchronized for screen readers.\n' +
        '• Ensure every button has a clear focus-visible outline and minimum 36–40px tap target.',
      createdAt: '2026-12-04T09:45:00.000Z',
    },
    {
      id: 'note-4',
      title: 'MongoDB & Mongoose Schema Notes',
      content:
        'Note Schema Structure:\n' +
        '- title: String, required, trimmed, max 120 characters\n' +
        '- content: String, required, trimmed\n' +
        '- createdAt: Date, default Date.now\n\n' +
        'Keep MONGODB_URI inside .env (never committed to Git) and provide .env.example for setup.',
      createdAt: '2026-12-02T14:20:00.000Z',
    },
    {
      id: 'note-5',
      title: 'Frontend Performance & CSS Grid Tips',
      content:
        'CSS Grid auto-fill vs responsive breakpoints: using 1 column on mobile (< 640px), 2 columns on tablet (640px–1179px), and 3 columns on wide desktop keeps card line-lengths comfortable for reading.\n\n' +
        'Use line-clamp on previews and preserve whitespace with white-space: pre-wrap in the full View Note screen.',
      createdAt: '2026-11-29T18:05:00.000Z',
    },
    {
      id: 'note-6',
      title: 'Weekend Reading & Study Plan',
      content:
        'Topics to review before the next technical check-in:\n' +
        '- Async/await error handling patterns in Express controllers\n' +
        '- Handling MongoDB ObjectId CastError cleanly (return 400 or 404 instead of 500)\n' +
        '- CORS configuration for local frontend-to-backend integration',
      createdAt: '2026-11-26T08:00:00.000Z',
    },
  ];

  /* ========================================================================
     Application State
     ======================================================================== */
  const state = {
    notes: SAMPLE_NOTES.map((n) => ({ ...n })),
    searchQuery: '',
    sortBy: 'newest',
    isLoading: false,
    pendingDeleteId: null,
    activeRoute: { name: 'dashboard', id: null },
  };

  /* ========================================================================
     DOM References
     ======================================================================== */
  const dom = {
    appMain: document.getElementById('app-main'),
    mainContent: document.getElementById('main-content'),
    sidebar: document.getElementById('app-sidebar'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    drawerOpenBtn: document.getElementById('drawer-open'),
    drawerCloseBtn: document.getElementById('drawer-close'),
    sidebarNoteCount: document.getElementById('sidebar-note-count'),
    navLinks: document.querySelectorAll('.nav-link'),

    headerTitle: document.getElementById('header-title'),
    headerSubtitle: document.getElementById('header-subtitle'),
    headerAddBtn: document.getElementById('header-add-btn'),
    refreshBtn: document.getElementById('refresh-notes-btn'),

    errorBanner: document.getElementById('global-error-banner'),
    errorTitle: document.getElementById('global-error-title'),
    errorMessage: document.getElementById('global-error-message'),
    errorRetryBtn: document.getElementById('error-retry-btn'),
    errorDismissBtn: document.getElementById('error-dismiss-btn'),

    views: {
      dashboard: document.getElementById('view-dashboard'),
      create: document.getElementById('view-create'),
      detail: document.getElementById('view-detail'),
      edit: document.getElementById('view-edit'),
    },

    // Dashboard
    searchInput: document.getElementById('search-input'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    sortSelect: document.getElementById('sort-select'),
    notesCountLabel: document.getElementById('notes-count-label'),
    loadingGrid: document.getElementById('dashboard-loading'),
    emptyNoNotes: document.getElementById('empty-no-notes'),
    emptyNoResults: document.getElementById('empty-no-results'),
    emptySearchDesc: document.getElementById('empty-search-desc'),
    emptyClearSearchBtn: document.getElementById('empty-clear-search-btn'),
    notesGrid: document.getElementById('notes-grid'),

    // Create Form
    createForm: document.getElementById('create-note-form'),
    createTitle: document.getElementById('create-title'),
    createContent: document.getElementById('create-content'),
    createTitleCount: document.getElementById('create-title-count'),
    createContentCount: document.getElementById('create-content-count'),
    createSubmitBtn: document.getElementById('create-submit-btn'),

    // Detail View
    detailActions: document.getElementById('detail-actions'),
    detailArticle: document.getElementById('detail-article'),
    detailNotFound: document.getElementById('detail-not-found'),
    detailTitle: document.getElementById('detail-note-title'),
    detailDate: document.getElementById('detail-note-date'),
    detailWordCount: document.getElementById('detail-word-count'),
    detailContent: document.getElementById('detail-note-content'),
    detailEditBtn: document.getElementById('detail-edit-btn'),
    detailDeleteBtn: document.getElementById('detail-delete-btn'),

    // Edit View
    editBackLink: document.getElementById('edit-back-link'),
    editFormCard: document.getElementById('edit-form-card'),
    editNotFound: document.getElementById('edit-not-found'),
    editPageSubtitle: document.getElementById('edit-page-subtitle'),
    editForm: document.getElementById('edit-note-form'),
    editId: document.getElementById('edit-note-id'),
    editTitle: document.getElementById('edit-title'),
    editContent: document.getElementById('edit-content'),
    editTitleCount: document.getElementById('edit-title-count'),
    editContentCount: document.getElementById('edit-content-count'),
    editCancelBtn: document.getElementById('edit-cancel-btn'),
    editSubmitBtn: document.getElementById('edit-submit-btn'),

    // Delete Confirmation Dialog
    deleteDialog: document.getElementById('delete-dialog'),
    deleteNoteName: document.getElementById('delete-note-name'),

    // Toasts
    toastRegion: document.getElementById('toast-region'),
    toastAnnouncer: document.getElementById('toast-announcer'),

    // Preview Controls
    previewLoadingBtn: document.getElementById('preview-loading-btn'),
    previewErrorBtn: document.getElementById('preview-error-btn'),
    previewEmptyBtn: document.getElementById('preview-empty-btn'),
    previewResetBtn: document.getElementById('preview-reset-btn'),
  };

  /* ========================================================================
     Date & Text Formatting Utilities
     ======================================================================== */
  function formatDate(isoString, includeTime = false) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Unknown date';
    const options = includeTime
      ? { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { month: 'short', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }

  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `note-${window.crypto.randomUUID().slice(0, 8)}`;
    }
    return `note-${Date.now().toString(36)}`;
  }

  /* ========================================================================
     Accessible Toast Notifications (Popover Manual + Fallback)
     ======================================================================== */
  const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover') && typeof HTMLElement.prototype.showPopover === 'function';
  const activeToasts = [];
  const queuedToasts = [];

  function announceNotification(text) {
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(text);
      return;
    }
    dom.toastAnnouncer.textContent = '';
    setTimeout(() => {
      dom.toastAnnouncer.textContent = text;
    }, 30);
  }

  function repositionToasts() {
    let offset = 0;
    for (let i = activeToasts.length - 1; i >= 0; i -= 1) {
      const toast = activeToasts[i];
      toast.style.setProperty('--toast-offset', `${offset}px`);
      offset += toast.offsetHeight + 10;
    }
  }

  function createToastIcon(type) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (type === 'success') {
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      poly.setAttribute('points', '20 6 9 17 4 12');
      svg.appendChild(poly);
    } else if (type === 'error') {
      const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line1.setAttribute('x1', '18');
      line1.setAttribute('y1', '6');
      line1.setAttribute('x2', '6');
      line1.setAttribute('y2', '18');
      const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line2.setAttribute('x1', '6');
      line2.setAttribute('y1', '6');
      line2.setAttribute('x2', '18');
      line2.setAttribute('y2', '18');
      svg.append(line1, line2);
    } else {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '10');
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', '12');
      line.setAttribute('y1', '16');
      line.setAttribute('x2', '12');
      line.setAttribute('y2', '12');
      svg.append(circle, line);
    }
    return svg;
  }

  function showToast(title, message, type = 'success') {
    // Suppress background toasts while a modal <dialog> is open; flush after close
    if (dom.deleteDialog.open) {
      queuedToasts.push({ title, message, type });
      return;
    }

    const previousFocus = document.activeElement;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    if (supportsPopover) {
      toast.setAttribute('popover', 'manual');
    }

    const iconWrap = document.createElement('div');
    iconWrap.className = 'toast-icon';
    iconWrap.appendChild(createToastIcon(type));

    const content = document.createElement('div');
    content.className = 'toast-content';

    const titleEl = document.createElement('p');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;

    const msgEl = document.createElement('p');
    msgEl.className = 'toast-message';
    msgEl.textContent = message;

    content.append(titleEl, msgEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'icon-btn toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    toast.append(iconWrap, content, closeBtn);
    dom.toastRegion.appendChild(toast);

    if (supportsPopover) {
      toast.showPopover();
    } else {
      toast.classList.add('is-open');
    }

    activeToasts.push(toast);
    repositionToasts();
    announceNotification(`${title}. ${message}`);

    let timerId = null;
    let isDismissed = false;

    const dismiss = (manual = false) => {
      if (isDismissed) return;
      isDismissed = true;
      clearTimeout(timerId);

      const wasFocused = toast.contains(document.activeElement);
      const idx = activeToasts.indexOf(toast);
      if (idx !== -1) activeToasts.splice(idx, 1);

      if (supportsPopover && toast.matches(':popover-open')) {
        toast.hidePopover();
      } else {
        toast.classList.remove('is-open');
      }

      setTimeout(() => {
        toast.remove();
        repositionToasts();
      }, 200);

      if (manual && wasFocused) {
        const nextToast = activeToasts[activeToasts.length - 1];
        if (nextToast) {
          nextToast.querySelector('.toast-close')?.focus();
        } else if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
          previousFocus.focus();
        }
      }
    };

    const startTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        // Pause dismissal if user is currently focused inside this toast
        if (toast.contains(document.activeElement)) {
          startTimer();
          return;
        }
        dismiss(false);
      }, 4000);
    };

    closeBtn.addEventListener('click', () => dismiss(true));
    toast.addEventListener('mouseenter', () => clearTimeout(timerId));
    toast.addEventListener('mouseleave', startTimer);
    toast.addEventListener('focusin', () => clearTimeout(timerId));
    toast.addEventListener('focusout', startTimer);

    startTimer();
  }

  /* ========================================================================
     Form Validation & Consistent ARIA Synchronization
     ======================================================================== */
  const FormValidation = (() => {
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.appendChild(announcer);

    let announceTimer;
    let announcedField;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute('aria-label')}: `);
      });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 450);
    };

    const validateWhitespace = (el) => {
      if (!el.matches?.('input[required], textarea[required]')) return;
      if (el.value.length > 0 && el.value.trim().length === 0) {
        el.setCustomValidity('This field cannot contain only spaces.');
      } else {
        el.setCustomValidity('');
      }
    };

    const isFieldInvalid = (el) => {
      if (supportsUserInvalid) {
        return el.matches(':user-invalid');
      }
      return el.classList.contains('user-invalid-fallback');
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      if (!el.dataset.error) return;

      const invalid = isFieldInvalid(el);
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    const updateFallbackState = (input) => {
      const isValid = input.validity.valid;
      input.classList.toggle('user-invalid-fallback', !isValid);
      input.classList.toggle('user-valid-fallback', isValid);
    };

    const resetFormValidation = (form) => {
      form.reset();
      for (const control of form.elements) {
        if (!control.matches?.('input, textarea, select')) continue;
        control.setCustomValidity('');
        dirtyState.delete(control);
        control.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        control.setAttribute('aria-invalid', 'false');
        linkError(control, false);
        flagged.delete(control);
        announced.delete(control);
      }
    };

    const init = () => {
      document.querySelectorAll('form input[data-error], form textarea[data-error]').forEach((el) => {
        el.setAttribute('aria-invalid', 'false');
      });

      document.addEventListener(
        'blur',
        (e) => {
          const target = e.target;
          if (!target.dataset?.error) return;
          validateWhitespace(target);
          if (!supportsUserInvalid) {
            const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
            st.hasBlurred = true;
            dirtyState.set(target, st);
            if (st.hasInteracted) updateFallbackState(target);
          }
          syncAria(target, true);
        },
        true
      );

      document.addEventListener('input', (e) => {
        const target = e.target;
        if (!target.dataset?.error) return;
        validateWhitespace(target);
        if (!supportsUserInvalid) {
          const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
          st.hasInteracted = true;
          dirtyState.set(target, st);
          if (st.hasBlurred) updateFallbackState(target);
        }
        if (target.hasAttribute('aria-invalid')) {
          syncAria(target, false);
        }
      });

      // Suppress native browser popup bubble while keeping :user-invalid active
      document.addEventListener(
        'invalid',
        (e) => {
          e.preventDefault();
          const target = e.target;
          if (!supportsUserInvalid) {
            dirtyState.set(target, { hasInteracted: true, hasBlurred: true });
            updateFallbackState(target);
          }
          announced.add(target);
          syncAria(target, false);
        },
        true
      );
    };

    return { init, validateWhitespace, syncAria, resetFormValidation, updateFallbackState, supportsUserInvalid };
  })();

  /* ========================================================================
     Responsive Navigation Drawer (< 1024px) & Desktop Sidebar (>= 1024px)
     ======================================================================== */
  const desktopMq = window.matchMedia('(min-width: 1024px)');
  let isDrawerOpen = false;

  function syncSidebarRole() {
    if (desktopMq.matches) {
      if (isDrawerOpen) closeDrawer(false);
      dom.sidebar.removeAttribute('role');
      dom.sidebar.removeAttribute('aria-modal');
      dom.appMain.inert = false;
      dom.drawerBackdrop.hidden = true;
    } else if (!isDrawerOpen) {
      dom.sidebar.setAttribute('role', 'dialog');
    }
  }

  function openDrawer() {
    if (desktopMq.matches || isDrawerOpen) return;
    isDrawerOpen = true;
    dom.sidebar.setAttribute('role', 'dialog');
    dom.sidebar.setAttribute('aria-modal', 'true');
    dom.appMain.inert = true;
    dom.drawerOpenBtn.setAttribute('aria-expanded', 'true');

    if (supportsPopover) {
      dom.sidebar.showPopover();
    } else {
      dom.sidebar.classList.add('is-open');
      dom.drawerBackdrop.hidden = false;
    }

    dom.drawerCloseBtn.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!isDrawerOpen) return;
    isDrawerOpen = false;
    dom.appMain.inert = false;
    dom.sidebar.removeAttribute('aria-modal');
    dom.drawerOpenBtn.setAttribute('aria-expanded', 'false');

    if (supportsPopover && dom.sidebar.matches(':popover-open')) {
      dom.sidebar.hidePopover();
    } else {
      dom.sidebar.classList.remove('is-open');
      dom.drawerBackdrop.hidden = true;
    }

    if (restoreFocus && !desktopMq.matches) {
      dom.drawerOpenBtn.focus();
    }
  }

  dom.drawerOpenBtn.addEventListener('click', openDrawer);
  dom.drawerCloseBtn.addEventListener('click', () => closeDrawer(true));
  dom.drawerBackdrop.addEventListener('click', () => closeDrawer(true));
  desktopMq.addEventListener('change', syncSidebarRole);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isDrawerOpen) {
      closeDrawer(true);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (isDrawerOpen && !dom.sidebar.contains(e.target) && !dom.drawerOpenBtn.contains(e.target)) {
      closeDrawer(true);
    }
  });

  /* ========================================================================
     Error Banner Helpers
     ======================================================================== */
  function showGlobalError(title, message) {
    dom.errorTitle.textContent = title;
    dom.errorMessage.textContent = message;
    dom.errorBanner.hidden = false;
  }

  function hideGlobalError() {
    dom.errorBanner.hidden = true;
  }

  /* ========================================================================
     Dashboard Rendering (Grid, Search, Sort, Empty & Loading States)
     ======================================================================== */
  function getFilteredAndSortedNotes() {
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = state.notes.filter((note) => {
      if (!query) return true;
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    });

    return filtered.sort((a, b) => {
      if (state.sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (state.sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function buildNoteCard(note) {
    const article = document.createElement('article');
    article.className = 'note-card';
    article.dataset.noteId = note.id;

    const title = document.createElement('h2');
    title.className = 'note-card-title';

    const link = document.createElement('a');
    link.href = `#/notes/${encodeURIComponent(note.id)}`;
    link.className = 'card-link';
    link.textContent = note.title;
    title.appendChild(link);

    const preview = document.createElement('p');
    preview.className = 'note-card-preview';
    preview.textContent = note.content;

    const footer = document.createElement('footer');
    footer.className = 'note-card-footer';

    const time = document.createElement('time');
    time.className = 'note-card-date';
    time.setAttribute('datetime', note.createdAt);
    time.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';
    const dateText = document.createElement('span');
    dateText.textContent = formatDate(note.createdAt);
    time.appendChild(dateText);

    const actions = document.createElement('div');
    actions.className = 'note-card-actions';

    const editLink = document.createElement('a');
    editLink.href = `#/notes/${encodeURIComponent(note.id)}/edit`;
    editLink.className = 'card-action-btn';
    editLink.setAttribute('aria-label', `Edit ${note.title}`);
    editLink.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg><span class="card-action-label">Edit</span>';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'card-action-btn is-delete';
    deleteBtn.setAttribute('aria-label', `Delete ${note.title}`);
    deleteBtn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg><span class="card-action-label">Delete</span>';
    deleteBtn.addEventListener('click', () => requestDeleteNote(note.id));

    actions.append(editLink, deleteBtn);
    footer.append(time, actions);
    article.append(title, preview, footer);

    return article;
  }

  function renderDashboard() {
    dom.sidebarNoteCount.textContent = String(state.notes.length);
    dom.searchClearBtn.hidden = state.searchQuery.length === 0;

    if (state.isLoading) {
      dom.loadingGrid.hidden = false;
      dom.notesGrid.hidden = true;
      dom.emptyNoNotes.hidden = true;
      dom.emptyNoResults.hidden = true;
      dom.notesCountLabel.textContent = 'Loading notes...';
      return;
    }

    dom.loadingGrid.hidden = true;

    const visibleNotes = getFilteredAndSortedNotes();
    const total = state.notes.length;

    if (total === 0) {
      dom.notesGrid.hidden = true;
      dom.emptyNoResults.hidden = true;
      dom.emptyNoNotes.hidden = false;
      dom.notesCountLabel.textContent = '0 notes';
      return;
    }

    dom.emptyNoNotes.hidden = true;

    if (visibleNotes.length === 0) {
      dom.notesGrid.hidden = true;
      dom.emptyNoResults.hidden = false;
      dom.emptySearchDesc.textContent = `No notes matched "${state.searchQuery.trim()}". Try a different keyword or clear your search.`;
      dom.notesCountLabel.textContent = `Showing 0 of ${total} notes`;
      return;
    }

    dom.emptyNoResults.hidden = true;
    dom.notesGrid.hidden = false;

    const countText =
      state.searchQuery.trim().length > 0
        ? `Showing ${visibleNotes.length} of ${total} note${total === 1 ? '' : 's'}`
        : `${total} note${total === 1 ? '' : 's'}`;
    dom.notesCountLabel.textContent = countText;

    const fragment = document.createDocumentFragment();
    visibleNotes.forEach((note) => {
      fragment.appendChild(buildNoteCard(note));
    });
    dom.notesGrid.replaceChildren(fragment);
  }

  /* ========================================================================
     View Rendering (Create, View, Edit)
     ======================================================================== */
  function updateCounter(inputEl, counterEl, maxLen = null) {
    const len = inputEl.value.length;
    counterEl.textContent = maxLen ? `${len} / ${maxLen}` : `${len} char${len === 1 ? '' : 's'}`;
  }

  function renderDetailView(noteId) {
    const note = state.notes.find((n) => n.id === noteId);
    if (!note) {
      dom.detailArticle.hidden = true;
      dom.detailActions.hidden = true;
      dom.detailNotFound.hidden = false;
      return;
    }

    dom.detailArticle.hidden = false;
    dom.detailActions.hidden = false;
    dom.detailNotFound.hidden = true;

    dom.detailTitle.textContent = note.title;
    dom.detailDate.setAttribute('datetime', note.createdAt);
    dom.detailDate.textContent = formatDate(note.createdAt, true);

    const words = countWords(note.content);
    dom.detailWordCount.textContent = `${words} word${words === 1 ? '' : 's'}`;
    dom.detailContent.textContent = note.content;

    dom.detailEditBtn.href = `#/notes/${encodeURIComponent(note.id)}/edit`;
    dom.detailDeleteBtn.onclick = () => requestDeleteNote(note.id);
  }

  function renderEditView(noteId) {
    const note = state.notes.find((n) => n.id === noteId);
    if (!note) {
      dom.editFormCard.hidden = true;
      dom.editNotFound.hidden = false;
      dom.editBackLink.href = '#/dashboard';
      return;
    }

    dom.editFormCard.hidden = false;
    dom.editNotFound.hidden = true;
    FormValidation.resetFormValidation(dom.editForm);

    dom.editId.value = note.id;
    dom.editTitle.value = note.title;
    dom.editContent.value = note.content;
    dom.editPageSubtitle.textContent = `Created on ${formatDate(note.createdAt, true)}`;
    dom.editBackLink.href = `#/notes/${encodeURIComponent(note.id)}`;

    updateCounter(dom.editTitle, dom.editTitleCount, 120);
    updateCounter(dom.editContent, dom.editContentCount);
  }

  /* ========================================================================
     Client-Side Hash Router
     ======================================================================== */
  function parseRoute() {
    const hash = window.location.hash || '#/dashboard';
    const clean = hash.replace(/^#/, '');

    if (clean === '/create') {
      return { name: 'create', id: null };
    }
    const editMatch = clean.match(/^\/notes\/([^/]+)\/edit$/);
    if (editMatch) {
      return { name: 'edit', id: decodeURIComponent(editMatch[1]) };
    }
    const viewMatch = clean.match(/^\/notes\/([^/]+)$/);
    if (viewMatch) {
      return { name: 'detail', id: decodeURIComponent(viewMatch[1]) };
    }
    return { name: 'dashboard', id: null };
  }

  function navigateTo(hash) {
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function updateHeaderAndNav(route) {
    const meta = {
      dashboard: {
        title: 'All Notes',
        subtitle: 'Manage your ideas, plans, and quick references',
        showAdd: true,
        nav: 'dashboard',
      },
      create: {
        title: 'Create Note',
        subtitle: 'Write and save a new note to your collection',
        showAdd: false,
        nav: 'create',
      },
      detail: {
        title: 'View Note',
        subtitle: 'Read full note content and manage details',
        showAdd: true,
        nav: 'dashboard',
      },
      edit: {
        title: 'Edit Note',
        subtitle: 'Update title or body content for this note',
        showAdd: false,
        nav: 'dashboard',
      },
    }[route.name];

    dom.headerTitle.textContent = meta.title;
    dom.headerSubtitle.textContent = meta.subtitle;
    dom.headerAddBtn.hidden = !meta.showAdd;
    dom.refreshBtn.hidden = route.name !== 'dashboard';

    dom.navLinks.forEach((link) => {
      const active = link.dataset.nav === meta.nav;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function handleRouteChange() {
    const route = parseRoute();
    state.activeRoute = route;

    closeDrawer(false);

    Object.entries(dom.views).forEach(([key, section]) => {
      section.hidden = key !== route.name;
    });

    updateHeaderAndNav(route);

    if (route.name === 'dashboard') {
      renderDashboard();
    } else if (route.name === 'create') {
      FormValidation.resetFormValidation(dom.createForm);
      updateCounter(dom.createTitle, dom.createTitleCount, 120);
      updateCounter(dom.createContent, dom.createContentCount);
    } else if (route.name === 'detail') {
      renderDetailView(route.id);
    } else if (route.name === 'edit') {
      renderEditView(route.id);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ========================================================================
     Create, Edit, Delete Handlers (Phase 1 In-Memory Sample State)
     ======================================================================== */
  function handleFormSubmit(form, onValid) {
    const controls = [...form.querySelectorAll('input[required], textarea[required]')];
    controls.forEach((el) => FormValidation.validateWhitespace(el));

    if (!form.checkValidity()) {
      const firstInvalid = controls.find((el) => !el.validity.valid);
      if (firstInvalid) {
        if (!FormValidation.supportsUserInvalid) {
          FormValidation.updateFallbackState(firstInvalid);
        }
        FormValidation.syncAria(firstInvalid, false);
        firstInvalid.focus();
      }
      return;
    }

    onValid();
  }

  dom.createForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(dom.createForm, () => {
      const newNote = {
        id: generateId(),
        title: dom.createTitle.value.trim(),
        content: dom.createContent.value.trim(),
        createdAt: new Date().toISOString(),
      };
      state.notes.unshift(newNote);
      dom.sidebarNoteCount.textContent = String(state.notes.length);
      hideGlobalError();
      navigateTo('#/dashboard');
      showToast('Note created', `"${newNote.title}" was added to your notes.`, 'success');
    });
  });

  dom.editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(dom.editForm, () => {
      const id = dom.editId.value;
      const note = state.notes.find((n) => n.id === id);
      if (!note) {
        showGlobalError('Update failed', 'The note you tried to update could not be found.');
        navigateTo('#/dashboard');
        return;
      }

      note.title = dom.editTitle.value.trim();
      note.content = dom.editContent.value.trim();
      hideGlobalError();
      navigateTo(`#/notes/${encodeURIComponent(note.id)}`);
      showToast('Note updated', `Changes to "${note.title}" have been saved.`, 'success');
    });
  });

  dom.editCancelBtn.addEventListener('click', () => {
    const id = dom.editId.value;
    if (id) navigateTo(`#/notes/${encodeURIComponent(id)}`);
    else navigateTo('#/dashboard');
  });

  // Live counters
  dom.createTitle.addEventListener('input', () => updateCounter(dom.createTitle, dom.createTitleCount, 120));
  dom.createContent.addEventListener('input', () => updateCounter(dom.createContent, dom.createContentCount));
  dom.editTitle.addEventListener('input', () => updateCounter(dom.editTitle, dom.editTitleCount, 120));
  dom.editContent.addEventListener('input', () => updateCounter(dom.editContent, dom.editContentCount));

  /* ========================================================================
     Delete Confirmation Modal (<dialog>)
     ======================================================================== */
  function requestDeleteNote(noteId) {
    const note = state.notes.find((n) => n.id === noteId);
    if (!note) return;

    state.pendingDeleteId = noteId;
    dom.deleteNoteName.textContent = `"${note.title}"`;
    dom.deleteDialog.showModal();
  }

  dom.deleteDialog.addEventListener('close', () => {
    const action = dom.deleteDialog.returnValue;
    dom.deleteDialog.returnValue = '';

    const deletedId = state.pendingDeleteId;
    state.pendingDeleteId = null;

    if (action === 'confirm' && deletedId) {
      const index = state.notes.findIndex((n) => n.id === deletedId);
      if (index !== -1) {
        const [removed] = state.notes.splice(index, 1);
        dom.sidebarNoteCount.textContent = String(state.notes.length);

        if (state.activeRoute.name === 'detail' || state.activeRoute.name === 'edit') {
          navigateTo('#/dashboard');
        } else {
          renderDashboard();
        }
        showToast('Note deleted', `"${removed.title}" was removed.`, 'success');
      }
    }

    // Flush any queued toasts suppressed while modal was open
    while (queuedToasts.length > 0) {
      const next = queuedToasts.shift();
      showToast(next.title, next.message, next.type);
    }
  });

  /* ========================================================================
     Search, Sort & Refresh
     ======================================================================== */
  dom.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderDashboard();
  });

  function clearSearch() {
    state.searchQuery = '';
    dom.searchInput.value = '';
    renderDashboard();
    dom.searchInput.focus();
  }

  dom.searchClearBtn.addEventListener('click', clearSearch);
  dom.emptyClearSearchBtn.addEventListener('click', clearSearch);

  dom.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderDashboard();
  });

  function simulateLoading(durationMs = 700, toastAfter = false) {
    state.isLoading = true;
    hideGlobalError();
    if (state.activeRoute.name !== 'dashboard') {
      navigateTo('#/dashboard');
    } else {
      renderDashboard();
    }

    setTimeout(() => {
      state.isLoading = false;
      renderDashboard();
      if (toastAfter) {
        showToast('Workspace synced', 'All sample notes are up to date.', 'info');
      }
    }, durationMs);
  }

  dom.refreshBtn.addEventListener('click', () => simulateLoading(650, true));

  /* ========================================================================
     Error Banner & Phase 1 UI Preview Controls
     ======================================================================== */
  dom.errorDismissBtn.addEventListener('click', hideGlobalError);
  dom.errorRetryBtn.addEventListener('click', () => simulateLoading(650, true));

  dom.previewLoadingBtn.addEventListener('click', () => {
    closeDrawer(false);
    simulateLoading(1500, false);
  });

  dom.previewErrorBtn.addEventListener('click', () => {
    closeDrawer(false);
    showGlobalError(
      'Unable to connect to notes service',
      'Previewing error banner state: check your connection or click Retry to reload notes.'
    );
  });

  dom.previewEmptyBtn.addEventListener('click', () => {
    closeDrawer(false);
    state.notes = [];
    state.searchQuery = '';
    dom.searchInput.value = '';
    hideGlobalError();
    navigateTo('#/dashboard');
  });

  dom.previewResetBtn.addEventListener('click', () => {
    closeDrawer(false);
    state.notes = SAMPLE_NOTES.map((n) => ({ ...n }));
    state.searchQuery = '';
    dom.searchInput.value = '';
    state.sortBy = 'newest';
    dom.sortSelect.value = 'newest';
    state.isLoading = false;
    hideGlobalError();
    navigateTo('#/dashboard');
    showToast('Sample notes restored', 'Loaded 6 sample notes for UI preview.', 'info');
  });

  /* ========================================================================
     Initialization
     ======================================================================== */
  FormValidation.init();
  syncSidebarRole();
  window.addEventListener('hashchange', handleRouteChange);

  if (!window.location.hash) {
    window.location.replace('#/dashboard');
  }
  handleRouteChange();
})();

