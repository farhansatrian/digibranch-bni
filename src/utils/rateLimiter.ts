const STORAGE_KEY = 'bni_ebranch_rate_limit_v1';
const WINDOW_MS = 60 * 1000; // 60 seconds window
const MAX_SUBMITS_PER_WINDOW = 4;

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  maxAttempts: number;
  retryAfterSeconds: number;
}

function getTimestamps(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as number[];
    const now = Date.now();
    return parsed.filter((t) => now - t < WINDOW_MS);
  } catch {
    return [];
  }
}

export function checkRateLimit(): RateLimitStatus {
  const now = Date.now();
  const active = getTimestamps();
  const remainingAttempts = Math.max(0, MAX_SUBMITS_PER_WINDOW - active.length);

  if (active.length >= MAX_SUBMITS_PER_WINDOW) {
    const oldest = Math.min(...active);
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      maxAttempts: MAX_SUBMITS_PER_WINDOW,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remainingAttempts,
    maxAttempts: MAX_SUBMITS_PER_WINDOW,
    retryAfterSeconds: 0,
  };
}

export function recordRateLimitAttempt(): RateLimitStatus {
  const active = getTimestamps();
  const next = [...active, Date.now()];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return checkRateLimit();
}

export function resetRateLimit(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
