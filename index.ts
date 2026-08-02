/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from '@google/genai';
import { marked } from 'marked';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

interface HistoryItem {
  id: string;
  text: string;
  timestamp: string;
}

interface SharedLinkItem {
  id: string;
  url: string;
  codeSnippet: string;
  timestamp: string;
  expiresAt: number | null;
  expirationOption: string;
}

function formatTimeRemaining(expiresAt: number | null): { text: string; isExpired: boolean; badgeClass: string } {
  if (expiresAt === null || expiresAt === undefined) {
    return { text: 'Never', isExpired: false, badgeClass: 'exp-never' };
  }
  const diffMs = expiresAt - Date.now();
  if (diffMs <= 0) {
    return { text: 'Expired', isExpired: true, badgeClass: 'exp-expired' };
  }
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) {
    return { text: `Exp: ${mins}m`, isExpired: false, badgeClass: 'exp-active' };
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) {
    return { text: `Exp: ${hours}h ${remMins}m`, isExpired: false, badgeClass: 'exp-active' };
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return { text: `Exp: ${days}d ${remHours}h`, isExpired: false, badgeClass: 'exp-active' };
}

const HISTORY_STORAGE_KEY = 'gemini_sandbox_history';
const SHARED_LINKS_STORAGE_KEY = 'gemini_sandbox_shared_links';

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveHistory(history: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history to localStorage:', e);
  }
}

function loadSharedLinks(): SharedLinkItem[] {
  try {
    const raw = localStorage.getItem(SHARED_LINKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveSharedLinks(links: SharedLinkItem[]) {
  try {
    localStorage.setItem(SHARED_LINKS_STORAGE_KEY, JSON.stringify(links));
  } catch (e) {
    console.error('Failed to save shared links to localStorage:', e);
  }
}

function initApp() {
  const codeInput = document.getElementById('code-input') as HTMLTextAreaElement | null;
  const runBtn = document.getElementById('run-btn') as HTMLButtonElement | null;
  const btnText = document.getElementById('btn-text') as HTMLSpanElement | null;
  const clearBtn = document.getElementById('clear-btn') as HTMLButtonElement | null;
  const downloadScriptBtn = document.getElementById('download-script-btn') as HTMLButtonElement | null;
  const copyCodeBtn = document.getElementById('copy-code-btn') as HTMLButtonElement | null;
  const shareSnippetBtn = document.getElementById('share-snippet-btn') as HTMLButtonElement | null;
  const shareExpirationSelect = document.getElementById('share-expiration-select') as HTMLSelectElement | null;
  const dashboardShareBtn = document.getElementById('dashboard-share-btn') as HTMLButtonElement | null;
  const clearOutputBtn = document.getElementById('clear-output-btn') as HTMLButtonElement | null;
  const downloadLogsBtn = document.getElementById('download-logs-btn') as HTMLButtonElement | null;
  const terminalThemeSelect = document.getElementById('terminal-theme-select') as HTMLSelectElement | null;
  const outputContainer = document.getElementById('output-container') as HTMLDivElement | null;
  const placeholderState = document.getElementById('placeholder-state') as HTMLDivElement | null;
  const presetBtns = document.querySelectorAll('.preset-btn');

  const historyToggleBtn = document.getElementById('history-toggle-btn') as HTMLButtonElement | null;
  const historyDropdown = document.getElementById('history-dropdown') as HTMLDivElement | null;
  const historyBadge = document.getElementById('history-badge') as HTMLSpanElement | null;
  const historyTabBadge = document.getElementById('history-tab-badge') as HTMLSpanElement | null;
  const tabExecBtn = document.getElementById('tab-exec-btn') as HTMLButtonElement | null;
  const tabSharesBtn = document.getElementById('tab-shares-btn') as HTMLButtonElement | null;
  const sharesCountBadge = document.getElementById('shares-count-badge') as HTMLSpanElement | null;
  const historyTabTitle = document.getElementById('history-tab-title') as HTMLSpanElement | null;
  const historyList = document.getElementById('history-list') as HTMLDivElement | null;
  const sharedLinksContainer = document.getElementById('shared-links-container') as HTMLDivElement | null;
  const sharedLinksList = document.getElementById('shared-links-list') as HTMLDivElement | null;
  const manualShareInput = document.getElementById('manual-share-input') as HTMLInputElement | null;
  const validateImportBtn = document.getElementById('validate-import-btn') as HTMLButtonElement | null;
  const clearHistoryBtn = document.getElementById('clear-history-btn') as HTMLButtonElement | null;

  const diffBtn = document.getElementById('diff-btn') as HTMLButtonElement | null;
  const diffModal = document.getElementById('diff-modal') as HTMLDivElement | null;
  const closeDiffBtn = document.getElementById('close-diff-btn') as HTMLButtonElement | null;
  const diffContainer = document.getElementById('diff-container') as HTMLDivElement | null;

  const suggestBtn = document.getElementById('suggest-btn') as HTMLButtonElement | null;
  const profileBtn = document.getElementById('profile-btn') as HTMLButtonElement | null;
  const formatBtn = document.getElementById('format-btn') as HTMLButtonElement | null;
  const debugBtn = document.getElementById('debug-btn') as HTMLButtonElement | null;
  const generateTestsBtn = document.getElementById('generate-tests-btn') as HTMLButtonElement | null;

  // Debugger modal elements
  const debugModal = document.getElementById('debug-modal') as HTMLDivElement | null;
  const closeDebugBtn = document.getElementById('close-debug-btn') as HTMLButtonElement | null;

  // Shortcuts modal elements
  const shortcutsToggleBtn = document.getElementById('shortcuts-toggle-btn') as HTMLButtonElement | null;
  const shortcutsModal = document.getElementById('shortcuts-modal') as HTMLDivElement | null;
  const closeShortcutsBtn = document.getElementById('close-shortcuts-btn') as HTMLButtonElement | null;

  // Card collapse elements
  const inputCard = document.getElementById('input-card') as HTMLDivElement | null;
  const outputCard = document.getElementById('output-card') as HTMLDivElement | null;
  const collapseInputBtn = document.getElementById('collapse-input-btn') as HTMLButtonElement | null;
  const collapseOutputBtn = document.getElementById('collapse-output-btn') as HTMLButtonElement | null;

  // Mobile FAB elements
  const fabMainBtn = document.getElementById('fab-main-btn') as HTMLButtonElement | null;
  const fabMenu = document.getElementById('fab-menu') as HTMLDivElement | null;
  const fabIconMain = document.getElementById('fab-icon-main') as SVGElement | null;
  const fabIconClose = document.getElementById('fab-icon-close') as SVGElement | null;
  const fabRunBtn = document.getElementById('fab-run-btn') as HTMLButtonElement | null;
  const fabFormatBtn = document.getElementById('fab-format-btn') as HTMLButtonElement | null;
  const fabDebugBtn = document.getElementById('fab-debug-btn') as HTMLButtonElement | null;
  const fabSuggestBtn = document.getElementById('fab-suggest-btn') as HTMLButtonElement | null;
  const fabProfileBtn = document.getElementById('fab-profile-btn') as HTMLButtonElement | null;
  const fabTestsBtn = document.getElementById('fab-tests-btn') as HTMLButtonElement | null;

  const debugLoading = document.getElementById('debug-loading') as HTMLDivElement | null;
  const debugContainer = document.getElementById('debug-container') as HTMLDivElement | null;
  const debugCodeViewer = document.getElementById('debug-code-viewer') as HTMLDivElement | null;
  const debugActiveScope = document.getElementById('debug-active-scope') as HTMLSpanElement | null;

  const debugFirstBtn = document.getElementById('debug-first-btn') as HTMLButtonElement | null;
  const debugPrevBtn = document.getElementById('debug-prev-btn') as HTMLButtonElement | null;
  const debugPlayBtn = document.getElementById('debug-play-btn') as HTMLButtonElement | null;
  const debugNextBtn = document.getElementById('debug-next-btn') as HTMLButtonElement | null;
  const debugLastBtn = document.getElementById('debug-last-btn') as HTMLButtonElement | null;
  const debugPlayIcon = document.getElementById('debug-play-icon') as SVGElement | null;
  const debugPlayLabel = document.getElementById('debug-play-label') as HTMLSpanElement | null;

  const debugStepText = document.getElementById('debug-step-text') as HTMLSpanElement | null;
  const debugProgressFill = document.getElementById('debug-progress-fill') as HTMLDivElement | null;

  const debugLineNumBadge = document.getElementById('debug-line-num-badge') as HTMLSpanElement | null;
  const debugActionSummary = document.getElementById('debug-action-summary') as HTMLSpanElement | null;
  const debugActiveCodeText = document.getElementById('debug-active-code-text') as HTMLElement | null;

  const debugVarsCount = document.getElementById('debug-vars-count') as HTMLSpanElement | null;
  const debugVarsContainer = document.getElementById('debug-vars-container') as HTMLDivElement | null;
  const debugStdoutBox = document.getElementById('debug-stdout-box') as HTMLPreElement | null;

  // Theme switcher state and setup
  const themeToggleBtn = document.getElementById('theme-toggle-btn') as HTMLButtonElement | null;
  const themeIconMoon = document.getElementById('theme-icon-moon') as SVGElement | null;
  const themeIconSun = document.getElementById('theme-icon-sun') as SVGElement | null;
  const themeBtnText = document.getElementById('theme-btn-text') as HTMLSpanElement | null;

  const THEME_STORAGE_KEY = 'gemini_sandbox_theme';
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as 'light' | 'dark' | null;
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let currentTheme: 'light' | 'dark' = savedTheme || (systemPrefersDark ? 'dark' : 'light');

  function applyTheme(theme: 'light' | 'dark') {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    if (themeIconMoon && themeIconSun && themeBtnText) {
      if (theme === 'dark') {
        themeIconMoon.classList.add('hidden');
        themeIconSun.classList.remove('hidden');
        themeBtnText.textContent = 'Light';
      } else {
        themeIconSun.classList.add('hidden');
        themeIconMoon.classList.remove('hidden');
        themeBtnText.textContent = 'Dark';
      }
    }
  }

  // Initialize theme
  applyTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
    });
  }

  let historyItems: HistoryItem[] = loadHistory();
  let lastExecutedSnippet: string | null = historyItems.length > 0 ? historyItems[0].text : null;

  function renderDiffView() {
    if (!diffContainer || !codeInput) return;

    const currentText = codeInput.value;
    if (!lastExecutedSnippet && lastExecutedSnippet !== '') {
      diffContainer.innerHTML = '<div class="diff-empty-msg">No previous execution found. Run a script or prompt first to compare differences!</div>';
      return;
    }

    const { left, right } = computeLineDiff(lastExecutedSnippet, currentText);

    let leftRows = '';
    left.forEach((item) => {
      const cls = item.type === 'removed' ? 'diff-row removed' : item.type === 'same' ? 'diff-row' : 'diff-row empty';
      leftRows += `
        <div class="${cls}">
          <span class="diff-num">${item.lineNum !== undefined ? item.lineNum : ''}</span>
          <span class="diff-text">${escapeHtml(item.text)}</span>
        </div>
      `;
    });

    let rightRows = '';
    right.forEach((item) => {
      const cls = item.type === 'added' ? 'diff-row added' : item.type === 'same' ? 'diff-row' : 'diff-row empty';
      rightRows += `
        <div class="${cls}">
          <span class="diff-num">${item.lineNum !== undefined ? item.lineNum : ''}</span>
          <span class="diff-text">${escapeHtml(item.text)}</span>
        </div>
      `;
    });

    diffContainer.innerHTML = `
      <div class="diff-grid">
        <div class="diff-column">
          <div class="diff-col-header">
            <span>Last Executed Snippet</span>
            <span>(${left.filter(l => l.type === 'removed').length} line(s) removed)</span>
          </div>
          <div class="diff-table">${leftRows}</div>
        </div>
        <div class="diff-column">
          <div class="diff-col-header">
            <span>Current Text Area Input</span>
            <span>(${right.filter(r => r.type === 'added').length} line(s) added)</span>
          </div>
          <div class="diff-table">${rightRows}</div>
        </div>
      </div>
    `;
  }

  if (diffBtn && diffModal) {
    diffBtn.addEventListener('click', () => {
      const isHidden = diffModal.classList.contains('hidden');
      if (isHidden) {
        renderDiffView();
        diffModal.classList.remove('hidden');
      } else {
        diffModal.classList.add('hidden');
      }
    });
  }

  if (closeDiffBtn && diffModal) {
    closeDiffBtn.addEventListener('click', () => {
      diffModal.classList.add('hidden');
    });
  }

  let activeHistoryTab: 'exec' | 'shares' = 'exec';
  let sharedLinks: SharedLinkItem[] = loadSharedLinks();

  function renderHistory() {
    if (historyBadge) {
      historyBadge.textContent = String(historyItems.length);
    }
    if (historyTabBadge) {
      historyTabBadge.textContent = String(historyItems.length);
    }
    const heroExecsEl = document.getElementById('hero-total-execs');
    if (heroExecsEl) {
      heroExecsEl.textContent = String(historyItems.length);
    }

    if (!historyList) return;

    if (historyItems.length === 0) {
      historyList.innerHTML = '<div class="empty-history-state">No execution history yet</div>';
      return;
    }

    historyList.innerHTML = '';
    historyItems.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';
      btn.title = 'Click to restore snippet into prompt textarea';

      btn.innerHTML = `
        <div class="history-item-meta">
          <span class="history-item-num">#${index + 1}</span>
          <span class="history-item-time">${escapeHtml(item.timestamp)}</span>
        </div>
        <div class="history-item-snippet">${escapeHtml(item.text)}</div>
      `;

      btn.addEventListener('click', () => {
        if (codeInput) {
          codeInput.value = item.text;
          codeInput.focus();
          updateCodeMetrics();
        }
        if (historyDropdown) {
          historyDropdown.classList.add('hidden');
          if (historyToggleBtn) historyToggleBtn.setAttribute('aria-expanded', 'false');
        }
      });

      historyList.appendChild(btn);
    });
  }

  function renderSharedLinks() {
    if (sharesCountBadge) {
      sharesCountBadge.textContent = String(sharedLinks.length);
    }

    if (!sharedLinksList) return;

    if (sharedLinks.length === 0) {
      sharedLinksList.innerHTML = '<div class="empty-history-state">No shared snippet links yet</div>';
      return;
    }

    sharedLinksList.innerHTML = '';
    sharedLinks.forEach((item, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'shared-link-item';

      const firstLine = item.codeSnippet.split('\n')[0].trim() || 'Python Code Snippet';
      const { text: expText, isExpired, badgeClass } = formatTimeRemaining(item.expiresAt);

      itemEl.innerHTML = `
        <div class="shared-item-content ${isExpired ? 'expired-content' : ''}" title="${isExpired ? 'This share link has expired' : 'Click to restore snippet into editor & set share URL'}">
          <div class="history-item-meta">
            <span class="history-item-num">Link #${index + 1}</span>
            <span class="exp-badge ${badgeClass}">${escapeHtml(expText)}</span>
            <span class="history-item-time">${escapeHtml(item.timestamp)}</span>
          </div>
          <div class="history-item-snippet">${escapeHtml(firstLine)}</div>
          <div class="shared-url-text">${escapeHtml(item.url)}</div>
        </div>
        <div class="shared-item-actions">
          <button class="shared-action-btn copy-link-btn" type="button" title="${isExpired ? 'Link Expired' : 'Copy Share Link to Clipboard'}" ${isExpired ? 'disabled' : ''}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
          <button class="shared-action-btn delete-link-btn" type="button" title="Delete Share Link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      `;

      const contentArea = itemEl.querySelector('.shared-item-content');
      if (contentArea) {
        contentArea.addEventListener('click', () => {
          if (isExpired) {
            showToast('⚠️ This shared link has expired.');
            return;
          }
          if (codeInput) {
            codeInput.value = item.codeSnippet;
            codeInput.focus();
            updateCodeMetrics();
          }
          window.history.replaceState(null, '', item.url);
          showToast('Loaded shared snippet into editor');
          if (historyDropdown) {
            historyDropdown.classList.add('hidden');
            if (historyToggleBtn) historyToggleBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }

      const animateCopySuccess = (btn: HTMLButtonElement) => {
        const copySvg = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>`;
        const checkSvg = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="copy-check-animated">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>`;

        btn.innerHTML = checkSvg;
        btn.classList.add('copy-success');
        setTimeout(() => {
          btn.innerHTML = copySvg;
          btn.classList.remove('copy-success');
        }, 2000);
      };

      const copyBtn = itemEl.querySelector('.copy-link-btn') as HTMLButtonElement | null;
      if (copyBtn && !isExpired) {
        copyBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const onSuccess = () => {
            showToast('Share link copied to clipboard!');
            animateCopySuccess(copyBtn);
          };

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(item.url).then(onSuccess).catch(() => {
              fallbackCopy(item.url, 'Share link copied to clipboard!');
              animateCopySuccess(copyBtn);
            });
          } else {
            fallbackCopy(item.url, 'Share link copied to clipboard!');
            animateCopySuccess(copyBtn);
          }
        });
      }

      const deleteBtn = itemEl.querySelector('.delete-link-btn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          sharedLinks = sharedLinks.filter((l) => l.id !== item.id);
          saveSharedLinks(sharedLinks);
          renderSharedLinks();
        });
      }

      sharedLinksList.appendChild(itemEl);
    });
  }

  function addSharedLink(url: string, codeSnippet: string, expiresAt: number | null, expirationOption: string) {
    // Filter existing duplicates
    sharedLinks = sharedLinks.filter((item) => item.url !== url && item.codeSnippet !== codeSnippet);

    const newItem: SharedLinkItem = {
      id: Date.now().toString(),
      url,
      codeSnippet,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expiresAt,
      expirationOption,
    };

    sharedLinks.unshift(newItem);
    if (sharedLinks.length > 15) {
      sharedLinks = sharedLinks.slice(0, 15);
    }

    saveSharedLinks(sharedLinks);
    renderSharedLinks();
  }

  function addToHistory(text: string) {
    // Filter existing duplicate if any
    historyItems = historyItems.filter((h) => h.text !== text);
    
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    historyItems.unshift(newItem);
    if (historyItems.length > 10) {
      historyItems = historyItems.slice(0, 10);
    }

    saveHistory(historyItems);
    renderHistory();
  }

  // Initial history & shared links render
  renderHistory();
  renderSharedLinks();

  // Tab switching logic for history dropdown
  const targetSharesView = sharedLinksContainer || sharedLinksList;
  if (tabExecBtn && tabSharesBtn && historyList && targetSharesView) {
    tabExecBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeHistoryTab = 'exec';
      tabExecBtn.classList.add('active');
      tabSharesBtn.classList.remove('active');
      historyList.classList.remove('hidden');
      targetSharesView.classList.add('hidden');
      if (historyTabTitle) historyTabTitle.textContent = 'Execution History (Last 10)';
    });

    tabSharesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeHistoryTab = 'shares';
      tabSharesBtn.classList.add('active');
      tabExecBtn.classList.remove('active');
      targetSharesView.classList.remove('hidden');
      historyList.classList.add('hidden');
      if (historyTabTitle) historyTabTitle.textContent = 'Shared Links (Last 15)';
    });
  }

  // History toggle listener
  if (historyToggleBtn && historyDropdown) {
    historyToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = historyDropdown.classList.contains('hidden');
      if (isHidden) {
        historyDropdown.classList.remove('hidden');
        historyToggleBtn.setAttribute('aria-expanded', 'true');
      } else {
        historyDropdown.classList.add('hidden');
        historyToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('click', (e) => {
      if (!historyDropdown.contains(e.target as Node) && !historyToggleBtn.contains(e.target as Node)) {
        historyDropdown.classList.add('hidden');
        historyToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      if (activeHistoryTab === 'exec') {
        historyItems = [];
        saveHistory(historyItems);
        renderHistory();
      } else {
        sharedLinks = [];
        saveSharedLinks(sharedLinks);
        renderSharedLinks();
      }
    });
  }

  // Manual share link import handler
  function handleManualShareImport() {
    if (!manualShareInput || !codeInput) return;
    const rawVal = manualShareInput.value.trim();
    if (!rawVal) {
      showToast('⚠️ Please paste a shared link or snippet URL.');
      return;
    }

    let searchParams: URLSearchParams | null = null;
    let hashParams: URLSearchParams | null = null;

    try {
      if (rawVal.startsWith('http://') || rawVal.startsWith('https://')) {
        const parsedUrl = new URL(rawVal);
        searchParams = parsedUrl.searchParams;
        if (parsedUrl.hash) {
          hashParams = new URLSearchParams(parsedUrl.hash.substring(1));
        }
      } else if (rawVal.startsWith('?')) {
        searchParams = new URLSearchParams(rawVal);
      } else if (rawVal.startsWith('#')) {
        hashParams = new URLSearchParams(rawVal.substring(1));
      } else {
        searchParams = new URLSearchParams(rawVal.includes('?') ? rawVal.substring(rawVal.indexOf('?')) : rawVal);
      }
    } catch (e) {
      searchParams = new URLSearchParams(rawVal);
    }

    const codeParam = (searchParams && (searchParams.get('code') || searchParams.get('snippet'))) ||
                      (hashParams && (hashParams.get('code') || hashParams.get('snippet')));
    const expParam = (searchParams && searchParams.get('exp')) || (hashParams && hashParams.get('exp'));

    if (!codeParam) {
      showToast('⚠️ Invalid share link format. Missing code parameter.');
      return;
    }

    let expiresAt: number | null = null;
    if (expParam) {
      const expMs = Number(expParam);
      if (!isNaN(expMs)) {
        expiresAt = expMs;
        if (Date.now() > expMs) {
          showToast('⚠️ This shared snippet link has expired.');
          return;
        }
      }
    }

    const decoded = decodeBase64Url(codeParam);
    if (!decoded) {
      showToast('⚠️ Could not decode snippet from link.');
      return;
    }

    // Set editor code
    codeInput.value = decoded;
    codeInput.focus();
    localStorage.setItem(STORAGE_KEY_CODE_DRAFT, decoded);

    // Reconstruct valid share URL
    const encoded = encodeBase64Url(decoded);
    let shareUrl = `${window.location.origin}${window.location.pathname}?code=${encoded}`;
    if (expiresAt !== null) {
      shareUrl += `&exp=${expiresAt}`;
    }
    window.history.replaceState(null, '', shareUrl);

    // Infer expiration option label
    let expOpt = 'never';
    if (expiresAt !== null) {
      const diffMs = expiresAt - Date.now();
      const hours = diffMs / (3600 * 1000);
      if (hours <= 2) expOpt = '1h';
      else if (hours <= 30) expOpt = '24h';
      else expOpt = '7d';
    }

    addSharedLink(shareUrl, decoded, expiresAt, expOpt);
    showToast('Shared snippet validated & loaded into editor!');
    manualShareInput.value = '';
  }

  if (validateImportBtn && manualShareInput) {
    validateImportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleManualShareImport();
    });

    manualShareInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleManualShareImport();
      }
    });
  }

  if (!codeInput || !runBtn || !outputContainer) {
    console.error('Required DOM elements missing');
    return;
  }

  const STORAGE_KEY_CODE_DRAFT = 'python_runner_code_draft';
  let autoSaveTimer: number | undefined;

  function updateAutoSaveStatus(state: 'saved' | 'typing') {
    const statusEl = document.getElementById('autosave-status');
    const textEl = document.getElementById('autosave-text');
    if (!statusEl || !textEl) return;

    if (state === 'typing') {
      statusEl.className = 'autosave-status status-typing';
      textEl.textContent = 'Saving in 2s...';
    } else {
      statusEl.className = 'autosave-status status-saved';
      textEl.textContent = 'Auto-saved';
    }
  }

  function scheduleAutoSave(immediate = false) {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = undefined;
    }

    if (immediate) {
      if (codeInput) {
        localStorage.setItem(STORAGE_KEY_CODE_DRAFT, codeInput.value);
      }
      updateAutoSaveStatus('saved');
      return;
    }

    updateAutoSaveStatus('typing');

    autoSaveTimer = window.setTimeout(() => {
      if (codeInput) {
        localStorage.setItem(STORAGE_KEY_CODE_DRAFT, codeInput.value);
      }
      updateAutoSaveStatus('saved');
    }, 2000);
  }

  // Base64 URL Encoding & Decoding helpers
  function encodeBase64Url(str: string): string {
    try {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return encodeURIComponent(str);
    }
  }

  function decodeBase64Url(b64url: string): string {
    try {
      let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) {
        b64 += '=';
      }
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch (e) {
      try {
        return decodeURIComponent(b64url);
      } catch (err) {
        return '';
      }
    }
  }

  function showToast(message: string) {
    const toastEl = document.getElementById('toast-notification');
    const msgEl = document.getElementById('toast-message');
    if (!toastEl || !msgEl) return;

    msgEl.textContent = message;
    toastEl.classList.remove('hidden');
    toastEl.classList.add('toast-show');

    setTimeout(() => {
      toastEl.classList.remove('toast-show');
      toastEl.classList.add('hidden');
    }, 3200);
  }

  // Initial code load: check URL parameters (?code= or #code=) first, fallback to localStorage draft
  const urlParams = new URLSearchParams(window.location.search);
  let urlCodeParam = urlParams.get('code') || urlParams.get('snippet');
  let urlExpParam = urlParams.get('exp');
  if (!urlCodeParam && window.location.hash) {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    urlCodeParam = hashParams.get('code') || hashParams.get('snippet');
    urlExpParam = hashParams.get('exp');
  }

  let isExpiredUrl = false;
  if (urlExpParam) {
    const expMs = Number(urlExpParam);
    if (!isNaN(expMs) && Date.now() > expMs) {
      isExpiredUrl = true;
    }
  }

  if (isExpiredUrl) {
    setTimeout(() => {
      showToast('⚠️ This shared snippet link has expired.');
    }, 400);
    const savedDraft = localStorage.getItem(STORAGE_KEY_CODE_DRAFT);
    if (savedDraft !== null && codeInput) {
      codeInput.value = savedDraft;
    }
  } else if (urlCodeParam && codeInput) {
    const decodedCode = decodeBase64Url(urlCodeParam);
    if (decodedCode) {
      codeInput.value = decodedCode;
      setTimeout(() => {
        showToast('Loaded shared Python code snippet from link');
      }, 300);
    } else {
      const savedDraft = localStorage.getItem(STORAGE_KEY_CODE_DRAFT);
      if (savedDraft !== null && codeInput) {
        codeInput.value = savedDraft;
      }
    }
  } else {
    const savedDraft = localStorage.getItem(STORAGE_KEY_CODE_DRAFT);
    if (savedDraft !== null && codeInput) {
      codeInput.value = savedDraft;
    }
  }

  function calculateCodeMetrics(code: string) {
    const chars = code.length;
    if (!code.trim()) {
      return { loc: 0, sloc: 0, funcs: 0, classes: 0, chars: 0, complexityLabel: '1 (Low)', complexityClass: 'complexity-low' };
    }

    const lines = code.split('\n');
    const loc = lines.length;

    let sloc = 0;
    let decisionPoints = 0;
    let funcs = 0;
    let classes = 0;

    const decisionRegex = /\b(if|elif|for|while|except|with|assert|and|or)\b/g;
    const funcRegex = /\bdef\s+[a-zA-Z_]\w*/g;
    const classRegex = /\bclass\s+[a-zA-Z_]\w*/g;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        sloc++;
      }

      const matches = line.match(decisionRegex);
      if (matches) decisionPoints += matches.length;

      const funcMatches = line.match(funcRegex);
      if (funcMatches) funcs += funcMatches.length;

      const classMatches = line.match(classRegex);
      if (classMatches) classes += classMatches.length;
    });

    const complexity = 1 + decisionPoints;
    let complexityLabel = `${complexity} (Low)`;
    let complexityClass = 'complexity-low';

    if (complexity >= 11) {
      complexityLabel = `${complexity} (High)`;
      complexityClass = 'complexity-high';
    } else if (complexity >= 6) {
      complexityLabel = `${complexity} (Moderate)`;
      complexityClass = 'complexity-moderate';
    }

    return { loc, sloc, funcs, classes, chars, complexityLabel, complexityClass };
  }

  function updateCodeMetrics() {
    if (!codeInput) return;
    const metrics = calculateCodeMetrics(codeInput.value);

    const locEl = document.getElementById('metric-loc');
    const slocEl = document.getElementById('metric-sloc');
    const funcsEl = document.getElementById('metric-funcs');
    const classesEl = document.getElementById('metric-classes');
    const charsEl = document.getElementById('metric-chars');
    const complexityEl = document.getElementById('metric-complexity');

    if (locEl) locEl.textContent = String(metrics.loc);
    if (slocEl) slocEl.textContent = String(metrics.sloc);
    if (funcsEl) funcsEl.textContent = String(metrics.funcs);
    if (classesEl) classesEl.textContent = String(metrics.classes);
    if (charsEl) charsEl.textContent = String(metrics.chars);

    if (complexityEl) {
      complexityEl.textContent = metrics.complexityLabel;
      complexityEl.className = `metric-badge ${metrics.complexityClass}`;
    }

    const heroComplexityEl = document.getElementById('hero-complexity-score');
    if (heroComplexityEl) {
      heroComplexityEl.textContent = metrics.complexityLabel;
    }

    const heroHealthEl = document.getElementById('hero-code-health');
    if (heroHealthEl) {
      heroHealthEl.textContent = metrics.sloc > 0 ? `${metrics.sloc} SLOC` : '100% Valid';
    }
  }

  // Global search input preset filtering
  const globalSearchInput = document.getElementById('global-search-input') as HTMLInputElement | null;
  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', () => {
      const query = globalSearchInput.value.toLowerCase().trim();
      presetBtns.forEach((btn) => {
        const text = btn.textContent?.toLowerCase() || '';
        const prompt = (btn as HTMLButtonElement).dataset.prompt?.toLowerCase() || '';
        if (text.includes(query) || prompt.includes(query)) {
          (btn as HTMLElement).style.display = 'inline-flex';
        } else {
          (btn as HTMLElement).style.display = 'none';
        }
      });
    });
  }

  // Sidebar navigation triggers
  const navDebugTrigger = document.getElementById('nav-debug-trigger');
  if (navDebugTrigger) {
    navDebugTrigger.addEventListener('click', () => {
      startDebugging();
    });
  }

  const navDiffTrigger = document.getElementById('nav-diff-trigger');
  if (navDiffTrigger && diffModal) {
    navDiffTrigger.addEventListener('click', () => {
      renderDiffView();
      diffModal.classList.remove('hidden');
    });
  }

  const navShortcutsTrigger = document.getElementById('nav-shortcuts-trigger');
  if (navShortcutsTrigger) {
    navShortcutsTrigger.addEventListener('click', () => {
      toggleShortcutsModal(true);
    });
  }

  // Real-time metrics calculation & auto-save on typing
  codeInput.addEventListener('input', () => {
    updateCodeMetrics();
    scheduleAutoSave();
  });

  // Preset button listeners
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = (btn as HTMLButtonElement).dataset.prompt;
      if (prompt && codeInput) {
        codeInput.value = prompt;
        codeInput.focus();
        updateCodeMetrics();
        scheduleAutoSave(true);
      }
    });
  });

  // Format Code button click
  if (formatBtn) {
    formatBtn.addEventListener('click', () => {
      formatPythonCode();
    });
  }

  // Debug Code button click
  if (debugBtn) {
    debugBtn.addEventListener('click', () => {
      startDebugging();
    });
  }

  // Shortcuts modal toggle handlers
  function toggleShortcutsModal(show?: boolean) {
    if (!shortcutsModal) return;
    if (show === undefined) {
      shortcutsModal.classList.toggle('hidden');
    } else if (show) {
      shortcutsModal.classList.remove('hidden');
    } else {
      shortcutsModal.classList.add('hidden');
    }
  }

  if (shortcutsToggleBtn) {
    shortcutsToggleBtn.addEventListener('click', () => {
      toggleShortcutsModal();
    });
  }

  if (closeShortcutsBtn) {
    closeShortcutsBtn.addEventListener('click', () => {
      toggleShortcutsModal(false);
    });
  }

  // Global Keyboard Shortcuts Listener
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const modKey = isMac ? e.metaKey : e.ctrlKey;

    // Esc closes open shortcuts modal
    if (e.key === 'Escape') {
      if (shortcutsModal && !shortcutsModal.classList.contains('hidden')) {
        toggleShortcutsModal(false);
        return;
      }
    }

    // Ctrl+/ or Cmd+/ toggles Keyboard Shortcuts modal
    if (modKey && e.key === '/') {
      e.preventDefault();
      toggleShortcutsModal();
      return;
    }

    // Ctrl+Enter or Cmd+Enter executes Python script
    if (modKey && e.key === 'Enter') {
      e.preventDefault();
      if (runBtn) {
        runBtn.click();
      }
      return;
    }

    // Ctrl+S or Cmd+S formats code style
    if (modKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      formatPythonCode();
      return;
    }

    // Ctrl+D or Cmd+D opens step debugger
    if (modKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      startDebugging();
      return;
    }

    // Ctrl+I or Cmd+I suggests code improvements
    if (modKey && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      if (suggestBtn) {
        suggestBtn.click();
      }
      return;
    }

    // Ctrl+Shift+P or Cmd+Shift+P profiles performance
    if (modKey && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (profileBtn) {
        profileBtn.click();
      }
      return;
    }
  });

  // Clear input
  if (clearBtn && codeInput) {
    clearBtn.addEventListener('click', () => {
      codeInput.value = '';
      codeInput.focus();
      updateCodeMetrics();
      scheduleAutoSave(true);
    });
  }

  // Share Snippet Handler
  function handleShareSnippet() {
    if (!codeInput) return;
    const code = codeInput.value;
    if (!code.trim()) {
      alert('Code area is empty. Please enter or generate Python code before sharing.');
      return;
    }

    const expOption = shareExpirationSelect ? shareExpirationSelect.value : '24h';
    const now = Date.now();
    let expiresAt: number | null = null;
    if (expOption === '1h') {
      expiresAt = now + 3600 * 1000;
    } else if (expOption === '24h') {
      expiresAt = now + 24 * 3600 * 1000;
    } else if (expOption === '7d') {
      expiresAt = now + 7 * 24 * 3600 * 1000;
    } else {
      expiresAt = null;
    }

    const encoded = encodeBase64Url(code);
    let shareUrl = `${window.location.origin}${window.location.pathname}?code=${encoded}`;
    if (expiresAt !== null) {
      shareUrl += `&exp=${expiresAt}`;
    }

    // Update URL state without page refresh
    window.history.replaceState(null, '', shareUrl);

    // Save to Shared Links history tab
    addSharedLink(shareUrl, code, expiresAt, expOption);

    // Trigger feedback and copy to clipboard
    triggerShareFeedback();

    const expMsg = expOption === 'never' ? 'Never expires' : `Expires in ${expOption}`;
    const successMsg = `Shareable link copied! (${expMsg})`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast(successMsg);
      }).catch(() => {
        fallbackCopy(shareUrl, successMsg);
      });
    } else {
      fallbackCopy(shareUrl, successMsg);
    }
  }

  function fallbackCopy(text: string, successMsg: string = 'Shareable code link copied to clipboard!') {
    const tempTextArea = document.createElement('textarea');
    tempTextArea.value = text;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      alert(`Copied text:\n${text}`);
    }
    document.body.removeChild(tempTextArea);
  }

  function triggerShareFeedback() {
    [shareSnippetBtn, dashboardShareBtn].forEach((btn) => {
      if (btn) {
        const span = btn.querySelector('span');
        if (span) {
          const originalText = span.textContent || 'Share Snippet';
          span.textContent = 'Link Copied! ✓';
          btn.classList.add('btn-success-state');
          setTimeout(() => {
            span.textContent = originalText;
            btn.classList.remove('btn-success-state');
          }, 2500);
        }
      }
    });
  }

  if (shareSnippetBtn) {
    shareSnippetBtn.addEventListener('click', handleShareSnippet);
  }

  if (dashboardShareBtn) {
    dashboardShareBtn.addEventListener('click', handleShareSnippet);
  }

  // Copy Raw Code to Clipboard Handler
  if (copyCodeBtn && codeInput) {
    copyCodeBtn.addEventListener('click', () => {
      const code = codeInput.value;
      if (!code.trim()) {
        alert('Code area is empty. Nothing to copy.');
        return;
      }

      const doCopySuccess = () => {
        showToast('Python code copied to clipboard!');
        const span = copyCodeBtn.querySelector('span');
        if (span) {
          const originalText = span.textContent || 'Copy Code';
          span.textContent = 'Copied! ✓';
          copyCodeBtn.classList.add('btn-success-state');
          setTimeout(() => {
            span.textContent = originalText;
            copyCodeBtn.classList.remove('btn-success-state');
          }, 2500);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(doCopySuccess).catch(() => {
          fallbackCopy(code, 'Python code copied to clipboard!');
        });
      } else {
        fallbackCopy(code, 'Python code copied to clipboard!');
      }
    });
  }

  // Export / Download Python script
  if (downloadScriptBtn && codeInput) {
    downloadScriptBtn.addEventListener('click', () => {
      const code = codeInput.value;
      if (!code.trim()) {
        alert('Code area is empty. Enter or generate Python code before exporting.');
        return;
      }
      const blob = new Blob([code], { type: 'text/x-python;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'script.py';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // Collapsible cards toggle listeners
  if (collapseInputBtn && inputCard) {
    collapseInputBtn.addEventListener('click', () => {
      inputCard.classList.toggle('collapsed');
    });
  }

  if (collapseOutputBtn && outputCard) {
    collapseOutputBtn.addEventListener('click', () => {
      outputCard.classList.toggle('collapsed');
    });
  }

  // Mobile FAB speed dial menu toggle & actions
  function toggleFabMenu(open?: boolean) {
    if (!fabMenu || !fabIconMain || !fabIconClose) return;
    const shouldOpen = open === undefined ? fabMenu.classList.contains('hidden') : open;
    if (shouldOpen) {
      fabMenu.classList.remove('hidden');
      fabIconMain.classList.add('hidden');
      fabIconClose.classList.remove('hidden');
    } else {
      fabMenu.classList.add('hidden');
      fabIconMain.classList.remove('hidden');
      fabIconClose.classList.add('hidden');
    }
  }

  if (fabMainBtn) {
    fabMainBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFabMenu();
    });
  }

  // Close FAB menu when clicking outside
  document.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as Node;
    if (fabMenu && !fabMenu.classList.contains('hidden')) {
      if (fabMainBtn && !fabMainBtn.contains(target) && !fabMenu.contains(target)) {
        toggleFabMenu(false);
      }
    }
  });

  if (fabRunBtn) {
    fabRunBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      if (runBtn) runBtn.click();
    });
  }

  if (fabFormatBtn) {
    fabFormatBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      formatPythonCode();
    });
  }

  if (fabDebugBtn) {
    fabDebugBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      startDebugging();
    });
  }

  if (fabSuggestBtn) {
    fabSuggestBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      if (suggestBtn) suggestBtn.click();
    });
  }

  if (fabProfileBtn) {
    fabProfileBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      if (profileBtn) profileBtn.click();
    });
  }

  if (fabTestsBtn) {
    fabTestsBtn.addEventListener('click', () => {
      toggleFabMenu(false);
      if (generateTestsBtn) generateTestsBtn.click();
    });
  }

  // Initial calculation and status on page load
  updateCodeMetrics();
  updateAutoSaveStatus('saved');

  // Clear output logs
  if (clearOutputBtn) {
    clearOutputBtn.addEventListener('click', () => {
      outputContainer.innerHTML = `
        <div class="placeholder-state" id="placeholder-state">
          <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
          <p>No executions yet. Enter your code or prompt above and click <strong>"Run Code with Gemini"</strong>.</p>
        </div>
      `;
    });
  }

  // Terminal log theme switcher logic
  if (terminalThemeSelect && outputContainer) {
    const savedTerminalTheme = localStorage.getItem('terminal_theme') || 'default';
    terminalThemeSelect.value = savedTerminalTheme;
    outputContainer.setAttribute('data-terminal-theme', savedTerminalTheme);

    terminalThemeSelect.addEventListener('change', () => {
      const selectedTheme = terminalThemeSelect.value;
      outputContainer.setAttribute('data-terminal-theme', selectedTheme);
      localStorage.setItem('terminal_theme', selectedTheme);
    });
  }

  // Download all execution logs button
  if (downloadLogsBtn && outputContainer) {
    downloadLogsBtn.addEventListener('click', () => {
      const outputs = outputContainer.querySelectorAll('.result-output');
      if (outputs.length === 0) {
        alert('No console logs available to download.');
        return;
      }
      let combinedLogs = '';
      outputs.forEach((el, index) => {
        const text = el.textContent || '';
        combinedLogs += `=== LOG ENTRY #${outputs.length - index} ===\n${text.trim()}\n\n`;
      });
      const now = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      downloadLogFile(combinedLogs.trim(), `console-logs-${now}.txt`);
    });
  }

  // Keyboard shortcut Ctrl+Enter or Cmd+Enter to execute
  codeInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      executeUserPrompt();
    }
  });

  // Run button click
  runBtn.addEventListener('click', () => {
    executeUserPrompt();
  });

  // Suggest Improvements button click
  if (suggestBtn) {
    suggestBtn.addEventListener('click', () => {
      suggestCodeImprovements();
    });
  }

  // Performance Profile button click
  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      profileScriptPerformance();
    });
  }

  // Generate Unit Tests button click
  if (generateTestsBtn) {
    generateTestsBtn.addEventListener('click', () => {
      generateUnitTests();
    });
  }

  async function executeUserPrompt() {
    if (!codeInput || !runBtn || !outputContainer) return;

    const userText = codeInput.value.trim();
    if (!userText) {
      alert('Please enter a prompt or Python code to execute.');
      codeInput.focus();
      return;
    }

    addToHistory(userText);
    lastExecutedSnippet = userText;

    if (diffModal && !diffModal.classList.contains('hidden')) {
      renderDiffView();
    }

    // Hide placeholder if present
    const existingPlaceholder = document.getElementById('placeholder-state');
    if (existingPlaceholder) {
      existingPlaceholder.remove();
    }

    // Create execution run card
    const runEntry = document.createElement('div');
    runEntry.className = 'run-entry';

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    runEntry.innerHTML = `
      <div class="run-meta">
        <span class="prompt-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
          Query: "${escapeHtml(userText.slice(0, 60))}${userText.length > 60 ? '...' : ''}"
        </span>
        <span class="timestamp">${timestamp}</span>
      </div>
      <div class="loading-indicator">
        <div class="spinner"></div>
        <span>Sending request & running Python code in Gemini sandbox...</span>
      </div>
      <div class="execution-block" style="display: none;"></div>
    `;

    // Prepend new run at top of container
    outputContainer.insertBefore(runEntry, outputContainer.firstChild);

    // Update UI state
    runBtn.disabled = true;
    if (btnText) btnText.textContent = 'Running...';

    const loadingIndicator = runEntry.querySelector('.loading-indicator') as HTMLDivElement;
    const executionBlock = runEntry.querySelector('.execution-block') as HTMLDivElement;

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: userText,
        config: {
          tools: [{ codeExecution: {} }],
        },
      });

      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      const parts = response.candidates?.[0]?.content?.parts || [];
      let lastGeneratedCode = '';

      if (parts.length > 0) {
        for (const part of parts) {
          if (part.text) {
            const textDiv = document.createElement('div');
            textDiv.className = 'text-output';
            textDiv.innerHTML = await marked.parse(part.text);
            executionBlock.appendChild(textDiv);
          }

          if (part.executableCode) {
            const lang = part.executableCode.language?.toLowerCase() || 'python';
            const codeText = part.executableCode.code;
            lastGeneratedCode = codeText;

            const codeWrapper = document.createElement('div');
            codeWrapper.className = 'code-wrapper';
            
            const codeHeader = document.createElement('div');
            codeHeader.className = 'code-header';
            codeHeader.innerHTML = `
              <span>${lang.toUpperCase()} CODE</span>
              <div class="code-actions">
                <button class="code-action-btn debug-card-btn" type="button" title="Launch step-by-step virtual execution trace & variable inspector for this code">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="8" y="8" width="8" height="8" rx="2"></rect>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                  </svg>
                  <span>Debug Trace</span>
                </button>
                <button class="code-action-btn copy-btn" type="button" title="Copy code to clipboard">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
                <button class="code-action-btn download-btn" type="button" title="Download script as .py file">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  <span>Download .py</span>
                </button>
              </div>
            `;

            const debugCardBtn = codeHeader.querySelector('.debug-card-btn') as HTMLButtonElement | null;
            if (debugCardBtn) {
              debugCardBtn.addEventListener('click', () => startDebugging(codeText));
            }

            const copyBtn = codeHeader.querySelector('.copy-btn') as HTMLButtonElement | null;
            if (copyBtn) {
              copyBtn.addEventListener('click', () => copyToClipboard(codeText, copyBtn));
            }

            const downloadBtn = codeHeader.querySelector('.download-btn') as HTMLButtonElement | null;
            if (downloadBtn) {
              downloadBtn.addEventListener('click', () => downloadPyFile(codeText));
            }

            const pre = createCodeWithLineNumbers(codeText);

            codeWrapper.appendChild(codeHeader);
            codeWrapper.appendChild(pre);
            executionBlock.appendChild(codeWrapper);
          }

          if (part.codeExecutionResult) {
            const resultCard = document.createElement('div');
            resultCard.className = 'execution-result-card';
            
            const isOk = part.codeExecutionResult.outcome === 'OUTCOME_OK';
            const statusClass = isOk ? 'status-ok' : 'status-error';
            const statusLabel = isOk ? '✓ Code Executed Successfully' : `⚠ ${part.codeExecutionResult.outcome}`;

            const codeToDownload = lastGeneratedCode;
            const logContent = part.codeExecutionResult.output || 'No output produced.';

            resultCard.innerHTML = `
              <div class="result-card-header">
                <div class="result-status ${statusClass}">${statusLabel}</div>
                <div class="result-card-actions" style="display: flex; gap: 8px; align-items: center;">
                  <button class="download-log-btn" type="button" title="Download stdout console log as a .txt file">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    <span>Download Console Log</span>
                  </button>
                  ${codeToDownload ? `
                    <button class="download-py-btn" type="button" title="Download generated Python code">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="7 10 12 15 17 10"></polyline>
                        <line x1="12" y1="15" x2="12" y2="3"></line>
                      </svg>
                      <span>Download as .py</span>
                    </button>
                  ` : ''}
                </div>
              </div>
              <div class="result-output">${escapeHtml(logContent)}</div>
            `;

            const cardLogBtn = resultCard.querySelector('.download-log-btn') as HTMLButtonElement | null;
            if (cardLogBtn) {
              cardLogBtn.addEventListener('click', () => {
                const now = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
                downloadLogFile(logContent, `console-log-${now}.txt`);
              });
            }

            if (codeToDownload) {
              const cardDownloadBtn = resultCard.querySelector('.download-py-btn') as HTMLButtonElement | null;
              if (cardDownloadBtn) {
                cardDownloadBtn.addEventListener('click', () => downloadPyFile(codeToDownload));
              }
            }

            executionBlock.appendChild(resultCard);
          }
        }
      } else if (response.text) {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.innerHTML = await marked.parse(response.text);
        executionBlock.appendChild(textDiv);
      } else {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.textContent = 'No response or code execution returned.';
        executionBlock.appendChild(textDiv);
      }
    } catch (err: unknown) {
      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      const errDiv = document.createElement('div');
      errDiv.className = 'execution-result-card';
      const errorMessage = err instanceof Error ? err.message : String(err);
      errDiv.innerHTML = `
        <div class="result-status status-error">Execution Error</div>
        <div class="result-output">${escapeHtml(errorMessage)}</div>
      `;
      executionBlock.appendChild(errDiv);
    } finally {
      runBtn.disabled = false;
      if (btnText) btnText.textContent = 'Run Code with Gemini';
    }
  }

  async function suggestCodeImprovements() {
    if (!codeInput || !runBtn || !outputContainer) return;

    const codeText = codeInput.value.trim();
    if (!codeText) {
      alert('Please enter or paste Python code or a prompt in the text area first.');
      codeInput.focus();
      return;
    }

    // Hide placeholder state if present
    const existingPlaceholder = document.getElementById('placeholder-state');
    if (existingPlaceholder) {
      existingPlaceholder.remove();
    }

    // Create entry card
    const runEntry = document.createElement('div');
    runEntry.className = 'run-entry';

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    runEntry.innerHTML = `
      <div class="run-meta">
        <span class="prompt-badge" style="background-color: var(--accent-bg); color: var(--accent-color);">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          Code Analysis & Improvements Suggestions
        </span>
        <span class="timestamp">${timestamp}</span>
      </div>
      <div class="loading-indicator">
        <div class="spinner"></div>
        <span>Analyzing code for optimizations, potential bugs, and performance tips...</span>
      </div>
      <div class="execution-block" style="display: none;"></div>
    `;

    outputContainer.insertBefore(runEntry, outputContainer.firstChild);

    if (suggestBtn) suggestBtn.disabled = true;
    runBtn.disabled = true;

    const loadingIndicator = runEntry.querySelector('.loading-indicator') as HTMLDivElement;
    const executionBlock = runEntry.querySelector('.execution-block') as HTMLDivElement;

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const analysisPrompt = `You are an expert Python performance and code quality auditor. Analyze the following user input/code:

\`\`\`python
${codeText}
\`\`\`

Please provide a structured code review formatted in Markdown with:
1. **Potential Bugs & Edge Cases**: Point out any syntax errors, logical bugs, missing imports, unhandled exceptions, or off-by-one errors.
2. **Performance & Memory Optimization**: Explain speed bottlenecks, algorithm efficiency (Big O time/space complexity), and memory improvements.
3. **Optimized Python Code**: Provide the clean, refactored, and production-ready Python snippet in a \`\`\`python code block.
4. **Key Takeaways & Best Practices**: 2-3 concise summary tips for maintaining clean code.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: analysisPrompt,
      });

      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      if (response.text) {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.innerHTML = await marked.parse(response.text);

        // Enhance any python code blocks with line numbers & copy buttons
        const codeBlocks = textDiv.querySelectorAll('pre code');
        codeBlocks.forEach((codeEl) => {
          const rawCode = codeEl.textContent || '';
          const parentPre = codeEl.parentElement;
          if (parentPre) {
            const preContainer = createCodeWithLineNumbers(rawCode);
            
            const header = document.createElement('div');
            header.className = 'code-header';
            header.innerHTML = `
              <span>OPTIMIZED PYTHON CODE</span>
              <div class="code-actions">
                <button class="code-action-btn copy-btn" type="button" title="Copy code">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
                <button class="code-action-btn apply-btn" type="button" style="background-color: #2563eb; color: #fff; border-color: #3b82f6;" title="Apply this snippet to input textarea">
                  <span>Apply to Textarea</span>
                </button>
              </div>
            `;

            const copyBtn = header.querySelector('.copy-btn') as HTMLButtonElement | null;
            if (copyBtn) {
              copyBtn.addEventListener('click', () => copyToClipboard(rawCode, copyBtn));
            }

            const applyBtn = header.querySelector('.apply-btn') as HTMLButtonElement | null;
            if (applyBtn) {
              applyBtn.addEventListener('click', () => {
                if (codeInput) {
                  codeInput.value = rawCode;
                  codeInput.focus();
                  updateCodeMetrics();
                  scheduleAutoSave(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              });
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'code-wrapper';
            wrapper.appendChild(header);
            wrapper.appendChild(preContainer);

            parentPre.replaceWith(wrapper);
          }
        });

        executionBlock.appendChild(textDiv);
      } else {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.textContent = 'No response returned from Gemini code advisor.';
        executionBlock.appendChild(textDiv);
      }
    } catch (err: unknown) {
      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      const errDiv = document.createElement('div');
      errDiv.className = 'execution-result-card';
      const errorMessage = err instanceof Error ? err.message : String(err);
      errDiv.innerHTML = `
        <div class="result-status status-error">Analysis Error</div>
        <div class="result-output">${escapeHtml(errorMessage)}</div>
      `;
      executionBlock.appendChild(errDiv);
    } finally {
      if (suggestBtn) suggestBtn.disabled = false;
      runBtn.disabled = false;
    }
  }

  async function profileScriptPerformance() {
    if (!codeInput || !runBtn || !outputContainer) return;

    const codeText = codeInput.value.trim();
    if (!codeText) {
      alert('Please enter or paste Python code or a prompt in the text area first.');
      codeInput.focus();
      return;
    }

    // Hide placeholder state if present
    const existingPlaceholder = document.getElementById('placeholder-state');
    if (existingPlaceholder) {
      existingPlaceholder.remove();
    }

    // Create entry card
    const runEntry = document.createElement('div');
    runEntry.className = 'run-entry';

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    runEntry.innerHTML = `
      <div class="run-meta">
        <span class="prompt-badge" style="background-color: #065f46; color: #a7f3d0;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
          </svg>
          Performance & Complexity Profile
        </span>
        <span class="timestamp">${timestamp}</span>
      </div>
      <div class="loading-indicator">
        <div class="spinner"></div>
        <span>Profiling time/space complexity and detecting bottlenecks with Gemini...</span>
      </div>
      <div class="execution-block" style="display: none;"></div>
    `;

    outputContainer.insertBefore(runEntry, outputContainer.firstChild);

    if (profileBtn) profileBtn.disabled = true;
    if (suggestBtn) suggestBtn.disabled = true;
    runBtn.disabled = true;

    const loadingIndicator = runEntry.querySelector('.loading-indicator') as HTMLDivElement;
    const executionBlock = runEntry.querySelector('.execution-block') as HTMLDivElement;

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const profilePrompt = `You are a Principal Performance Engineer & Algorithmic Analyst. Analyze the performance, runtime efficiency, memory usage, and algorithmic bottlenecks of the following Python script:

\`\`\`python
${codeText}
\`\`\`

Please provide a structured, highly scannable Performance Profile in Markdown with:
1. 📊 **Algorithmic Complexity Summary**:
   - **Time Complexity**: Big-O notation (e.g. O(N), O(N log N), O(N²)) with brief explanation.
   - **Space Complexity**: Big-O notation for auxiliary memory usage.
2. ⚠️ **Potential Bottlenecks**:
   - Identify expensive loops, redundant computations, inefficient data structures (e.g. repeated list lookups vs sets), or unbounded recursion.
   - Assign severity for each bottleneck (e.g., 🔴 High, 🟡 Medium, 🟢 Low).
3. 🚀 **Performance Optimization Recommendations**:
   - Specific actionable techniques (e.g., vectorization, memoization, generator expressions, list comprehensions, or built-in functions).
4. ⚡ **Refactored High-Performance Python Code**:
   - Provide the fully optimized Python code snippet in a \`\`\`python code block.
5. 📈 **Estimated Speedup & Benchmark Impact**:
   - Estimated relative performance improvement (e.g., ~3x-10x faster or O(N²) -> O(N)).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: profilePrompt,
      });

      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      if (response.text) {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.innerHTML = await marked.parse(response.text);

        // Enhance any python code blocks with line numbers & copy/apply buttons
        const codeBlocks = textDiv.querySelectorAll('pre code');
        codeBlocks.forEach((codeEl) => {
          const rawCode = codeEl.textContent || '';
          const parentPre = codeEl.parentElement;
          if (parentPre) {
            const preContainer = createCodeWithLineNumbers(rawCode);
            
            const header = document.createElement('div');
            header.className = 'code-header';
            header.innerHTML = `
              <span>HIGH-PERFORMANCE PYTHON CODE</span>
              <div class="code-actions">
                <button class="code-action-btn copy-btn" type="button" title="Copy code">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
                <button class="code-action-btn apply-btn" type="button" style="background-color: #059669; color: #fff; border-color: #10b981;" title="Apply this optimized code to input textarea">
                  <span>Apply to Textarea</span>
                </button>
              </div>
            `;

            const copyBtn = header.querySelector('.copy-btn') as HTMLButtonElement | null;
            if (copyBtn) {
              copyBtn.addEventListener('click', () => copyToClipboard(rawCode, copyBtn));
            }

            const applyBtn = header.querySelector('.apply-btn') as HTMLButtonElement | null;
            if (applyBtn) {
              applyBtn.addEventListener('click', () => {
                if (codeInput) {
                  codeInput.value = rawCode;
                  codeInput.focus();
                  updateCodeMetrics();
                  scheduleAutoSave(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              });
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'code-wrapper';
            wrapper.appendChild(header);
            wrapper.appendChild(preContainer);

            parentPre.replaceWith(wrapper);
          }
        });

        executionBlock.appendChild(textDiv);
      } else {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.textContent = 'No response returned from Gemini performance profiler.';
        executionBlock.appendChild(textDiv);
      }
    } catch (err: unknown) {
      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      const errDiv = document.createElement('div');
      errDiv.className = 'execution-result-card';
      const errorMessage = err instanceof Error ? err.message : String(err);
      errDiv.innerHTML = `
        <div class="result-status status-error">Performance Profile Error</div>
        <div class="result-output">${escapeHtml(errorMessage)}</div>
      `;
      executionBlock.appendChild(errDiv);
    } finally {
      if (profileBtn) profileBtn.disabled = false;
      if (suggestBtn) suggestBtn.disabled = false;
      runBtn.disabled = false;
    }
  }

  async function generateUnitTests() {
    if (!codeInput || !runBtn || !outputContainer) return;

    const codeText = codeInput.value.trim();
    if (!codeText) {
      alert('Please enter or paste Python code or a prompt in the text area first.');
      codeInput.focus();
      return;
    }

    // Hide placeholder state if present
    const existingPlaceholder = document.getElementById('placeholder-state');
    if (existingPlaceholder) {
      existingPlaceholder.remove();
    }

    // Create entry card
    const runEntry = document.createElement('div');
    runEntry.className = 'run-entry';

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    runEntry.innerHTML = `
      <div class="run-meta">
        <span class="prompt-badge" style="background-color: #3b0764; color: #e9d5ff;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <path d="m9 15 2 2 4-4"></path>
          </svg>
          Generated Unit Test Suite
        </span>
        <span class="timestamp">${timestamp}</span>
      </div>
      <div class="loading-indicator">
        <div class="spinner"></div>
        <span>Generating comprehensive Python unit tests (unittest / pytest) with Gemini...</span>
      </div>
      <div class="execution-block" style="display: none;"></div>
    `;

    outputContainer.insertBefore(runEntry, outputContainer.firstChild);

    if (generateTestsBtn) generateTestsBtn.disabled = true;
    if (suggestBtn) suggestBtn.disabled = true;
    runBtn.disabled = true;

    const loadingIndicator = runEntry.querySelector('.loading-indicator') as HTMLDivElement;
    const executionBlock = runEntry.querySelector('.execution-block') as HTMLDivElement;

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const unitTestPrompt = `You are a senior Python QA & Test Automation Architect. Generate a complete, executable Python unit test suite for the following code or function:

\`\`\`python
${codeText}
\`\`\`

Requirements:
1. Use Python's built-in \`unittest\` framework (or \`pytest\`).
2. Write unit tests covering:
   - Happy paths / typical inputs
   - Edge cases (e.g. empty lists, negative numbers, zeros, boundary values)
   - Invalid input types / exception handling (\`assertRaises\`)
3. Make the test suite standalone so it can be executed directly with \`if __name__ == '__main__': unittest.main()\`.
4. Provide a short breakdown explanation of test strategy and test cases prior to the code block.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: unitTestPrompt,
      });

      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      if (response.text) {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.innerHTML = await marked.parse(response.text);

        // Enhance any python code blocks with line numbers, copy & load buttons
        const codeBlocks = textDiv.querySelectorAll('pre code');
        codeBlocks.forEach((codeEl) => {
          const rawCode = codeEl.textContent || '';
          const parentPre = codeEl.parentElement;
          if (parentPre) {
            const preContainer = createCodeWithLineNumbers(rawCode);
            
            const header = document.createElement('div');
            header.className = 'code-header';
            header.innerHTML = `
              <span>PYTHON UNIT TEST CODE</span>
              <div class="code-actions">
                <button class="code-action-btn copy-btn" type="button" title="Copy test suite">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
                <button class="code-action-btn download-btn" type="button" title="Download test_suite.py">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  <span>Download test_suite.py</span>
                </button>
                <button class="code-action-btn apply-btn" type="button" style="background-color: #7e22ce; color: #fff; border-color: #a855f7;" title="Load test suite into textarea">
                  <span>Load into Textarea</span>
                </button>
              </div>
            `;

            const copyBtn = header.querySelector('.copy-btn') as HTMLButtonElement | null;
            if (copyBtn) {
              copyBtn.addEventListener('click', () => copyToClipboard(rawCode, copyBtn));
            }

            const downloadBtn = header.querySelector('.download-btn') as HTMLButtonElement | null;
            if (downloadBtn) {
              downloadBtn.addEventListener('click', () => downloadPyFile(rawCode, 'test_suite.py'));
            }

            const applyBtn = header.querySelector('.apply-btn') as HTMLButtonElement | null;
            if (applyBtn) {
              applyBtn.addEventListener('click', () => {
                if (codeInput) {
                  codeInput.value = rawCode;
                  codeInput.focus();
                  updateCodeMetrics();
                  scheduleAutoSave(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              });
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'code-wrapper';
            wrapper.appendChild(header);
            wrapper.appendChild(preContainer);

            parentPre.replaceWith(wrapper);
          }
        });

        executionBlock.appendChild(textDiv);
      } else {
        const textDiv = document.createElement('div');
        textDiv.className = 'text-output';
        textDiv.textContent = 'No response returned from Gemini test generator.';
        executionBlock.appendChild(textDiv);
      }
    } catch (err: unknown) {
      loadingIndicator.style.display = 'none';
      executionBlock.style.display = 'flex';

      const errDiv = document.createElement('div');
      errDiv.className = 'execution-result-card';
      const errorMessage = err instanceof Error ? err.message : String(err);
      errDiv.innerHTML = `
        <div class="result-status status-error">Test Generation Error</div>
        <div class="result-output">${escapeHtml(errorMessage)}</div>
      `;
      executionBlock.appendChild(errDiv);
    } finally {
      if (generateTestsBtn) generateTestsBtn.disabled = false;
      if (suggestBtn) suggestBtn.disabled = false;
      runBtn.disabled = false;
    }
  }

  async function formatPythonCode() {
    if (!codeInput) return;

    const codeText = codeInput.value.trim();
    if (!codeText) {
      alert('Please enter or paste Python code in the text area first to format.');
      codeInput.focus();
      return;
    }

    const formatBtnText = document.getElementById('format-btn-text');
    const originalText = formatBtnText ? formatBtnText.textContent : 'Format Code';

    if (formatBtn) {
      formatBtn.disabled = true;
    }
    if (formatBtnText) {
      formatBtnText.textContent = 'Formatting...';
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const formatPrompt = `You are a Python code formatting engine. Reformat, re-indent, and clean up the following Python code according to standard PEP 8 rules.

Code to format:
\`\`\`python
${codeInput.value}
\`\`\`

CRITICAL INSTRUCTIONS:
1. Return ONLY the formatted Python code.
2. Do NOT add any surrounding markdown commentary, explanations, or chatter.
3. Keep the code strictly functional and equivalent to the original logic, only improving PEP 8 indentation, spacing, quote consistency, and naming style where appropriate.
4. If the input is a prompt or pseudocode rather than Python, convert it into clean, idiomatic Python code.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: formatPrompt,
      });

      if (response.text) {
        let cleanedCode = response.text.trim();

        // Strip ```python ... ``` if returned
        if (cleanedCode.startsWith('```')) {
          cleanedCode = cleanedCode.replace(/^```(?:python)?\n?/i, '').replace(/\n?```$/i, '').trim();
        }

        if (cleanedCode) {
          codeInput.value = cleanedCode;
          updateCodeMetrics();
          scheduleAutoSave(true);

          if (formatBtnText) {
            formatBtnText.textContent = 'Formatted!';
            setTimeout(() => {
              formatBtnText.textContent = originalText;
            }, 2000);
          }
        }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      alert(`Code formatting failed: ${errorMessage}`);
    } finally {
      if (formatBtn) {
        formatBtn.disabled = false;
      }
      if (formatBtnText && formatBtnText.textContent === 'Formatting...') {
        formatBtnText.textContent = originalText;
      }
    }
  }

  // Debugger State & Functions
  interface DebugVar {
    name: string;
    type: string;
    value: string;
    isChanged?: boolean;
  }

  interface DebugStep {
    stepNumber: number;
    lineNumber: number;
    codeLine: string;
    scope?: string;
    explanation: string;
    variables: DebugVar[];
    output?: string;
  }

  let debugTraceSteps: DebugStep[] = [];
  let currentStepIndex: number = 0;
  let autoPlayTimer: number | undefined;

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = undefined;
    }
    if (debugPlayLabel) debugPlayLabel.textContent = 'Auto Step';
    if (debugPlayIcon) {
      debugPlayIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
    }
  }

  function toggleAutoPlay() {
    if (autoPlayTimer) {
      stopAutoPlay();
    } else {
      if (currentStepIndex >= debugTraceSteps.length - 1) {
        currentStepIndex = 0;
      }
      if (debugPlayLabel) debugPlayLabel.textContent = 'Pause';
      if (debugPlayIcon) {
        debugPlayIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
      }
      autoPlayTimer = window.setInterval(() => {
        if (currentStepIndex < debugTraceSteps.length - 1) {
          renderDebugStep(currentStepIndex + 1);
        } else {
          stopAutoPlay();
        }
      }, 1200);
    }
  }

  if (closeDebugBtn) {
    closeDebugBtn.addEventListener('click', () => {
      stopAutoPlay();
      if (debugModal) debugModal.classList.add('hidden');
    });
  }

  if (debugFirstBtn) debugFirstBtn.addEventListener('click', () => { stopAutoPlay(); renderDebugStep(0); });
  if (debugPrevBtn) debugPrevBtn.addEventListener('click', () => { stopAutoPlay(); renderDebugStep(Math.max(0, currentStepIndex - 1)); });
  if (debugNextBtn) debugNextBtn.addEventListener('click', () => { stopAutoPlay(); renderDebugStep(Math.min(debugTraceSteps.length - 1, currentStepIndex + 1)); });
  if (debugLastBtn) debugLastBtn.addEventListener('click', () => { stopAutoPlay(); renderDebugStep(debugTraceSteps.length - 1); });
  if (debugPlayBtn) debugPlayBtn.addEventListener('click', () => { toggleAutoPlay(); });

  // Keyboard shortcut navigation in Debugger Modal
  document.addEventListener('keydown', (e) => {
    if (debugModal && !debugModal.classList.contains('hidden')) {
      if (e.key === 'ArrowRight' || e.key === 'n') {
        stopAutoPlay();
        renderDebugStep(Math.min(debugTraceSteps.length - 1, currentStepIndex + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'p') {
        stopAutoPlay();
        renderDebugStep(Math.max(0, currentStepIndex - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleAutoPlay();
      } else if (e.key === 'Escape') {
        stopAutoPlay();
        debugModal.classList.add('hidden');
      }
    }
  });

  async function startDebugging(targetCode?: string) {
    const codeToDebug = (targetCode || (codeInput ? codeInput.value : '')).trim();
    if (!codeToDebug) {
      alert('Please enter Python code in the text area first to debug.');
      if (codeInput) codeInput.focus();
      return;
    }

    stopAutoPlay();

    if (debugModal) debugModal.classList.remove('hidden');
    if (debugLoading) debugLoading.style.display = 'flex';
    if (debugContainer) debugContainer.style.display = 'none';

    try {
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const debugPrompt = `You are a Python execution trace engine. Analyze the following Python code and produce a detailed line-by-line step virtual execution trace with local variable states after every line.

Code to trace:
\`\`\`python
${codeToDebug}
\`\`\`

Return a JSON object with a single key "steps" containing an array of step objects.
Each step object MUST match this JSON structure:
{
  "steps": [
    {
      "stepNumber": 1,
      "lineNumber": 1,
      "codeLine": "x = 10",
      "scope": "<module>",
      "explanation": "Initializes integer variable 'x' with value 10",
      "variables": [
        { "name": "x", "type": "int", "value": "10", "isChanged": true }
      ],
      "output": ""
    }
  ]
}

Instructions:
- "stepNumber": sequential integer starting at 1.
- "lineNumber": 1-based line number in source code being executed.
- "codeLine": exact statement executed at this step.
- "scope": function name or "<module>".
- "explanation": concise description of what happened in this step.
- "variables": list of ALL local variables in scope at this step. Mark "isChanged": true if variable was assigned or mutated in this specific step.
- "output": any string printed to stdout in or up to this step.
- Include steps for loops, conditionals, function calls, and assignments. Max 25 key steps if long loop.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: debugPrompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      if (debugLoading) debugLoading.style.display = 'none';

      if (response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed && Array.isArray(parsed.steps) && parsed.steps.length > 0) {
          debugTraceSteps = parsed.steps;
        } else if (Array.isArray(parsed)) {
          debugTraceSteps = parsed;
        } else {
          throw new Error('Invalid trace format returned');
        }

        renderSourceCodeViewer(codeToDebug);
        if (debugContainer) debugContainer.style.display = 'grid';
        renderDebugStep(0);
      } else {
        throw new Error('No trace generated');
      }
    } catch (err: unknown) {
      if (debugLoading) debugLoading.style.display = 'none';
      const errorMessage = err instanceof Error ? err.message : String(err);
      alert(`Debug trace generation failed: ${errorMessage}`);
      if (debugModal) debugModal.classList.add('hidden');
    }
  }

  function renderSourceCodeViewer(codeText: string) {
    if (!debugCodeViewer) return;
    debugCodeViewer.innerHTML = '';

    const lines = codeText.split('\n');
    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const row = document.createElement('div');
      row.className = 'debug-line-row';
      row.id = `debug-line-row-${lineNum}`;

      row.innerHTML = `
        <span class="debug-line-indicator"></span>
        <span class="debug-line-num">${lineNum}</span>
        <span class="debug-line-code">${escapeHtml(line || ' ')}</span>
      `;

      debugCodeViewer.appendChild(row);
    });
  }

  function renderDebugStep(index: number) {
    if (debugTraceSteps.length === 0) return;
    currentStepIndex = Math.max(0, Math.min(debugTraceSteps.length - 1, index));
    const step = debugTraceSteps[currentStepIndex];

    // Update nav buttons disabled state
    if (debugFirstBtn) debugFirstBtn.disabled = currentStepIndex === 0;
    if (debugPrevBtn) debugPrevBtn.disabled = currentStepIndex === 0;
    if (debugNextBtn) debugNextBtn.disabled = currentStepIndex === debugTraceSteps.length - 1;
    if (debugLastBtn) debugLastBtn.disabled = currentStepIndex === debugTraceSteps.length - 1;

    // Update step counter & progress bar
    if (debugStepText) debugStepText.textContent = `Step ${currentStepIndex + 1} of ${debugTraceSteps.length}`;
    if (debugProgressFill) {
      const pct = Math.round(((currentStepIndex + 1) / debugTraceSteps.length) * 100);
      debugProgressFill.style.width = `${pct}%`;
    }

    // Highlight active line in source viewer
    document.querySelectorAll('.debug-line-row').forEach((el) => {
      el.classList.remove('active');
      const ind = el.querySelector('.debug-line-indicator');
      if (ind) ind.textContent = '';
    });

    const activeRow = document.getElementById(`debug-line-row-${step.lineNumber}`);
    if (activeRow) {
      activeRow.classList.add('active');
      const ind = activeRow.querySelector('.debug-line-indicator');
      if (ind) ind.textContent = '➔';
      activeRow.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // Update active line banner
    if (debugLineNumBadge) debugLineNumBadge.textContent = `Line ${step.lineNumber}`;
    if (debugActionSummary) debugActionSummary.textContent = step.explanation || 'Executing code line...';
    if (debugActiveCodeText) debugActiveCodeText.textContent = step.codeLine || '';
    if (debugActiveScope) debugActiveScope.textContent = `Scope: ${step.scope || '<module>'}`;

    // Update Local Variables side panel
    if (debugVarsContainer) {
      debugVarsContainer.innerHTML = '';
      const vars = step.variables || [];
      if (debugVarsCount) debugVarsCount.textContent = `${vars.length} active`;

      if (vars.length === 0) {
        debugVarsContainer.innerHTML = '<div class="empty-vars">No local variables initialized at this step.</div>';
      } else {
        vars.forEach((v) => {
          const varRow = document.createElement('div');
          varRow.className = `var-row ${v.isChanged ? 'changed' : ''}`;
          varRow.innerHTML = `
            <span class="var-name" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
            <span class="var-type">${escapeHtml(v.type || 'var')}</span>
            <span class="var-val">${escapeHtml(v.value)}</span>
          `;
          debugVarsContainer.appendChild(varRow);
        });
      }
    }

    // Update accumulated Stdout box
    if (debugStdoutBox) {
      let accumulatedOutput = '';
      for (let i = 0; i <= currentStepIndex; i++) {
        if (debugTraceSteps[i].output) {
          accumulatedOutput += debugTraceSteps[i].output;
        }
      }
      debugStdoutBox.textContent = accumulatedOutput.trim() || '(no console output produced yet)';
    }
  }
}

function copyToClipboard(text: string, buttonEl: HTMLButtonElement) {
  navigator.clipboard.writeText(text).then(() => {
    const span = buttonEl.querySelector('span');
    if (span) {
      const originalText = span.textContent;
      span.textContent = 'Copied!';
      buttonEl.classList.add('copied');
      setTimeout(() => {
        span.textContent = originalText;
        buttonEl.classList.remove('copied');
      }, 2000);
    }
  }).catch((err) => {
    console.error('Failed to copy to clipboard:', err);
  });
}

function downloadPyFile(code: string, filename = 'script.py') {
  const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function downloadLogFile(logText: string, filename = 'console-log.txt') {
  const blob = new Blob([logText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function createCodeWithLineNumbers(codeText: string): HTMLPreElement {
  const pre = document.createElement('pre');
  const table = document.createElement('div');
  table.className = 'code-table';

  const lines = codeText.split('\n');
  lines.forEach((line, index) => {
    const row = document.createElement('div');
    row.className = 'code-line';

    const numCell = document.createElement('span');
    numCell.className = 'line-num';
    numCell.textContent = String(index + 1);

    const codeCell = document.createElement('span');
    codeCell.className = 'line-code';
    codeCell.textContent = line || ' ';

    row.appendChild(numCell);
    row.appendChild(codeCell);
    table.appendChild(row);
  });

  pre.appendChild(table);
  return pre;
}

function computeLineDiff(oldText: string, newText: string) {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  const m = oldLines.length;
  const n = newLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  let i = m;
  let j = n;
  const rawOps: { type: 'same' | 'removed' | 'added'; text: string }[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      rawOps.unshift({ type: 'same', text: oldLines[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      rawOps.unshift({ type: 'added', text: newLines[j - 1] });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      rawOps.unshift({ type: 'removed', text: oldLines[i - 1] });
      i--;
    }
  }

  const left: { lineNum?: number; text: string; type: 'same' | 'removed' | 'empty' }[] = [];
  const right: { lineNum?: number; text: string; type: 'same' | 'added' | 'empty' }[] = [];

  let oldCounter = 1;
  let newCounter = 1;

  for (const op of rawOps) {
    if (op.type === 'same') {
      left.push({ lineNum: oldCounter++, text: op.text, type: 'same' });
      right.push({ lineNum: newCounter++, text: op.text, type: 'same' });
    } else if (op.type === 'removed') {
      left.push({ lineNum: oldCounter++, text: op.text, type: 'removed' });
      right.push({ text: '', type: 'empty' });
    } else if (op.type === 'added') {
      left.push({ text: '', type: 'empty' });
      right.push({ lineNum: newCounter++, text: op.text, type: 'added' });
    }
  }

  return { left, right };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', initApp);
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  initApp();
}

