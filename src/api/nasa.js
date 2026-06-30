const NASA_API_BASE = 'https://api.nasa.gov';
const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';
const TIMEOUT_MS = 10000;
const MAX_RETRIES = 3;

const cache = new Map();
const CACHE_TTL = 60000;

function getCacheKey(url) {
  return url;
}

function getFromCache(url) {
  const key = getCacheKey(url);
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}

function setCache(url, data) {
  const key = getCacheKey(url);
  cache.set(key, { data, timestamp: Date.now() });
  if (cache.size > 100) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

async function fetchWithTimeout(url, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, retries = MAX_RETRIES) {
  const cached = getFromCache(url);
  if (cached) return cached;

  for (let attempt = 0; attempt < retries; attempt++) {
    if (attempt > 0) {
      const delay = Math.min(1000 * 2 ** attempt, 8000);
      await new Promise((r) => setTimeout(r, delay));
    }
    try {
      const res = await fetchWithTimeout(url);
      if (!res.ok) {
        const text = await res.text();
        const msg = text.slice(0, 200);
        if ((res.status === 429 || res.status === 503) && attempt < retries - 1) {
          continue;
        }
        if (res.status === 429) {
          throw new Error(
            'NASA API rate limit reached. Get a free API key at https://api.nasa.gov/ and set VITE_NASA_API_KEY in your .env file.'
          );
        }
        throw new Error(msg || `NASA API returned ${res.status}`);
      }
      const data = await res.json();
      setCache(url, data);
      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        if (attempt < retries - 1) continue;
        throw new Error(
          'NASA API request timed out. The service may be temporarily unavailable. Try again shortly.'
        );
      }
      if (attempt < retries - 1 && err.message?.includes('Failed to fetch')) continue;
      throw err;
    }
  }
}

export async function fetchApod(options = {}) {
  const { count, date, startDate, endDate, thumbs = true } = options;
  const params = new URLSearchParams({ api_key: API_KEY, thumbs });
  if (count) params.set('count', count);
  if (date) params.set('date', date);
  if (startDate) params.set('start_date', startDate);
  if (endDate) params.set('end_date', endDate);
  return fetchJson(`${NASA_API_BASE}/planetary/apod?${params}`);
}

export async function fetchRoverPhotos({ rover = 'curiosity', sol, earthDate, camera, page = 1 } = {}) {
  const params = new URLSearchParams({ api_key: API_KEY, page });
  if (sol) params.set('sol', sol);
  if (earthDate) params.set('earth_date', earthDate);
  if (camera) params.set('camera', camera);
  return fetchJson(`${NASA_API_BASE}/mars-photos/api/v1/rovers/${rover}/photos?${params}`);
}

export async function fetchNeoFeed({ startDate, endDate } = {}) {
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const params = new URLSearchParams({
    api_key: API_KEY,
    start_date: startDate || sevenDaysAgo.toISOString().split('T')[0],
    end_date: endDate || today.toISOString().split('T')[0],
  });
  return fetchJson(`${NASA_API_BASE}/neo/rest/v1/feed?${params}`);
}

export function clearCache() {
  cache.clear();
}
