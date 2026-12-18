import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USERNAME = process.env.GITHUB_USER;
const TOKEN = process.env.GITHUB_TOKEN;
const OUT_DIR = path.resolve('dist');

/**
 * Escapes XML special characters so arbitrary GitHub profile strings
 * (bios, names, repo names) never break SVG markup.
 */
const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Authentic vector language icons normalized to a 24x24 viewBox.
 */
const LANG_ICONS = {
  Python:
    '<path fill="#ffffff" d="M11.914 2C7.42 2 7.7 3.947 7.7 3.947l.005 2.016h4.29v.605H6.004S3.12 6.241 3.12 10.785c0 4.545 2.517 4.384 2.517 4.384h1.503v-2.11s-.081-2.517 2.476-2.517h4.267s2.398.039 2.398-2.318V4.358S16.645 2 11.914 2zm-2.37 1.364a.774.774 0 1 1 0 1.548.774.774 0 0 1 0-1.548z"/><path fill="#e2e8f0" d="M12.086 22c4.494 0 4.214-1.947 4.214-1.947l-.005-2.016h-4.29v-.605h5.991s2.884.327 2.884-4.217c0-4.545-2.517-4.384-2.517-4.384H16.86v2.11s.081 2.517-2.476 2.517h-4.267s-2.398-.039-2.398 2.318v3.866S7.355 22 12.086 22zm2.37-1.364a.774.774 0 1 1 0-1.548.774.774 0 0 1 0 1.548z"/>',
  TypeScript:
    '<rect x="3" y="3" width="18" height="18" rx="2.6" fill="#ffffff" fill-opacity="0.96"/><path fill="#235a97" d="M11.65 11.82H9.35v6.68H7.57v-6.68H5.3V10.3h6.35v1.52zm6.82 4.49c0 1.46-1.1 2.34-2.97 2.34-1.12 0-2.16-.28-2.9-.77v-1.64c.74.56 1.73.92 2.74.92.85 0 1.32-.28 1.32-.75 0-.47-.37-.7-1.45-1.14-1.57-.63-2.58-1.34-2.58-2.79 0-1.48 1.15-2.41 2.94-2.41.94 0 1.84.2 2.52.53v1.57c-.67-.41-1.48-.65-2.34-.65-.77 0-1.26.27-1.26.73 0 .45.41.69 1.55 1.14 1.62.63 2.43 1.34 2.43 2.82z"/>',
  JavaScript:
    '<rect x="3" y="3" width="18" height="18" rx="2.6" fill="#0f172a" fill-opacity="0.92"/><path fill="#f7df1e" d="M12.35 16.58c0 1.48-.87 2.16-2.14 2.16-.95 0-1.68-.47-2.06-1.18l1.24-.75c.23.4.47.74.96.74.47 0 .77-.19.77-.9v-4.8h1.23v4.73zm6.22-.16c0 1.44-1.08 2.32-2.72 2.32-1.28 0-2.18-.57-2.67-1.43l1.23-.73c.33.54.77.93 1.5.93.64 0 1.05-.31 1.05-.75 0-.52-.42-.71-1.16-1.03l-.4-.17c-1.14-.49-1.91-1.1-1.91-2.39 0-1.19.91-2.1 2.34-2.1 1.01 0 1.74.35 2.26 1.27l-1.22.78c-.27-.48-.56-.67-1.04-.67-.47 0-.77.3-.77.67 0 .47.3.66 1.02.97l.4.17c1.35.58 2.11 1.17 2.11 2.46z"/>',
  HTML:
    '<path fill="#ffffff" d="M4.2 3.1l1.42 15.86L12 20.9l6.38-1.94L19.8 3.1H4.2zm12.56 5.14H9.28l.2 2.17h7.08l-.58 6.08-3.98 1.11-3.98-1.11-.27-3.04h1.98l.14 1.54 2.13.58 2.13-.58.23-2.46H7.61L7.07 6.26h9.86l-.17 1.98z"/>',
  CSS:
    '<path fill="#ffffff" d="M4.2 3.1l1.42 15.86L12 20.9l6.38-1.94L19.8 3.1H4.2zm12.56 5.14l-.56 8.25L12 17.6l-4.2-1.11-.27-3.04h1.98l.14 1.54 2.35.64 2.35-.64.25-2.66H7.45l-.18-1.99h7.51l.18-2.1H7.08l-.18-1.98h10.2l-.34 1.98z"/>',
  PHP:
    '<ellipse cx="12" cy="12" rx="9.8" ry="5.8" fill="#ffffff" fill-opacity="0.94"/><path fill="#4f5b93" d="M5.7 14.3l.92-4.65h2.13c1.03 0 1.63.52 1.46 1.46-.18 1.02-.95 1.6-2 1.6h-.96l-.31 1.59H5.7zm1.73-2.5h.73c.46 0 .77-.24.85-.66.07-.38-.15-.58-.6-.58h-.74l-.24 1.24zm2.68 2.5l.92-4.65h1.24l-.24 1.24h1.07c.94 0 1.46.47 1.28 1.41l-.39 2h-1.26l.36-1.82c.08-.4-.06-.61-.47-.61h-.78l-.48 2.43h-1.25zm4.64 0l.92-4.65h2.13c1.03 0 1.63.52 1.46 1.46-.18 1.02-.95 1.6-2 1.6h-.96l-.31 1.59h-1.24zm1.73-2.5h.73c.46 0 .77-.24.85-.66.07-.38-.15-.58-.6-.58h-.74l-.24 1.24z"/>',
  'C++':
    '<path fill="#ffffff" fill-opacity="0.95" d="M12 2.4l8.3 4.8v9.6L12 21.6l-8.3-4.8V7.2L12 2.4z"/><path fill="#00599c" d="M10.8 14.4a2.8 2.8 0 1 1 0-4.8l1.35-.78a4.35 4.35 0 1 0 0 6.36l-1.35-.78zm4.4-2.9h-.9v-.9h-.9v.9h-.9v.9h.9v.9h.9v-.9h.9v-.9zm3.1 0h-.9v-.9h-.9v.9h-.9v.9h.9v.9h.9v-.9h.9v-.9z"/>',
  C:
    '<path fill="#ffffff" fill-opacity="0.95" d="M12 2.4l8.3 4.8v9.6L12 21.6l-8.3-4.8V7.2L12 2.4z"/><path fill="#283593" d="M14.65 14.2a3.3 3.3 0 1 1 0-4.4l1.65-.95a5.2 5.2 0 1 0 0 6.3l-1.65-.95z"/>',
  'C#':
    '<path fill="#ffffff" fill-opacity="0.95" d="M12 2.4l8.3 4.8v9.6L12 21.6l-8.3-4.8V7.2L12 2.4z"/><path fill="#512bd4" d="M11.6 14.3a2.9 2.9 0 1 1 0-4.6l1.45-.84a4.55 4.55 0 1 0 0 6.28l-1.45-.84zm4.7-3.4h-.7v1h.7v1.1h-.7v1h-.8v-1h-1v1h-.8v-1h-.7v-1.1h.7v-1h-.7v-1h.7v-1h.8v1h1v-1h.8v1h.7v1zm-2.5 0v1.1h1v-1.1h-1z"/>',
  Java:
    '<path fill="#ffffff" d="M8.8 16.9s-.9.52.64.7c1.86.21 2.81.18 4.86-.21 0 0 .54.34 1.29.63-4.59 1.96-10.39-.11-6.79-1.12zm-.56-2.3s-1.01.75.53.91c1.99.21 3.56.22 6.28-.3 0 0 .38.38.97.59-5.55 1.62-11.73.13-7.78-1.2zm5.15-3.42c1.14 1.31-.3 2.49-.3 2.49s2.89-1.49 1.56-3.36c-1.24-1.74-2.19-2.61 2.95-5.59 0 0-8.06 2.01-4.21 6.46zm4.5 7.45s.68.56-.75.99c-2.71.82-11.29 1.07-13.67.03-.86-.37.75-.89 1.26-1 .53-.11.83-.09.83-.09-.95-.67-6.16 1.32-2.64 1.89 9.59 1.55 17.48-.7 14.97-1.82zM9.2 12.1s-4.29 1.02-1.52 1.39c1.17.16 3.5.12 5.68-.06 1.77-.15 3.55-.47 3.55-.47s-.62.27-1.07.58c-4.33 1.14-12.7.61-10.29-.55 2.04-.99 3.65-.89 3.65-.89zm7.66 3.74c4.39-2.28 2.36-4.47.94-4.18-.35.07-.5.14-.5.14s.13-.2.37-.29c2.77-.97 4.91 2.87-.9 4.39 0 0 .07-.06.09-.06zm-4.1-13.34s2.43 2.43-2.31 6.17c-3.8 3-1.44 4.71-.01 6.66-2.92-2.64-5.06-4.96-3.62-7.12 2.11-3.17 7.95-4.7 5.94-5.71z"/>',
  Shell:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="#0f172a" fill-opacity="0.85" stroke="#ffffff" stroke-width="1.5"/><path fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M7.5 9.5l3 2.5-3 2.5"/><path stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" d="M12.5 14.5h4"/>',
  Go:
    '<path fill="#ffffff" d="M3.2 9.4h4.5c.3 0 .5.2.4.5l-.3.8c-.1.2-.3.4-.6.4H2.7c-.3 0-.5-.2-.4-.5l.3-.8c.1-.2.3-.4.6-.4zm-1.1 2.3h4.2c.3 0 .5.2.4.5l-.3.8c-.1.2-.3.4-.6.4H1.6c-.3 0-.5-.2-.4-.5l.3-.8c.1-.2.3-.4.6-.4zm1.4 2.3h3.6c.3 0 .5.2.4.5l-.2.7c-.1.2-.3.4-.6.4H3c-.3 0-.5-.2-.4-.5l.3-.7c.1-.2.3-.4.6-.4zm9.9 2.6c-2.6 0-4.5-1.7-4.5-4.1 0-2.7 2-4.7 4.9-4.7 1.7 0 3 .7 3.8 1.9.2.3.1.6-.2.8l-1.3.7c-.3.2-.6.1-.8-.2-.4-.6-1-.9-1.7-.9-1.4 0-2.4 1.1-2.4 2.5 0 1.4.9 2.3 2.2 2.3 1.1 0 1.8-.5 2-1.3h-1.8c-.3 0-.5-.2-.5-.5v-1c0-.3.2-.5.5-.5h3.7c.3 0 .5.2.5.5v.5c0 2.7-1.8 4.5-4.4 4.5zm6.6 0c-2.4 0-4.1-1.7-4.1-4.1 0-2.4 1.7-4.1 4.1-4.1s4.1 1.7 4.1 4.1c0 2.4-1.7 4.1-4.1 4.1zm0-2.2c1 0 1.7-.8 1.7-1.9s-.7-1.9-1.7-1.9-1.7.8-1.7 1.9.7 1.9 1.7 1.9z"/>',
  Rust:
    '<circle cx="12" cy="12" r="8.2" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="2.2 1.8"/><circle cx="12" cy="12" r="5.3" fill="none" stroke="#ffffff" stroke-width="1.4"/><path fill="#ffffff" d="M8.8 15.2v-6h3.5c1.3 0 2.1.7 2.1 1.8 0 .8-.5 1.4-1.2 1.6l1.4 2.6h-1.6l-1.2-2.4h-1.5v2.4H8.8zm1.5-3.6h1.7c.5 0 .8-.3.8-.7 0-.5-.3-.7-.8-.7h-1.7v1.4z"/>',
  Vue:
    '<path fill="#ffffff" d="M3 4.5h3.6L12 13.8l5.4-9.3H21L12 20 3 4.5z"/><path fill="#35495e" d="M6.6 4.5H10l2 3.5 2-3.5h3.4L12 13.8 6.6 4.5z"/>',
  Svelte:
    '<path fill="#ffffff" d="M17.9 4.2c-1.4-2-4.2-2.6-6.3-1.3L7.2 5.7c-1.4.9-2.2 2.5-2 4.2.1.7.4 1.3.8 1.9-.4.6-.6 1.3-.5 2.1.1 1.2.8 2.3 1.9 2.9 1.4 2 4.2 2.6 6.3 1.3l4.4-2.8c1.4-.9 2.2-2.5 2-4.2-.1-.7-.4-1.3-.8-1.9.4-.6.6-1.3.5-2.1-.1-1.2-.8-2.3-1.9-2.9zm-2.5 11.1l-4.4 2.8c-1 .6-2.4.3-3-.7-.2-.4-.3-.8-.2-1.2l.1-.5.4.3c.9.6 1.9 1 3 1.1l.3.1v.3c0 .3.2.6.5.7.3.1.7 0 .9-.2l3.8-2.4c.5-.3.8-.9.7-1.5-.1-.4-.3-.8-.7-1l-2.8-1.6c-1.1-.6-1.9-1.7-2-3-.1-1.3.5-2.6 1.6-3.3l4.4-2.8c1-.6 2.4-.3 3 .7.2.4.3.8.2 1.2l-.1.5-.4-.3c-.9-.6-1.9-1-3-1.1l-.3-.1v-.3c0-.3-.2-.6-.5-.7-.3-.1-.7 0-.9.2L9.2 9.4c-.5.3-.8.9-.7 1.5.1.4.3.8.7 1l2.8 1.6c1.1.6 1.9 1.7 2 3 .1 1.3-.5 2.6-1.6 3.3z"/>',
  'Jupyter Notebook':
    '<ellipse cx="12" cy="12" rx="8.2" ry="3.2" fill="none" stroke="#ffffff" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="8.2" ry="3.2" fill="none" stroke="#ffffff" stroke-width="1.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="8.2" ry="3.2" fill="none" stroke="#ffffff" stroke-width="1.6" transform="rotate(-60 12 12)"/><circle cx="17.6" cy="5.8" r="1.4" fill="#ffffff"/><circle cx="6.2" cy="17.8" r="1.2" fill="#ffffff"/>',
  Dockerfile:
    '<path fill="#ffffff" d="M13.5 9.5h2v-2h-2v2zm-2.6 0h2v-2h-2v2zm-2.6 0h2v-2h-2v2zm-2.6 0h2v-2h-2v2zm5.2-2.6h2v-2h-2v2zm-2.6 0h2v-2h-2v2zm11.2 3.3c-.6-.4-1.5-.5-2.3-.3-.2-1-.9-1.8-1.8-2.3l-.4-.2-.2.4c-.4.8-.5 2-.1 2.9-.4.2-.9.4-1.6.4H3.4l-.1.6c-.2 1.8.3 3.7 1.6 4.9 1.2 1.2 3 1.7 5.2 1.7 4.4 0 7.7-2 9.2-5.7.7 0 2.2 0 3-1.4l.2-.3-.4-.3z"/>',
  SCSS:
    '<circle cx="12" cy="12" r="8.8" fill="none" stroke="#ffffff" stroke-width="1.5"/><path fill="#ffffff" d="M10.4 15.6c-1.4 0-2.5-.6-2.9-1.6l1.1-.6c.3.6.9.9 1.8.9.9 0 1.4-.4 1.4-.9 0-.6-.5-.8-1.6-1.2-1.4-.5-2.4-1.1-2.4-2.4 0-1.3 1.1-2.2 2.6-2.2 1.2 0 2.1.5 2.6 1.4l-1.1.6c-.3-.5-.8-.8-1.5-.8-.7 0-1.2.3-1.2.8 0 .5.4.7 1.5 1.1 1.5.5 2.5 1.1 2.5 2.5 0 1.4-1.1 2.4-2.8 2.4z"/>',
  Makefile:
    '<path fill="#ffffff" d="M12 3.2l1.6 1.5 2.2-.3.7 2.1 2.1.8-.3 2.2 1.5 1.6-1.5 1.6.3 2.2-2.1.8-.7 2.1-2.2-.3L12 20.8l-1.6-1.5-2.2.3-.7-2.1-2.1-.8.3-2.2L4.2 12l1.5-1.6-.3-2.2 2.1-.8.7-2.1 2.2.3L12 3.2zm0 5.1a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z"/>',
  CMake:
    '<path fill="#ffffff" d="M12 3L3.5 19.5l8.1-6.9L12 3z"/><path fill="#cbd5e1" d="M12 3l1.3 11.4 7.2 5.1L12 3z"/><path fill="#94a3b8" d="M3.5 19.5h17l-8.4-5.2-8.6 5.2z"/>',
};

const fallbackIcon = (name) => {
  const clean = name.replace(/[^a-zA-Z0-9+#]/g, '');
  const abbr = esc((clean || name).slice(0, 3).toUpperCase());
  const fontSize = abbr.length >= 3 ? 7.4 : 9.2;
  return `<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.9"/><text x="12" y="14.7" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="${fontSize}" font-weight="800" fill="#ffffff">${abbr}</text>`;
};

/**
 * Fetches live user profile, contribution totals, and public repositories
 * via the GitHub GraphQL API.
 */
async function fetchGitHubData() {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        login
        bio
        avatarUrl(size: 256)
        followers { totalCount }
        contributionsCollection {
          contributionCalendar { totalContributions }
        }
        repositories(
          first: 100
          ownerAffiliations: OWNER
          isFork: false
          privacy: PUBLIC
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          totalCount
          nodes {
            name
            stargazerCount
            pushedAt
            primaryLanguage { name color }
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'MauricioGM1807-profile-svg-generator',
    },
    bo16D6-B1CAdy: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  const json = await res.json();
  if (!res.ok || json.errors || !json.data?.user) {
    throw new Error(`GitHub GraphQL API error: ${JSON.stringify(json.errors || res.statusText)}`);
  }
  return json.data.user;
}

/**
 * Downloads the user's GitHub avatar and converts it to a Base64 data URI.
 */
async function fetchAvatarBase64(url) {
  if (!url) return '';
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const contentType = res.headers.get('content-type') || 'image/png';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  }
}

/**
 * Aggregates real language bytes, primary-language repo counts, stars,
 * and recently pushed repositories from the GraphQL response.
 */
export function computeStats(user) {
  const repos = user.repositories?.nodes || [];
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const langMap = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      const color = edge.node.color || '#64748b';
      const prev = langMap.get(name) || { name, color, size: 0, repos: 0 };
      prev.size += edge.size || 0;
      langMap.set(name, prev);
    }
    const primary = repo.primaryLanguage?.name;
    if (primary) {
      if (!langMap.has(primary)) {
        langMap.set(primary, {
          name: primary,
          color: repo.primaryLanguage.color || '#64748b',
          size: 0,
          repos: 0,
        });
      }
      langMap.get(primary).repos += 1;
    }
  }

  const totalBytes = [...langMap.values()].reduce((acc, l) => acc + l.size, 0) || 1;
  const languages = [...langMap.values()]
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size)
    .slice(0, 7)
    .map((l) => {
      const rawPct = (l.size / totalBytes) * 100;
      const pctLabel = rawPct < 1 ? '<1%' : `${Math.round(rawPct)}%`;
      return {
        ...l,
        rawPct,
        pctLabel,
      };
    });

  const recentRepos = repos.slice(0, 3).map((r) => r.name);

  return {
    name: user.name || user.login,
    login: user.login,
    bio: (user.bio || 'On the public internet').trim(),
    repoCount: user.repositories?.totalCount ?? repos.length,
    totalStars,
    contributions: user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
    followers: user.followers?.totalCount ?? 0,
    languages,
    recentRepos,
  };
}

/**
 * Deterministic PRNG so star positions stay stable across scheduled builds.
 */
function mulberry32(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Wraps a short text string cleanly without exceeding maxLines.
 */
function wrapText(text, maxChars, maxLines = 2) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (usedWords < words.length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] =
      last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`;
  }
  return lines;
}

/**
 * Generates the HUD / Hologram Living Identity SVG.
 */
export function generateLivingIdentitySVG(stats, avatarDataUri) {
  const W = 900;
  const H = 470;
  const hudCx = 688;
  const hudCy = 204;

  // Split name into 1-2 lines and adjust font size if unusually long
  const nameParts = stats.name.trim().split(/\s+/);
  const splitIdx = nameParts.length > 1 ? Math.ceil(nameParts.length / 2) : 1;
  const line1 = nameParts.slice(0, splitIdx).join(' ');
  const line2 = nameParts.slice(splitIdx).join(' ');
  const longestLen = Math.max(line1.length, line2.length);
  const nameFontSize = longestLen > 12 ? Math.max(36, Math.round(54 * (12 / longestLen))) : 54;
  const line1Y = line2 ? 168 : 196;
  const line2Y = line1Y + Math.round(nameFontSize * 1.15);

  const topLangs = stats.languages.slice(0, 3).map((l) => l.name).join('  /  ') || 'Developer';
  const topLangs = stats.languages.slice(0, 3).map((l) => l.name).join('  /  ') || 'Software Engineering';
  const bioLines = wrapText(stats.bio, 54, 2);

  const metricItems = [
    { label: 'REPOSITORIES', value: stats.repoCount, x: 48, dotX: 222 },
    { label: 'STARS', value: stats.totalStars, x: 258, dotX: 432 },
    { label: 'CONTRIBUTIONS', value: stats.contributions, x: 468, dotX: 642 },
    { label: 'FOLLOWERS', value: stats.followers, x: 678, dotX: 852 },
  ];

  const metricsMarkup = metricItems
    .map(
      (m) => `
      <text x="${m.x}" y="398" class="mono" font-size="10.5" fill="#64748b" letter-spacing="2.1">${m.label}</text>
      <text x="${m.x}" y="434" class="sans" font-size="30" font-weight="500" fill="#f1f5f9">${esc(m.value)}</text>
      <circle cx="${m.dotX}" cy="394" r="2.8" fill="#3b82f6"/>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Living Identity for ${esc(stats.name)}">
  <defs>
    <linearGradient id="idBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050914"/>
      <stop offset="55%" stop-color="#060b18"/>
      <stop offset="100%" stop-color="#080e1f"/>
    </linearGradient>

    <radialGradient id="hudAura" cx="76%" cy="44%" r="36%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#818cf8" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#050914" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="avatarCoreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.14"/>
      <stop offset="68%" stop-color="#3b82f6" stop-opacity="0.04"/>
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.16"/>
      <stop offset="70%" stop-color="#3b82f6" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#050914" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="dividerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1e293b" stop-opacity="0.35"/>
      <stop offset="15%" stop-color="#334155" stop-opacity="0.85"/>
      <stop offset="85%" stop-color="#334155" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#1e293b" stop-opacity="0.35"/>
    </linearGradient>

    <pattern id="fineGrid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#1e293b" stroke-width="0.6" stroke-opacity="0.34"/>
    </pattern>

    <!-- Halftone dot-matrix fill for typography -->
    <pattern id="nameDots" width="4" height="4" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.25" fill="#cbd5e1"/>
    </pattern>

    <!-- Holographic halftone dot mask for the floating avatar -->
    <pattern id="holoDotPattern" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
      <circle cx="1.75" cy="1.75" r="1.2" fill="#ffffff"/>
      <rect width="4" height="4" fill="#0f172a" fill-opacity="0.35"/>
      <circle cx="2" cy="2" r="1.28" fill="#dbeafe"/>
    </pattern>

    <!-- Holographic halftone dot mask for the avatar -->
    <pattern id="holoDotPattern" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
      <rect width="3.5" height="3.5" fill="#1e293b"/>
      <circle cx="1.75" cy="1.75" r="1.28" fill="#ffffff"/>
    </pattern>

    <mask id="holoAvatarMask">
      <rect x="${hudCx - 90}" y="${hudCy - 90}" width="180" height="180" fill="url(#holoDotPattern)"/>
    </mask>

    <clipPath id="idClip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/>
    </clipPath>
    <clipPath id="hudAvatarClip">
      <circle cx="${hudCx}" cy="${hudCy}" r="88"/>
      <circle cx="${hudCx}" cy="${hudCy}" r="86"/>
    </clipPath>
  </defs>

  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
    .sans { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-variant-numeric: tabular-nums; }
    .ring-cw { transform-origin: ${hudCx}px ${hudCy}px; animation: cw 38s linear infinite; }
    .ring-ccw { transform-origin: ${hudCx}px ${hudCy}px; animation: ccw 24s linear infinite; }
    .holo-pulse { animation: holoPulse 6s ease-in-out infinite; }
    @keyframes cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes holoPulse { 0%, 100% { opacity: 0.88; } 50% { opacity: 1; } }
    .ring-ticks { transform-origin: ${hudCx}px ${hudCy}px; animation: cw 60s linear infinite; }
    .status-pulse { animation: statusPulse 2.8s ease-in-out infinite; }
    .scan-bar { animation: scanMove 5.5s ease-in-out infinite; }
    @keyframes cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes statusPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
    @keyframes scanMove {
      0%, 100% { transform: translateY(-76px); opacity: 0.15; }
      50% { transform: translateY(76px); opacity: 0.55; }
    }
  </style>

  <g clip-path="url(#idClip)">
    <rect width="${W}" height="${H}" fill="url(#idBg)"/>
    <rect width="${W}" height="${H}" fill="url(#fineGrid)"/>
    <rect width="${W}" height="${H}" fill="url(#hudAura)"/>

    <!-- Header bar -->
    <text x="48" y="44" class="mono" font-size="11.5" fill="#64748b" letter-spacing="2.6">LIVING IDENTITY</text>
    <!-- Corner HUD registration brackets -->
    <g fill="none" stroke="#1e3a5f" stroke-width="1.2" stroke-opacity="0.75">
      <path d="M 18 30 L 18 18 L 30 18"/>
      <path d="M ${W - 30} 18 L ${W - 18} 18 L ${W - 18} 30"/>
      <path d="M 18 ${H - 30} L 18 ${H - 18} L 30 ${H - 18}"/>
      <path d="M ${W - 30} ${H - 18} L ${W - 18} ${H - 18} L ${W - 18} ${H - 30}"/>
    </g>

    <!-- Header bar -->
    <circle class="status-pulse" cx="48" cy="40" r="3" fill="#38bdf8"/>
    <text x="60" y="44" class="mono" font-size="11.5" fill="#64748b" letter-spacing="2.6">LIVING IDENTITY</text>
    <text x="852" y="44" text-anchor="end" class="mono" font-size="11.5" fill="#64748b" letter-spacing="1.2">@${esc(stats.login)}</text>

    <!-- Left Identity Block -->
    <text x="48" y="108" class="mono" font-size="12" fill="#3b82f6" letter-spacing="3.2">HELLO, WORLD. I'M</text>

    <text x="46" y="${line1Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots)" stroke="#94a3b8" stroke-width="0.7" letter-spacing="1">${esc(line1)}</text>
    ${
      line2
        ? `<text x="46" y="${line2Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots)" stroke="#94a3b8" stroke-width="0.7" letter-spacing="1">${esc(line2)}</text>`
    <!-- Subtle ambient text glow + dot-matrix name -->
    <text x="46" y="${line1Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="none" stroke="#3b82f6" stroke-opacity="0.22" stroke-width="3.2" letter-spacing="1">${esc(line1)}</text>
    <text x="46" y="${line1Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots)" stroke="#94a3b8" stroke-width="0.95" letter-spacing="1">${esc(line1)}</text>
    ${
      line2
        ? `<text x="46" y="${line2Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="none" stroke="#3b82f6" stroke-opacity="0.22" stroke-width="3.2" letter-spacing="1">${esc(line2)}</text>
    <text x="46" y="${line2Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots)" stroke="#94a3b8" stroke-width="0.95" letter-spacing="1">${esc(line2)}</text>`
        : ''
    }

    <!-- Real top languages & bio -->
    <text x="48" y="294" class="mono" font-size="16.5" fill="#e2e8f0" letter-spacing="0.4">${esc(topLangs)}</text>
    ${bioLines
      .map(
        (line, idx) =>
          `<text x="48" y="${322 + idx * 19}" class="mono" font-size="12.5" fill="#64748b">${esc(line)}</text>`
      )
      .join('')}

    <!-- Right HUD Orbital Hologram (floating halftone avatar inside open rings) -->
    <circle cx="${hudCx}" cy="${hudCy}" r="144" fill="url(#avatarCoreGlow)"/>
    <circle class="ring-cw" cx="${hudCx}" cy="${hudCy}" r="144" fill="none" stroke="#3b82f6" stroke-width="1" stroke-opacity="0.32" stroke-dasharray="64 20 12 24 88 26"/>
    <circle class="ring-ccw" cx="${hudCx}" cy="${hudCy}" r="127" fill="none" stroke="#818cf8" stroke-width="1.3" stroke-opacity="0.52" stroke-dasharray="48 52 22 38"/>

    <g class="holo-pulse" clip-path="url(#hudAvatarClip)" style="mix-blend-mode: screen;">
      ${
        avatarDataUri
          ? `<image href="${avatarDataUri}" x="${hudCx - 88}" y="${hudCy - 88}" width="176" height="176" preserveAspectRatio="xMidYMid slice" mask="url(#holoAvatarMask)" opacity="0.95"/>`
          : `<text x="${hudCx}" y="${hudCy + 14}" text-anchor="middle" class="mono" font-size="38" font-weight="800" fill="#93c5fd">${esc(stats.login.slice(0, 3).toUpperCase())}</text>`
      }
    </g>
    <!-- Right HUD Orbital Hologram -->
    <circle cx="${hudCx}" cy="${hudCy}" r="144" fill="url(#avatarCoreGlow)"/>

    <!-- Cardinal crosshair ticks -->
    <g stroke="#3b82f6" stroke-opacity="0.4" stroke-width="1">
      <line x1="${hudCx}" y1="${hudCy - 156}" x2="${hudCx}" y2="${hudCy - 148}"/>
      <line x1="${hudCx}" y1="${hudCy + 148}" x2="${hudCx}" y2="${hudCy + 156}"/>
      <line x1="${hudCx - 156}" y1="${hudCy}" x2="${hudCx - 148}" y2="${hudCy}"/>
      <line x1="${hudCx + 148}" y1="${hudCy}" x2="${hudCx + 156}" y2="${hudCy}"/>
    </g>

    <!-- Rotating orbital rings -->
    <g class="ring-cw">
      <circle cx="${hudCx}" cy="${hudCy}" r="144" fill="none" stroke="#3b82f6" stroke-width="1" stroke-opacity="0.35" stroke-dasharray="64 20 12 24 88 26"/>
      <circle cx="${hudCx}" cy="${hudCy - 144}" r="2.2" fill="#38bdf8" opacity="0.85"/>
    </g>
    <g class="ring-ccw">
      <circle cx="${hudCx}" cy="${hudCy}" r="127" fill="none" stroke="#818cf8" stroke-width="1.35" stroke-opacity="0.55" stroke-dasharray="48 52 22 38"/>
      <circle cx="${hudCx + 127}" cy="${hudCy}" r="2" fill="#818cf8" opacity="0.9"/>
    </g>
    <circle class="ring-ticks" cx="${hudCx}" cy="${hudCy}" r="108" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.22" stroke-dasharray="2 12"/>

    <!-- Center avatar disc with dot-matrix hologram mask + scanline -->
    <circle cx="${hudCx}" cy="${hudCy}" r="91" fill="#060b18" stroke="#1e3a5f" stroke-width="1.2"/>
    <g clip-path="url(#hudAvatarClip)">
      <rect x="${hudCx - 90}" y="${hudCy - 90}" width="180" height="180" fill="#060b18"/>
      ${
        avatarDataUri
          ? `<image href="${avatarDataUri}" x="${hudCx - 86}" y="${hudCy - 86}" width="172" height="172" preserveAspectRatio="xMidYMid slice" mask="url(#holoAvatarMask)" opacity="0.94"/>`
          : `<text x="${hudCx}" y="${hudCy + 14}" text-anchor="middle" class="mono" font-size="38" font-weight="800" fill="#93c5fd">${esc(stats.login.slice(0, 3).toUpperCase())}</text>`
      }
      <rect x="${hudCx - 88}" y="${hudCy - 88}" width="176" height="176" fill="#38bdf8" fill-opacity="0.06"/>
      <rect class="scan-bar" x="${hudCx - 90}" y="${hudCy - 14}" width="180" height="28" fill="url(#scanSweep)"/>
    </g>
    <circle cx="${hudCx}" cy="${hudCy}" r="86" fill="none" stroke="#3b82f6" stroke-width="1" stroke-opacity="0.35"/>

    <!-- Divider and Real GraphQL Metrics -->
    <line x1="48" y1="364" x2="852" y2="364" stroke="url(#dividerGrad)" stroke-width="1"/>
    ${metricsMarkup}
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="none" stroke="#172540" stroke-width="1.2"/>
</svg>`;
}

/**
 * Generates the Dynamic Orbital Solar System SVG.
 */
export function generateSolarSystemSVG(stats, avatarDataUri) {
  const W = 900;
  const H = 520;
  const cx = 450;
  const cy = 274;
  const rand = mulberry32(1807);

  // Deterministic starfield with subtle CSS twinkle on selected stars
  let stars = '';
  for (let i = 0; i < 110; i++) {
    const x = Math.round(rand() * (W - 28) + 14);
    const y = Math.round(rand() * (H - 28) + 14);
    const r = (rand() * 1.15 + 0.35).toFixed(2);
    const op = (rand() * 0.55 + 0.14).toFixed(2);
    const cls = i % 6 === 0 ? ' class="twk"' : i % 11 === 0 ? ' class="twk-slow"' : '';
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2e8f0" opacity="${op}"${cls}/>`;
  }

  const count = stats.languages.length;
  const minRx = 122;
  const maxRx = count <= 4 ? 320 : 368;
  const stepRx = count > 1 ? (maxRx - minRx) / (count - 1) : 0;

  let orbitRings = '';
  let planets = '';
  let planetGrads = '';
  let orbitKeyframes = '';

  stats.languages.forEach((lang, i) => {
    const rx = Math.round(minRx + i * stepRx);
    const ry = Math.round(rx * 0.45);
    const radius = Math.max(15, Math.min(25, Math.round(14 + lang.rawPct * 0.28)));
    const dur = 28 + i * 11;

    // Distribute starting angles across all 4 quadrants using the golden angle
    // so planets never cluster or overlap at t=0.
    const theta0 = i * 2.399963 + 0.72;
    const steps = 36;
    const kfFrames = [];
    for (let s = 0; s <= steps; s++) {
      const pct = ((s / steps) * 100).toFixed(2).replace(/\.00$/, '');
      const angle = theta0 + (s / steps) * 2 * Math.PI;
      const px = (cx + rx * Math.cos(angle)).toFixed(1);
      const py = (cy + ry * Math.sin(angle)).toFixed(1);
      kfFrames.push(`${pct}% { transform: translate(${px}px, ${py}px); }`);
    }
    orbitKeyframes += `
    .planet-${i} { animation: orbit-${i} ${dur}s linear infinite; }
    @keyframes orbit-${i} { ${kfFrames.join(' ')} }`;

    const x0 = (cx + rx * Math.cos(theta0)).toFixed(1);
    const y0 = (cy + ry * Math.sin(theta0)).toFixed(1);
    const gradId = `pg-${i}`;

    planetGrads += `
    <radialGradient id="${gradId}" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="42%" stop-color="${esc(lang.color)}" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#04070e" stop-opacity="0.72"/>
    </radialGradient>`;

    orbitRings += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#94a3b8" stroke-width="0.9" stroke-opacity="0.17" stroke-dasharray="2.5 5.5"/>`;

    const icon = LANG_ICONS[lang.name] || fallbackIcon(lang.name);
    const iconBox = radius * 1.18;
    const iconScale = iconBox / 24;
    const iconOffset = -iconBox / 2;

    // Moons representing repositories whose primaryLanguage is this language
    let moons = '';
    const moonCount = Math.min(lang.repos, 4);
    if (moonCount > 0) {
      const moonOrbitR = radius + 8;
      let moonDots = '';
      for (let m = 0; m < moonCount; m++) {
        const angle = (m * (2 * Math.PI)) / moonCount + 0.65;
        const mx = (moonOrbitR * Math.cos(angle)).toFixed(1);
        const my = (moonOrbitR * Math.sin(angle)).toFixed(1);
        moonDots += `<circle cx="${mx}" cy="${my}" r="2.1" fill="#e2e8f0" opacity="0.9"/>`;
        moonDots += `<circle cx="${mx}" cy="${my}" r="2.2" fill="#e2e8f0" opacity="0.92"/>`;
      }
      const moonDur = 9 + i * 2;
      moons = `
        <g style="animation: moonSpin ${moonDur}s linear infinite;">
          <circle r="${moonOrbitR}" fill="none" stroke="#cbd5e1" stroke-width="0.5" stroke-opacity="0.16" stroke-dasharray="1.5 3"/>
          ${moonDots}
        </g>`;
    }

    planets += `
      <g class="planet-${i}" transform="translate(${x0}, ${y0})">
        <circle r="${radius}" fill="${esc(lang.color)}"/>
        <circle r="${radius}" fill="url(#${gradId})"/>
        <circle r="${radius}" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="0.7"/>
        <g transform="translate(${iconOffset.toFixed(2)}, ${iconOffset.toFixed(2)}) scale(${iconScale.toFixed(3)})">
          ${icon}
        </g>
        ${moons}
        <text y="${radius + 16}" text-anchor="middle" class="mono" font-size="11.5" fill="#cbd5e1">${esc(lang.name)} ${esc(lang.pctLabel)}</text>
      </g>`;
  });

  // Comets representing the most recently pushed public repositories
  const cometSlots = [
    { x1: 310, y1: 96, x2: 396, y2: 118, tx: 406, ty: 115, anchor: 'start', cls: 'comet-0' },
    { x1: 28, y1: 150, x2: 78, y2: 164, tx: 88, ty: 160, anchor: 'start', cls: 'comet-1' },
    { x1: 632, y1: 82, x2: 706, y2: 102, tx: 716, ty: 99, anchor: 'start', cls: 'comet-2' },
  ];

  let comets = '';
  stats.recentRepos.forEach((repoName, idx) => {
    const slot = cometSlots[idx];
    if (!slot) return;
    const maxLen = idx === 2 ? 15 : 22;
    const label = repoName.length > maxLen ? `${repoName.slice(0, maxLen - 2)}...` : repoName;
    comets += `
      <g class="${slot.cls}">
        <line x1="${slot.x1}" y1="${slot.y1}" x2="${slot.x2}" y2="${slot.y2}" stroke="url(#cometTail)" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="${slot.x2}" cy="${slot.y2}" r="3.1" fill="#ffffff"/>
        <line x1="${slot.x1}" y1="${slot.y1}" x2="${slot.x2}" y2="${slot.y2}" stroke="url(#cometTail)" stroke-width="2" stroke-linecap="round"/>
        <circle cx="${slot.x2}" cy="${slot.y2}" r="3.4" fill="#ffffff"/>
        <circle cx="${slot.x2}" cy="${slot.y2}" r="7" fill="#ffffff" fill-opacity="0.16"/>
        <text x="${slot.tx}" y="${slot.ty}" text-anchor="${slot.anchor}" class="mono" font-size="11.5" fill="#cbd5e1">${esc(label)}</text>
      </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Solar System Language Map for @${esc(stats.login)}">
  <defs>
    <radialGradient id="bgSpace" cx="50%" cy="52%" r="68%">
      <stop offset="0%" stop-color="#0b1122"/>
      <stop offset="65%" stop-color="#060913"/>
      <stop offset="100%" stop-color="#04060c"/>
    </radialGradient>

    <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.44"/>
      <stop offset="42%" stop-color="#d97706" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#05070d" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="cometTail" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.88"/>
    </linearGradient>

    <clipPath id="cardRound">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/>
    </clipPath>
    <clipPath id="sunAvatar">
      <circle cx="${cx}" cy="${cy}" r="35"/>
    </clipPath>
    ${planetGrads}
  </defs>

  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
    .twk { animation: twinkle 4.2s ease-in-out infinite; }
    .twk-slow { animation: twinkle 6.5s ease-in-out 1.4s infinite; }
    .sun-glow { transform-origin: ${cx}px ${cy}px; animation: sunPulse 5.5s ease-in-out infinite; }
    .comet-0 { animation: driftA 7.5s ease-in-out infinite alternate; }
    .comet-1 { animation: driftB 9.2s ease-in-out infinite alternate; }
    .comet-2 { animation: driftA 8.4s ease-in-out 1.2s infinite alternate-reverse; }
    @keyframes twinkle { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.92; } }
    @keyframes sunPulse { 0%, 100% { opacity: 0.85; transform: scale(0.98); } 50% { opacity: 1; transform: scale(1.03); } }
    @keyframes driftA { from { transform: translate(0px, 0px); } to { transform: translate(11px, 3px); } }
    @keyframes driftB { from { transform: translate(-4px, -1px); } to { transform: translate(9px, 3px); } }
    @keyframes moonSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    ${orbitKeyframes}
  </style>

  <g clip-path="url(#cardRound)">
    <rect width="${W}" height="${H}" fill="url(#bgSpace)"/>
    ${stars}

    <text x="34" y="42" class="mono" font-size="13" fill="#cbd5e1" letter-spacing="2.4">SOLAR SYSTEM · @${esc(stats.login.toUpperCase())}</text>

    ${orbitRings}

    <!-- Central Sun (User Avatar) -->
    <circle class="sun-glow" cx="${cx}" cy="${cy}" r="114" fill="url(#sunHalo)"/>
    <circle cx="${cx}" cy="${cy}" r="38" fill="#070a12" stroke="#facc15" stroke-width="2.6"/>
    ${
      avatarDataUri
        ? `<image href="${avatarDataUri}" x="${cx - 35}" y="${cy - 35}" width="70" height="70" clip-path="url(#sunAvatar)" preserveAspectRatio="xMidYMid slice"/>`
        : `<text x="${cx}" y="${cy + 7}" text-anchor="middle" class="mono" font-size="20" font-weight="800" fill="#facc15">${esc(stats.login.slice(0, 3).toUpperCase())}</text>`
    }

    ${planets}
    ${comets}

    <text x="${W - 34}" y="${H - 22}" text-anchor="end" class="mono" font-size="11" fill="#64748b">planets = languages · moons = repos · comets = recent pushes</text>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="none" stroke="#1e293b" stroke-width="1"/>
</svg>`;
}

async function main() {
  if (!USERNAME || !TOKEN) {
    throw new Error('Missing GITHUB_USER or GITHUB_TOKEN environment variables.');
  }

  const user = await fetchGitHubData();
  const stats = computeStats(user);
  const avatarDataUri = await fetchAvatarBase64(user.avatarUrl);

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(
    path.join(OUT_DIR, 'living-identity.svg'),
    generateLivingIdentitySVG(stats, avatarDataUri),
    'utf8'
  );
  await fs.writeFile(
    path.join(OUT_DIR, 'solar-system.svg'),
    generateSolarSystemSVG(stats, avatarDataUri),
    'utf8'
  );

  console.log('Generated dynamic profile SVGs in dist/:', {
    login: stats.login,
    repos: stats.repoCount,
    stars: stats.totalStars,
    contributions: stats.contributions,
    followers: stats.followers,
    languages: stats.languages.map((l) => `${l.name} ${l.pctLabel}`),
    recentRepos: stats.recentRepos,
  });
}

// Run only when executed directly as CLI entrypoint
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
