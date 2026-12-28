/**
 * Smart search utilities for CAR-HUB:
 * - Case-insensitive matching
 * - Prefix matching (e.g. "Pors" -> Porsche)
 * - Typo-tolerant fuzzy matching (e.g. "porshe" -> Porsche)
 * - Multi-token narrowing (e.g. "Porsche 911 GT3 RS" -> exact model)
 * - Max price parsing (e.g. "700000$", "$700,000", "700000" -> price <= 700000)
 */

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

/**
 * Parse max-price queries like "700000$", "$700,000", "700000", "< 700000".
 * Avoids misinterpreting 4-digit car years (e.g., "2024") as prices.
 */
function parsePriceQuery(rawQuery) {
  const cleaned = String(rawQuery || '').trim();
  if (!cleaned) return null;

  const hasDollarOrComparator = /[$<>]/.test(cleaned);
  const numericOnly = cleaned.replace(/[$,\s<>]/g, '');
  if (!/^\d+(\.\d+)?$/.test(numericOnly)) return null;

  const value = Number(numericOnly);
  if (!Number.isFinite(value) || value <= 0) return null;

  // Treat 4-digit numbers without '$' as years (e.g., 2021..2026) rather than max price
  if (!hasDollarOrComparator && value >= 1900 && value <= 2100) {
    return null;
  }

  return value;
}

function tokenMatchesWord(token, word) {
  if (!token || !word) return false;
  if (word.includes(token) || word.startsWith(token)) return true;

  // Allow fuzzy typo matching for tokens of length >= 4
  if (token.length >= 4) {
    const maxDist = token.length >= 7 ? 2 : 1;
    if (levenshtein(token, word) <= maxDist) return true;
    // Also check prefix of word with same length as token
    if (word.length >= token.length) {
      const prefix = word.slice(0, token.length);
      if (levenshtein(token, prefix) <= 1) return true;
    }
  }
  return false;
}

function carMatchesQuery(car, rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) return true;

  const maxPrice = parsePriceQuery(query);
  if (maxPrice !== null) {
    return car.price <= maxPrice;
  }

  const normalizedQuery = normalize(query);
  const fullName = normalize(`${car.brand} ${car.model} ${car.year}`);
  if (fullName.includes(normalizedQuery)) {
    return true;
  }

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const targetWords = fullName.split(' ').filter(Boolean);

  // Every token in the user's query must match at least one word in brand/model/year
  return queryTokens.every((qToken) =>
    targetWords.some((tWord) => tokenMatchesWord(qToken, tWord))
  );
}

function filterCars(cars, { brand = 'All', query = '' } = {}) {
  let result = cars;

  if (brand && normalize(brand) !== 'all') {
    const targetBrand = normalize(brand);
    result = result.filter((car) => normalize(car.brand) === targetBrand);
  }

  if (query && query.trim()) {
    result = result.filter((car) => carMatchesQuery(car, query));
  }

  return result;
}

module.exports = {
  filterCars,
  parsePriceQuery,
  carMatchesQuery
};
