import { ShareExpirationOption } from '../types/ide';

export function encodeBase64Url(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return encodeURIComponent(str);
  }
}

export function decodeBase64Url(b64url: string): string {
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
  } catch {
    try {
      return decodeURIComponent(b64url);
    } catch {
      return '';
    }
  }
}

export function formatTimeRemaining(expiresAt: number | null | undefined): {
  text: string;
  isExpired: boolean;
  badgeClass: string;
} {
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
    return {
      text: `Exp: ${hours}h ${remMins}m`,
      isExpired: false,
      badgeClass: 'exp-active'
    };
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return {
    text: `Exp: ${days}d ${remHours}h`,
    isExpired: false,
    badgeClass: 'exp-active'
  };
}

export function computeExpirationTimestamp(
  option: ShareExpirationOption
): number | null {
  const now = Date.now();
  if (option === '1h') return now + 3600 * 1000;
  if (option === '24h') return now + 24 * 3600 * 1000;
  if (option === '7d') return now + 7 * 24 * 3600 * 1000;
  return null;
}

export function inferExpirationOption(expiresAt: number | null): ShareExpirationOption {
  if (expiresAt === null) return 'never';
  const hours = (expiresAt - Date.now()) / (3600 * 1000);
  if (hours <= 2) return '1h';
  if (hours <= 30) return '24h';
  return '7d';
}

export function parseSharePayload(rawInput: string): {
  code?: string;
  expiresAt: number | null;
  error?: string;
} {
  const rawVal = rawInput.trim();
  if (!rawVal) {
    return { expiresAt: null, error: 'Please paste a shared link or snippet URL.' };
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
      searchParams = new URLSearchParams(
        rawVal.includes('?') ? rawVal.substring(rawVal.indexOf('?')) : rawVal
      );
    }
  } catch {
    searchParams = new URLSearchParams(rawVal);
  }

  const codeParam =
    (searchParams && (searchParams.get('code') || searchParams.get('snippet'))) ||
    (hashParams && (hashParams.get('code') || hashParams.get('snippet')));
  const expParam =
    (searchParams && searchParams.get('exp')) ||
    (hashParams && hashParams.get('exp'));

  if (!codeParam) {
    return {
      expiresAt: null,
      error: 'Invalid share link format. Missing code parameter.'
    };
  }

  let expiresAt: number | null = null;
  if (expParam) {
    const expMs = Number(expParam);
    if (!isNaN(expMs)) {
      expiresAt = expMs;
      if (Date.now() > expMs) {
        return {
          expiresAt,
          error: 'This shared snippet link has expired.'
        };
      }
    }
  }

  const decoded = decodeBase64Url(codeParam);
  if (!decoded) {
    return {
      expiresAt,
      error: 'Could not decode snippet from link.'
    };
  }

  return { code: decoded, expiresAt };
}

export function extractCurrentUrlSnippet(): {
  code?: string;
  isExpired: boolean;
} {
  const urlParams = new URLSearchParams(window.location.search);
  let urlCodeParam = urlParams.get('code') || urlParams.get('snippet');
  let urlExpParam = urlParams.get('exp');

  if (!urlCodeParam && window.location.hash) {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    urlCodeParam = hashParams.get('code') || hashParams.get('snippet');
    urlExpParam = hashParams.get('exp');
  }

  if (urlExpParam) {
    const expMs = Number(urlExpParam);
    if (!isNaN(expMs) && Date.now() > expMs) {
      return { isExpired: true };
    }
  }

  if (urlCodeParam) {
    const decoded = decodeBase64Url(urlCodeParam);
    if (decoded) {
      return { code: decoded, isExpired: false };
    }
  }

  return { isExpired: false };
}
