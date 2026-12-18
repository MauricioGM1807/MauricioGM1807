import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USERNAME = process.env.GITHUB_USER || process.env.GITHUB_REPOSITORY_OWNER || '';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT_DIR = path.resolve('dist');
const USER_AGENT = `${USERNAME || 'github'}-profile-svg-generator`;

function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const GITHUB_LANG_COLORS = {
  Python: '#3572A5',
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#663399',
  PHP: '#4F5D95',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Java: '#b07219',
  Shell: '#89e051',
  Go: '#00ADD8',
  Rust: '#dea584',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  'Jupyter Notebook': '#DA5B0B',
  Dockerfile: '#384d54',
  SCSS: '#c6538c',
  Makefile: '#427819',
  CMake: '#DA3434',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Dart: '#00B4AB',
  Ruby: '#701516',
  Assembly: '#6E4C13',
  Astro: '#ff5a03',
  MDX: '#fcb32c',
  Lua: '#000080',
  Elixir: '#6e4a7e',
  Scala: '#c22d40',
  R: '#198CE7',
  Solidity: '#AA6746',
  HCL: '#844FBA',
  Zig: '#ec915c',
  PowerShell: '#012456',
  'Next.js': '#111827',
  'Node.js': '#339933',
  MySQL: '#00758F',
  Arduino: '#00979D',
  ESP32: '#E7352C',
  STM32: '#034EA2',
  'PCB Design': '#059669',
  FPGA: '#4F46E5',
  Linux: '#334155',
  Git: '#F05032',
  GitHub: '#24292F',
  React: '#0891B2',
  Docker: '#2496ED',
};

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
  'Node.js':
    '<path fill="#ffffff" d="M12 2.2l8.5 4.9v9.8L12 21.8l-8.5-4.9V7.1L12 2.2z"/><path fill="#2d7a2d" d="M12 4.3l6.7 3.85v7.7L12 19.7l-6.7-3.85v-7.7L12 4.3z"/><text x="12" y="14.7" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="7.4" font-weight="800" fill="#ffffff">JS</text>',
  'Next.js':
    '<circle cx="12" cy="12" r="9.2" fill="#090d16" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1"/><path fill="#ffffff" d="M8.8 16.4V7.6h1.5l6.1 8-.9 1.1-5.2-6.8v6.5H8.8zm4.8-8.8H15v4.9l-1.4-1.8V7.6z"/>',
  MySQL:
    '<ellipse cx="12" cy="7" rx="6.8" ry="2.5" fill="none" stroke="#ffffff" stroke-width="1.6"/><path fill="none" stroke="#ffffff" stroke-width="1.6" d="M5.2 7v10c0 1.4 3 2.5 6.8 2.5s6.8-1.1 6.8-2.5V7"/><path fill="none" stroke="#ffffff" stroke-width="1.4" d="M5.2 12c0 1.4 3 2.5 6.8 2.5s6.8-1.1 6.8-2.5"/><text x="12" y="17.8" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5" font-weight="800" fill="#38bdf8">SQL</text>',
  Arduino:
    '<path fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" d="M7.6 8.6a3.4 3.4 0 1 0 0 6.8c2.2 0 3.2-2.2 4.4-3.4 1.2-1.2 2.2-3.4 4.4-3.4a3.4 3.4 0 1 1 0 6.8c-2.2 0-3.2-2.2-4.4-3.4-1.2-1.2-2.2-3.4-4.4-3.4z"/><path stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" d="M6.3 12h2.6M15.1 12h2.6M16.4 10.7v2.6"/>',
  ESP32:
    '<rect x="6" y="8" width="12" height="10" rx="1.8" fill="none" stroke="#ffffff" stroke-width="1.6"/><path stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" d="M8.5 18v2.2M12 18v2.2M15.5 18v2.2M3.8 11h2.2M3.8 14.5h2.2M18 11h2.2M18 14.5h2.2M8.8 5.6a4.8 4.8 0 0 1 6.4 0M10.4 7.2a2.4 2.4 0 0 1 3.2 0"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5.4" font-weight="800" fill="#ffffff">ESP</text>',
  STM32:
    '<rect x="6.5" y="6.5" width="11" height="11" rx="1.6" fill="none" stroke="#ffffff" stroke-width="1.6"/><path stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" d="M9 3.5v3M12 3.5v3M15 3.5v3M9 17.5v3M12 17.5v3M15 17.5v3M3.5 9h3M3.5 12h3M3.5 15h3M17.5 9h3M17.5 12h3M17.5 15h3"/><text x="12" y="14" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5.6" font-weight="800" fill="#ffffff">ST</text>',
  'PCB Design':
    '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="none" stroke="#ffffff" stroke-width="1.5"/><path fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.5h3l2 2h4M7.5 15.5h5l2-2h2"/><circle cx="7.5" cy="8.5" r="1.4" fill="#ffffff"/><circle cx="16.5" cy="10.5" r="1.4" fill="#ffffff"/><circle cx="7.5" cy="15.5" r="1.4" fill="#ffffff"/><circle cx="16.5" cy="13.5" r="1.4" fill="#ffffff"/>',
  FPGA:
    '<rect x="4.5" y="4.5" width="6" height="6" rx="1" fill="none" stroke="#ffffff" stroke-width="1.5"/><rect x="13.5" y="4.5" width="6" height="6" rx="1" fill="none" stroke="#ffffff" stroke-width="1.5"/><rect x="4.5" y="13.5" width="6" height="6" rx="1" fill="none" stroke="#ffffff" stroke-width="1.5"/><rect x="13.5" y="13.5" width="6" height="6" rx="1" fill="none" stroke="#ffffff" stroke-width="1.5"/><path stroke="#ffffff" stroke-width="1.4" d="M10.5 7.5h3M7.5 10.5v3M16.5 10.5v3M10.5 16.5h3"/>',
  Linux:
    '<path fill="#ffffff" d="M12 3.2c-2.1 0-3.3 1.7-3.3 3.9 0 1-.2 1.9-.9 2.9-1.1 1.6-2.2 3.3-2.2 5.3 0 2 1.1 3.4 2.7 3.9.2.6.8 1 1.6 1h4.2c.8 0 1.4-.4 1.6-1 1.6-.5 2.7-1.9 2.7-3.9 0-2-1.1-3.7-2.2-5.3-.7-1-.9-1.9-.9-2.9 0-2.2-1.2-3.9-3.3-3.9z"/><circle cx="10.7" cy="6.6" r=".8" fill="#0f172a"/><circle cx="13.3" cy="6.6" r=".8" fill="#0f172a"/><path fill="#f59e0b" d="M10.5 8.1l1.5 1.2 1.5-1.2c-.9-.4-2.1-.4-3 0z"/><ellipse cx="12" cy="14.3" rx="2.7" ry="3.4" fill="#0f172a" fill-opacity="0.22"/>',
  Git:
    '<path fill="#ffffff" d="M21.1 11.1l-8.2-8.2a1.3 1.3 0 0 0-1.8 0l-1.7 1.7 2.2 2.2a1.5 1.5 0 0 1 1.9 1.9l2.1 2.1a1.5 1.5 0 1 1-.9.9l-2-2v5.2a1.5 1.5 0 1 1-1.2 0V9.5a1.5 1.5 0 0 1-.8-2L8.5 5.4l-5.6 5.6a1.3 1.3 0 0 0 0 1.8l8.2 8.2a1.3 1.3 0 0 0 1.8 0l8.2-8.2a1.3 1.3 0 0 0 0-1.7z"/>',
  GitHub:
    '<path fill="#ffffff" d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.4-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.8-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5z"/>',
};

const fallbackIcon = (name) => {
  const clean = (name || 'CODE').replace(/[^a-zA-Z0-9+#]/g, '');
  const abbr = esc((clean || name || 'COD').slice(0, 3).toUpperCase());
  const fontSize = abbr.length >= 3 ? 7.4 : 9.2;
  return `<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.9"/><text x="12" y="14.7" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="${fontSize}" font-weight="800" fill="#ffffff">${abbr}</text>`;
};

const THEMES = {
  dark: {
    textPrimary: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textMuted: '#64748b',
    accent: '#38bdf8',
    accentBlue: '#3b82f6',
    accentIndigo: '#818cf8',
    nameDotColor: '#cbd5e1',
    nameStroke: '#94a3b8',
    divider: '#334155',
    orbitStroke: '#94a3b8',
    orbitOpacity: 0.22,
    starColor: '#e2e8f0',
    cometColor: '#ffffff',
    moonColor: '#e2e8f0',
    sunRim: '#facc15',
    sunGlow: '#fbbf24',
    cardFill: '#0f172a',
    cardFillOpacity: 0.58,
    cardBorder: '#1e293b',
    cardBannerBg: '#0b1220',
    btnFill: '#0f172a',
    btnBorder: '#1e293b',
    metroStationFill: '#0d1117',
    metroPulse: '#ffffff',
    avatarBlend: 'mix-blend-mode: screen;',
    avatarBackdrop: false,
  },
  light: {
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    accent: '#0284c7',
    accentBlue: '#2563eb',
    accentIndigo: '#4f46e5',
    nameDotColor: '#1e293b',
    nameStroke: '#334155',
    divider: '#cbd5e1',
    orbitStroke: '#64748b',
    orbitOpacity: 0.28,
    starColor: '#475569',
    cometColor: '#0f172a',
    moonColor: '#334155',
    sunRim: '#eab308',
    sunGlow: '#f59e0b',
    cardFill: '#f8fafc',
    cardFillOpacity: 0.88,
    cardBorder: '#cbd5e1',
    cardBannerBg: '#e2e8f0',
    btnFill: '#f1f5f9',
    btnBorder: '#cbd5e1',
    metroStationFill: '#ffffff',
    metroPulse: '#0f172a',
    avatarBlend: '',
    avatarBackdrop: true,
  },
};

async function runGraphQL(query, variables) {
  if (!TOKEN) return null;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': USER_AGENT,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors || !json.data) {
    return { error: json.errors || res.statusText };
  }
  return { data: json.data };
}

async function fetchRestJSON(url) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': USER_AGENT,
  };
  if (TOKEN) {
    const authRes = await fetch(url, {
      headers: { ...headers, Authorization: `Bearer ${TOKEN}` },
    });
    if (authRes.ok) return authRes.json();
    if (authRes.status !== 401 && authRes.status !== 403) {
      throw new Error(`REST API ${authRes.status} for ${url}`);
    }
  }
  const pubRes = await fetch(url, { headers });
  if (!pubRes.ok) {
    throw new Error(`Public REST API ${pubRes.status} for ${url}`);
  }
  return pubRes.json();
}

async function fetchImageBase64(url) {
  if (!url) return '';
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return '';
    const contentType = res.headers.get('content-type') || 'image/png';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  }
}

async function fetchPinnedRepoPaths(login) {
  try {
    const res = await fetch(`https://github.com/${encodeURIComponent(login)}`, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const blocks = html.match(/pinned-item-list-item-content[\s\S]*?<\/li>/g) || [];
    const paths = [];
    for (const block of blocks) {
      const m = block.match(/href="\/([^/"]+\/[^/"]+)"/);
      if (m && m[1] && !paths.includes(m[1])) paths.push(m[1]);
    }
    return paths;
  } catch {
    return [];
  }
}

/**
 * Fetches custom Social Preview cover (uploaded in Repo Settings -> Social preview).
 */
async function fetchRepoCustomCover(fullName) {
  try {
    const res = await fetch(`https://github.com/${fullName}`, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return '';
    const html = await res.text();
    const m = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    if (m && m[1] && m[1].includes('repository-images.githubusercontent.com')) {
      return await fetchImageBase64(m[1]);
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Attempts to read 14-day traffic views for the profile repository using GITHUB_TOKEN.
 * Returns null if the token scope does not permit traffic endpoints.
 */
async function fetchProfileTrafficViews(login) {
  if (!TOKEN) return null;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(login)}/${encodeURIComponent(login)}/traffic/views`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${TOKEN}`,
          'User-Agent': USER_AGENT,
        },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data.count === 'number') {
      return { count: data.count, uniques: data.uniques ?? 0 };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchGitHubData() {
  const fullQuery = `
    query($login: String!) {
      user(login: $login) {
        name
        login
        bio
        avatarUrl(size: 256)
        followers { totalCount }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                contributionLevel
                date
              }
            }
          }
        }
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
              nameWithOwner
              url
              description
              stargazerCount
              forkCount
              pushedAt
              usesCustomOpenGraphImage
              openGraphImageUrl
              primaryLanguage { name color }
            }
          }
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
            nameWithOwner
            url
            description
            stargazerCount
            forkCount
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

  let user = null;
  const fullResult = await runGraphQL(fullQuery, { login: USERNAME });
  if (fullResult?.data?.user) {
    user = fullResult.data.user;
  } else {
    const contribQuery = `
      query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  contributionCount
                  contributionLevel
                  date
                }
              }
            }
          }
        }
      }
    `;
    const contribResult = await runGraphQL(contribQuery, { login: USERNAME });
    const calendar = contribResult?.data?.user?.contributionsCollection?.contributionCalendar;
    const totalContributions = calendar?.totalContributions ?? 0;
    const contributionWeeks = calendar?.weeks ?? [];

    const userRest = await fetchRestJSON(`https://api.github.com/users/${encodeURIComponent(USERNAME)}`);
    const reposRest = await fetchRestJSON(
      `https://api.github.com/users/${encodeURIComponent(USERNAME)}/repos?type=owner&sort=pushed&per_page=100`
    );

    const nonForkRepos = (Array.isArray(reposRest) ? reposRest : []).filter((r) => !r.fork && !r.private);
    const repoNodes = await Promise.all(
      nonForkRepos.map(async (repo) => {
        let langBytes = {};
        try {
          langBytes = await fetchRestJSON(repo.languages_url);
        } catch {
          langBytes = {};
        }
        const edges = Object.entries(langBytes)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([name, size]) => ({
            size,
            node: { name, color: GITHUB_LANG_COLORS[name] || '#64748b' },
          }));

        return {
          name: repo.name,
          nameWithOwner: repo.full_name,
          url: repo.html_url,
          description: repo.description || '',
          stargazerCount: repo.stargazers_count || 0,
          forkCount: repo.forks_count || 0,
          pushedAt: repo.pushed_at,
          primaryLanguage: repo.language
            ? { name: repo.language, color: GITHUB_LANG_COLORS[repo.language] || '#64748b' }
            : null,
          languages: { edges },
        };
      })
    );

    user = {
      name: userRest.name || userRest.login,
      login: userRest.login,
      bio: userRest.bio,
      avatarUrl: userRest.avatar_url,
      followers: { totalCount: userRest.followers || 0 },
      contributionsCollection: { contributionCalendar: { totalContributions, weeks: contributionWeeks } },
      repositories: { totalCount: nonForkRepos.length, nodes: repoNodes },
    };
  }

  let pinnedRepos = [];
  const gqlPinned = user.pinnedItems?.nodes?.filter((n) => n && n.name) || [];
  if (gqlPinned.length > 0) {
    pinnedRepos = await Promise.all(
      gqlPinned.slice(0, 6).map(async (repoObj) => {
        let coverDataUri = '';
        if (repoObj.usesCustomOpenGraphImage && repoObj.openGraphImageUrl) {
          coverDataUri = await fetchImageBase64(repoObj.openGraphImageUrl);
        } else {
          coverDataUri = await fetchRepoCustomCover(repoObj.nameWithOwner || `${user.login}/${repoObj.name}`);
        }
        return { ...repoObj, coverDataUri };
      })
    );
  } else {
    const pinnedPaths = await fetchPinnedRepoPaths(user.login);
    const ownedByPath = new Map(
      (user.repositories?.nodes || []).map((r) => [(r.nameWithOwner || `${user.login}/${r.name}`).toLowerCase(), r])
    );

    for (const fullName of pinnedPaths.slice(0, 6)) {
      let repoObj = ownedByPath.get(fullName.toLowerCase());
      if (!repoObj) {
        try {
          const r = await fetchRestJSON(`https://api.github.com/repos/${fullName}`);
          repoObj = {
            name: r.name,
            nameWithOwner: r.full_name,
            url: r.html_url,
            description: r.description || '',
            stargazerCount: r.stargazers_count || 0,
            forkCount: r.forks_count || 0,
            pushedAt: r.pushed_at,
            primaryLanguage: r.language
              ? { name: r.language, color: GITHUB_LANG_COLORS[r.language] || '#64748b' }
              : null,
            languages: { edges: [] },
          };
        } catch {
          continue;
        }
      }
      const coverDataUri = await fetchRepoCustomCover(repoObj.nameWithOwner || fullName);
      pinnedRepos.push({ ...repoObj, coverDataUri });
    }
  }

  const trafficViews = await fetchProfileTrafficViews(user.login);
  return { user, pinnedRepos, trafficViews };
}

export function computeStats(user, pinnedRepos = [], trafficViews = null) {
  const repos = user.repositories?.nodes || [];
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const langMap = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      const color = edge.node.color || GITHUB_LANG_COLORS[name] || '#64748b';
      const prev = langMap.get(name) || { name, color, size: 0, repos: 0, repoNames: [] };
      prev.size += edge.size || 0;
      if (!prev.repoNames.includes(repo.name)) {
        prev.repoNames.push(repo.name);
      }
      langMap.set(name, prev);
    }
    const primary = repo.primaryLanguage?.name;
    if (primary) {
      if (!langMap.has(primary)) {
        langMap.set(primary, {
          name: primary,
          color: repo.primaryLanguage.color || GITHUB_LANG_COLORS[primary] || '#64748b',
          size: 0,
          repos: 0,
          repoNames: [repo.name],
        });
      }
      langMap.get(primary).repos += 1;
    }
  }

  const totalBytes = [...langMap.values()].reduce((acc, l) => acc + l.size, 0) || 1;
  const languages = [...langMap.values()]
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size)
    .slice(0, 8)
    .map((l) => {
      const rawPct = (l.size / totalBytes) * 100;
      const pctLabel = rawPct < 1 ? '<1%' : `${Math.round(rawPct)}%`;
      return { ...l, rawPct, pctLabel };
    });

  const ownerLogin = (user.login || USERNAME || '').toLowerCase();
  const projectRepos = repos.filter((r) => (r.name || '').toLowerCase() !== ownerLogin);
  const recentRepos = (projectRepos.length > 0 ? projectRepos : repos).slice(0, 3).map((r) => r.name);

  // Prefer non-profile project repo names for metro stops when available
  for (const lang of langMap.values()) {
    const nonProfile = lang.repoNames.filter((n) => n.toLowerCase() !== ownerLogin);
    if (nonProfile.length > 0) lang.repoNames = nonProfile;
  }

  return {
    name: user.name || user.login,
    login: user.login,
    bio: (user.bio || '').trim(),
    repoCount: user.repositories?.totalCount ?? repos.length,
    totalStars,
    contributions: user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
    contributionWeeks: user.contributionsCollection?.contributionCalendar?.weeks ?? [],
    followers: user.followers?.totalCount ?? 0,
    languages,
    recentRepos,
    repos: projectRepos.length > 0 ? projectRepos : repos,
    pinnedRepos,
    trafficViews,
  };
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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
      if (lines.length >= maxLines) {
        current = '';
        break;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (usedWords < words.length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] =
      last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`;
  }
  return lines;
}

/**
 * 1. Compact HUD diamond marker SVG for natively responsive Markdown headings.
 */
export function generateHudMarkerSVG(mode = 'dark') {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14" role="img" aria-hidden="true">
  <style>
    .pulse { transform-origin: 8px 8px; animation: markerPulse 3.2s ease-in-out infinite; }
    @keyframes markerPulse { 0%, 100% { opacity: 0.55; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.08); } }
  </style>
  <polygon class="pulse" points="8,2 14,8 8,14 2,8" fill="${t.accent}"/>
</svg>`;
}

/**
 * 2. Small inline vector SVG icons for Focus bullets (replacing emojis).
 */
export function generateFocusIconSVG(kind, mode = 'dark') {
  const t = THEMES[mode];
  const paths = {
    build: `<rect x="5" y="5" width="10" height="10" rx="2" fill="none" stroke="${t.accent}" stroke-width="1.6"/><path d="M8 2v3M12 2v3M8 15v3M12 15v3M2 8h3M2 12h3M15 8h3M15 12h3" stroke="${t.accentBlue}" stroke-width="1.5" stroke-linecap="round"/>`,
    explore: `<circle cx="10" cy="10" r="7" fill="none" stroke="${t.accentIndigo}" stroke-width="1.4" stroke-dasharray="3 2.5"/><circle cx="10" cy="10" r="3" fill="${t.accent}"/><path d="M10 10 L15.5 4.5" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round"/>`,
    ask: `<rect x="2.5" y="3.5" width="15" height="13" rx="2.5" fill="none" stroke="${t.accentBlue}" stroke-width="1.5"/><path d="M6 8l2.8 2L6 12" fill="none" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><line x1="10.5" y1="12" x2="14" y2="12" stroke="${t.textSecondary}" stroke-width="1.6" stroke-linecap="round"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20">${paths[kind] || paths.build}</svg>`;
}

/**
 * 3. Custom Transparent HUD Action / Telemetry Pills (replacing broken external counters).
 */
export function generateActionPillSVG(label, iconKind, accentHex, mode = 'dark') {
  const t = THEMES[mode];
  const charW = 7.4;
  const textW = Math.round(label.length * charW);
  const W = Math.max(118, 46 + textW + 18);
  const H = 34;

  const icons = {
    mail: `<rect x="13" y="10.5" width="14" height="11" rx="2" fill="none" stroke="${accentHex}" stroke-width="1.5"/><path d="M13.5 11.5l6.5 5 6.5-5" fill="none" stroke="${accentHex}" stroke-width="1.5" stroke-linecap="round"/>`,
    linkedin: `<rect x="13.5" y="10" width="13" height="13" rx="2.5" fill="none" stroke="${accentHex}" stroke-width="1.5"/><path d="M17 15.2v4.3M17 13v.3M20.2 19.5v-2.6a1.7 1.7 0 0 1 3.4 0v2.6" fill="none" stroke="${accentHex}" stroke-width="1.5" stroke-linecap="round"/>`,
    repos: `<path d="M14.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-11a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5z" fill="none" stroke="${accentHex}" stroke-width="1.5"/><path d="M13 14.5h14" stroke="${accentHex}" stroke-width="1.2"/>`,
    pulse: `<circle cx="19" cy="17" r="4.5" fill="${accentHex}" fill-opacity="0.22"/><circle cx="19" cy="17" r="2.2" fill="${accentHex}"/>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
  </style>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8" fill="${t.btnFill}" fill-opacity="0.88" stroke="${t.btnBorder}" stroke-width="1.1"/>
  ${icons[iconKind] || icons.pulse}
  <text x="36" y="21" class="mono" font-size="11.5" font-weight="600" fill="${t.textPrimary}" letter-spacing="0.6">${esc(label)}</text>
</svg>`;
}

/**
 * 4. Transparent Living Identity HUD with high-visibility avatar hologram animations.
 */
export function generateLivingIdentitySVG(stats, avatarDataUri, mode = 'dark') {
  const t = THEMES[mode];
  const W = 840;
  const H = 410;
  const hudCx = 646;
  const hudCy = 178;

  const nameParts = stats.name.trim().split(/\s+/);
  const splitIdx = nameParts.length > 1 ? Math.ceil(nameParts.length / 2) : 1;
  const line1 = nameParts.slice(0, splitIdx).join(' ');
  const line2 = nameParts.slice(splitIdx).join(' ');
  const longestLen = Math.max(line1.length, line2.length);
  const nameFontSize = longestLen > 12 ? Math.max(36, Math.round(54 * (12 / longestLen))) : 54;
  const line1Y = line2 ? 148 : 178;
  const line2Y = line1Y + Math.round(nameFontSize * 1.14);

  const topLangs = stats.languages.slice(0, 3).map((l) => l.name).join('  /  ') || 'Developer';
  const langY = line2 ? 270 : 242;
  const bioLines = stats.bio ? wrapText(stats.bio, 48, 2) : [];

  const metricItems = [
    { label: 'REPOSITORIES', value: stats.repoCount, x: 20, dotX: 190, delay: '0.1s' },
    { label: 'STARS', value: stats.totalStars, x: 226, dotX: 396, delay: '0.2s' },
    { label: 'CONTRIBUTIONS', value: stats.contributions, x: 432, dotX: 602, delay: '0.3s' },
    { label: 'FOLLOWERS', value: stats.followers, x: 638, dotX: 816, delay: '0.4s' },
  ];

  const metricsMarkup = metricItems
    .map(
      (m) => `
      <g class="fade-up" style="animation-delay: ${m.delay};">
        <text x="${m.x}" y="346" class="mono" font-size="13" font-weight="600" fill="${t.textSecondary}" fill-opacity="0.72" letter-spacing="1.6">${m.label}</text>
        <text x="${m.x}" y="388" class="sans" font-size="34" font-weight="600" fill="${t.textPrimary}">${esc(m.value)}</text>
        <circle cx="${m.dotX}" cy="342" r="3" fill="${t.accentBlue}"/>
      </g>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Living Identity for ${esc(stats.name)}">
  <defs>
    <!-- Balanced subtle hologram aura keeping background transparency -->
    <radialGradient id="hudAura-${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accentBlue}" stop-opacity="${mode === 'dark' ? '0.17' : '0.11'}"/>
      <stop offset="55%" stop-color="${t.accentIndigo}" stop-opacity="${mode === 'dark' ? '0.06' : '0.04'}"/>
      <stop offset="100%" stop-color="${t.accentBlue}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="gridFade-${mode}" cx="50%" cy="46%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="72%" stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>

    <mask id="gridMask-${mode}">
      <rect width="${W}" height="${H}" fill="url(#gridFade-${mode})"/>
    </mask>

    <pattern id="subtleHudGrid-${mode}" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${t.accentBlue}" stroke-width="0.6" stroke-opacity="${mode === 'dark' ? '0.11' : '0.09'}"/>
    </pattern>

    <linearGradient id="dividerGrad-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accentBlue}" stop-opacity="0.45"/>
      <stop offset="50%" stop-color="${t.divider}" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="${t.divider}" stop-opacity="0"/>
    </linearGradient>

    <pattern id="nameDots-${mode}" width="4" height="4" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.3" fill="${mode === 'dark' ? '#e2e8f0' : '#0f172a'}"/>
    </pattern>

    <filter id="holoContrast-${mode}">
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.55" intercept="-0.18"/>
        <feFuncG type="linear" slope="1.55" intercept="-0.18"/>
        <feFuncB type="linear" slope="1.55" intercept="-0.18"/>
      </feComponentTransfer>
    </filter>

    <pattern id="holoDotPattern-${mode}" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
      <circle cx="1.75" cy="1.75" r="1.42" fill="#ffffff"/>
    </pattern>

    <mask id="holoAvatarMask-${mode}">
      <rect x="${hudCx - 115}" y="${hudCy - 115}" width="230" height="230" fill="url(#holoDotPattern-${mode})"/>
    </mask>

    <clipPath id="hudAvatarClip-${mode}">
      <circle cx="${hudCx}" cy="${hudCy}" r="98"/>
    </clipPath>
  </defs>

  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
    .sans { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-variant-numeric: tabular-nums; }
    .ring-cw { transform-origin: ${hudCx}px ${hudCy}px; animation: cw 28s linear infinite; }
    .ring-ccw { transform-origin: ${hudCx}px ${hudCy}px; animation: ccw 19s linear infinite; }
    .ring-outer { transform-origin: ${hudCx}px ${hudCy}px; animation: cw 46s linear infinite; }
    .holo-avatar {
      transform-origin: ${hudCx}px ${hudCy}px;
      animation: holoAppear 1s ease-out forwards, holoBreath 5s ease-in-out 1s infinite;
    }
    .fade-up { animation: fadeUp 0.8s ease-out both; }
    .eyebrow-glow { animation: eyebrowPulse 3.5s ease-in-out infinite; }
    @keyframes cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes holoAppear {
      0% { opacity: 0; transform: scale(0.88); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes holoBreath {
      0%, 100% { opacity: 0.92; transform: scale(0.98); }
      50% { opacity: 1; transform: scale(1.025); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes eyebrowPulse {
      0%, 100% { opacity: 0.75; }
      50% { opacity: 1; }
    }
  </style>

  <rect width="${W}" height="${H}" fill="url(#subtleHudGrid-${mode})" mask="url(#gridMask-${mode})"/>

  <!-- Header -->
  <text x="20" y="30" class="mono fade-up" font-size="13" font-weight="600" fill="${t.textSecondary}" fill-opacity="0.65" letter-spacing="2.4">LIVING IDENTITY</text>
  <text x="${W - 20}" y="30" text-anchor="end" class="mono fade-up" font-size="13" font-weight="600" fill="${t.textSecondary}" fill-opacity="0.65" letter-spacing="1.2">@${esc(stats.login)}</text>

  <!-- Left Identity Block -->
  <text x="20" y="88" class="mono eyebrow-glow" font-size="13.5" font-weight="600" fill="${t.accent}" letter-spacing="3">HELLO, WORLD. I'M</text>

  <g class="fade-up" style="animation-delay: 0.12s;">
    <text x="18" y="${line1Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots-${mode})" stroke="${mode === 'dark' ? '#93c5fd' : '#1e293b'}" stroke-width="0.7" letter-spacing="1">${esc(line1)}</text>
    ${
      line2
        ? `<text x="18" y="${line2Y}" class="mono" font-size="${nameFontSize}" font-weight="800" fill="url(#nameDots-${mode})" stroke="${mode === 'dark' ? '#93c5fd' : '#1e293b'}" stroke-width="0.7" letter-spacing="1">${esc(line2)}</text>`
        : ''
    }
  </g>

  <text x="20" y="${langY}" class="mono fade-up" style="animation-delay: 0.24s;" font-size="19" font-weight="600" fill="${t.textPrimary}" letter-spacing="0.4">${esc(topLangs)}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="20" y="${langY + 28 + idx * 19}" class="mono fade-up" style="animation-delay: 0.32s;" font-size="13.5" fill="${t.textSecondary}" fill-opacity="0.74">${esc(line)}</text>`
    )
    .join('')}

  <!-- Right HUD Orbital Avatar (crisp white halftone dots, transparent background) -->
  <circle cx="${hudCx}" cy="${hudCy}" r="174" fill="url(#hudAura-${mode})"/>
  <circle class="ring-outer" cx="${hudCx}" cy="${hudCy}" r="158" fill="none" stroke="${t.accent}" stroke-width="0.85" stroke-opacity="0.24" stroke-dasharray="3 12"/>
  <g class="ring-cw">
    <circle cx="${hudCx}" cy="${hudCy}" r="142" fill="none" stroke="${t.accentBlue}" stroke-width="1.2" stroke-opacity="0.42" stroke-dasharray="74 22 14 24 96 28"/>
    <circle cx="${hudCx}" cy="${hudCy - 142}" r="2.8" fill="${t.accent}"/>
  </g>
  <g class="ring-ccw">
    <circle cx="${hudCx}" cy="${hudCy}" r="126" fill="none" stroke="${t.accentIndigo}" stroke-width="1.35" stroke-opacity="0.54" stroke-dasharray="54 50 24 38"/>
    <circle cx="${hudCx + 126}" cy="${hudCy}" r="2.4" fill="${t.accentIndigo}"/>
  </g>

  <g class="holo-avatar" clip-path="url(#hudAvatarClip-${mode})" style="${t.avatarBlend}">
    ${t.avatarBackdrop ? `<circle cx="${hudCx}" cy="${hudCy}" r="98" fill="#0f172a" fill-opacity="0.9"/>` : ''}
    ${
      avatarDataUri
        ? `<image href="${avatarDataUri}" x="${hudCx - 98}" y="${hudCy - 98}" width="196" height="196" preserveAspectRatio="xMidYMid slice" mask="url(#holoAvatarMask-${mode})" ${mode === 'dark' ? `filter="url(#holoContrast-${mode})"` : ''} opacity="1"/>`
        : `<text x="${hudCx}" y="${hudCy + 14}" text-anchor="middle" class="mono" font-size="42" font-weight="800" fill="${t.accent}">${esc(stats.login.slice(0, 3).toUpperCase())}</text>`
    }
  </g>

  <!-- Divider and Real Metrics -->
  <line x1="20" y1="316" x2="${W - 20}" y2="316" stroke="url(#dividerGrad-${mode})" stroke-width="1"/>
  ${metricsMarkup}
</svg>`;
}

/**
 * 5. Transparent Dynamic Solar System with moving comets.
 */
export function generateSolarSystemSVG(stats, avatarDataUri, mode = 'dark') {
  const t = THEMES[mode];
  const W = 820;
  const H = 530;
  const cx = 410;
  const cy = 264;
  const rand = mulberry32(hashString(stats.login || 'github'));

  let stars = '';
  for (let i = 0; i < 110; i++) {
    const x = Math.round(rand() * (W - 28) + 14);
    const y = Math.round(rand() * (H - 34) + 14);
    const r = (rand() * 1.25 + 0.45).toFixed(2);
    const baseOp = mode === 'dark' ? rand() * 0.55 + 0.18 : rand() * 0.25 + 0.10;
    if (i % 10 === 0) {
      const sDelay = (rand() * 4).toFixed(1);
      stars += `<g class="hero-star" style="transform-origin: ${x}px ${y}px; animation-delay: -${sDelay}s;">
        <path d="M ${x} ${y - 4.5} L ${x + 1.2} ${y - 1.2} L ${x + 4.5} ${y} L ${x + 1.2} ${y + 1.2} L ${x} ${y + 4.5} L ${x - 1.2} ${y + 1.2} L ${x - 4.5} ${y} L ${x - 1.2} ${y - 1.2} Z" fill="${t.starColor}" opacity="${(baseOp + 0.25).toFixed(2)}"/>
      </g>`;
    } else {
      const twkClasses = ['twk-a', 'twk-b', 'twk-c', ''];
      const cls = twkClasses[i % twkClasses.length];
      const delay = cls ? ` style="animation-delay: -${(rand() * 5).toFixed(1)}s;"` : '';
      stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.starColor}" opacity="${baseOp.toFixed(2)}"${cls ? ` class="${cls}"` : ''}${delay}/>`;
    }
  }

  const count = stats.languages.length;
  const minRx = 184;
  const maxRx = count <= 4 ? 336 : 372;
  const stepRx = count > 1 ? (maxRx - minRx) / (count - 1) : 0;

  // Synchronized orbital lock: every planet orbits at the exact same period (52s)
  // with equal angular spacing (2π / count), making collisions mathematically impossible
  // for up to 8 languages at any point in time.
  const sharedDur = 52;
  let orbitRings = '';
  let planets = '';
  let planetGrads = '';
  let orbitKeyframes = '';

  stats.languages.forEach((lang, i) => {
    const rx = Math.round(minRx + i * stepRx);
    const ry = Math.round(rx * 0.54);
    const radius = Math.max(20, Math.min(28, Math.round(19 + lang.rawPct * 0.28)));

    const theta0 = -Math.PI / 2 + (i * (2 * Math.PI)) / Math.max(1, count) + 0.45;
    const steps = 40;
    const kfFrames = [];
    for (let s = 0; s <= steps; s++) {
      const pct = ((s / steps) * 100).toFixed(2).replace(/\.00$/, '');
      const angle = theta0 + (s / steps) * 2 * Math.PI;
      const px = (cx + rx * Math.cos(angle)).toFixed(1);
      const py = (cy + ry * Math.sin(angle)).toFixed(1);
      kfFrames.push(`${pct}% { transform: translate(${px}px, ${py}px); }`);
    }
    orbitKeyframes += `
    .planet-${i} { animation: orbit-${i} ${sharedDur}s linear infinite; }
    @keyframes orbit-${i} { ${kfFrames.join(' ')} }`;

    const x0 = (cx + rx * Math.cos(theta0)).toFixed(1);
    const y0 = (cy + ry * Math.sin(theta0)).toFixed(1);
    const gradId = `pg-${mode}-${i}`;

    planetGrads += `
    <radialGradient id="${gradId}" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.38"/>
      <stop offset="42%" stop-color="${esc(lang.color)}" stop-opacity="0.98"/>
      <stop offset="100%" stop-color="#04070e" stop-opacity="${mode === 'dark' ? '0.68' : '0.38'}"/>
    </radialGradient>`;

    orbitRings += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${t.orbitStroke}" stroke-width="1" stroke-opacity="${t.orbitOpacity + 0.04}" stroke-dasharray="3 5.5"/>`;

    const icon = LANG_ICONS[lang.name] || fallbackIcon(lang.name);
    const iconBox = radius * 1.18;
    const iconScale = iconBox / 24;
    const iconOffset = -iconBox / 2;

    let moons = '';
    const moonCount = Math.min(lang.repos, 4);
    if (moonCount > 0) {
      const moonOrbitR = radius + 10;
      let moonDots = '';
      for (let m = 0; m < moonCount; m++) {
        const angle = (m * (2 * Math.PI)) / moonCount + 0.65;
        const mx = (moonOrbitR * Math.cos(angle)).toFixed(1);
        const my = (moonOrbitR * Math.sin(angle)).toFixed(1);
        moonDots += `<circle cx="${mx}" cy="${my}" r="5.5" fill="${t.accent}" fill-opacity="0.24"/><circle cx="${mx}" cy="${my}" r="3" fill="${t.moonColor}" opacity="0.96"/>`;
      }
      const moonDur = 10 + i * 2;
      moons = `<g style="animation: moonSpin ${moonDur}s linear infinite;">${moonDots}</g>`;
    }

    planets += `
      <g class="planet-${i}" transform="translate(${x0}, ${y0})">
        <circle r="${radius}" fill="${esc(lang.color)}"/>
        <circle r="${radius}" fill="url(#${gradId})"/>
        <g transform="translate(${iconOffset.toFixed(2)}, ${iconOffset.toFixed(2)}) scale(${iconScale.toFixed(3)})">${icon}</g>
        ${moons}
        <text y="${radius + 21}" text-anchor="middle" class="mono" font-size="16" font-weight="700" fill="${t.textPrimary}">${esc(lang.name)} ${esc(lang.pctLabel)}</text>
      </g>`;
  });

  // Multi-pass, varied-speed comets entering from shifting angles with horizontal-gradient fire & smoke wakes
  const cometSchedules = [
    {
      cycleDur: 21.6,
      delay: -4.2,
      passes: [
        { sx: -60, sy: 128, ex: 880, ey: 48, t0: 0, t1: 23 },     // fast left -> top-right
        { sx: 880, sy: 392, ex: -60, ey: 156, t0: 25, t1: 62 },   // slower right -> upper-left
        { sx: 140, sy: -50, ex: 730, ey: 570, t0: 64, t1: 93 },   // medium top-left -> bottom-right
      ],
    },
    {
      cycleDur: 27.4,
      delay: -15.8,
      passes: [
        { sx: -60, sy: 446, ex: 880, ey: 292, t0: 0, t1: 35 },    // steady bottom-left -> right
        { sx: 700, sy: -50, ex: 110, ey: 570, t0: 37, t1: 63 },   // fast top-right -> bottom-left
        { sx: -60, sy: 190, ex: 880, ey: 468, t0: 65, t1: 94 },   // medium left -> bottom-right
      ],
    },
    {
      cycleDur: 24.8,
      delay: -9.5,
      passes: [
        { sx: 880, sy: 168, ex: -60, ey: 348, t0: 0, t1: 29 },    // medium right -> left
        { sx: -60, sy: 355, ex: 880, ey: 96, t0: 31, t1: 55 },    // fast bottom-left -> top-right
        { sx: 880, sy: 455, ex: 240, ey: -50, t0: 57, t1: 93 },   // slower bottom-right -> top
      ],
    },
  ];

  let cometKeyframes = '';
  let comets = '';
  stats.recentRepos.forEach((repoName, idx) => {
    const sched = cometSchedules[idx];
    if (!sched) return;
    const label = repoName.length > 22 ? `${repoName.slice(0, 20)}...` : repoName;
    const pWithAngles = sched.passes.map((p) => {
      const angle = ((Math.atan2(p.ey - p.sy, p.ex - p.sx) * 180) / Math.PI).toFixed(1);
      return { ...p, angle };
    });

    const p0 = pWithAngles[0];
    const p1 = pWithAngles[1];
    const p2 = pWithAngles[2];
    const midX = Math.round(p0.sx + (p0.ex - p0.sx) * 0.36);
    const midY = Math.round(p0.sy + (p0.ey - p0.sy) * 0.36);

    cometKeyframes += `
    .comet-fly-${idx} { animation: cometSweep-${idx} ${sched.cycleDur}s linear ${sched.delay}s infinite; }
    .comet-dir-${idx} { animation: cometAngle-${idx} ${sched.cycleDur}s linear ${sched.delay}s infinite; }
    @keyframes cometSweep-${idx} {
      0% { transform: translate(${p0.sx}px, ${p0.sy}px); opacity: 0; }
      ${p0.t0 + 2}% { opacity: 1; }
      ${p0.t1 - 2}% { opacity: 1; }
      ${p0.t1}% { transform: translate(${p0.ex}px, ${p0.ey}px); opacity: 0; }
      ${p1.t0 - 1}% { transform: translate(${p1.sx}px, ${p1.sy}px); opacity: 0; }
      ${p1.t0 + 2}% { opacity: 1; }
      ${p1.t1 - 2}% { opacity: 1; }
      ${p1.t1}% { transform: translate(${p1.ex}px, ${p1.ey}px); opacity: 0; }
      ${p2.t0 - 1}% { transform: translate(${p2.sx}px, ${p2.sy}px); opacity: 0; }
      ${p2.t0 + 2}% { opacity: 1; }
      ${p2.t1 - 2}% { opacity: 1; }
      ${p2.t1}% { transform: translate(${p2.ex}px, ${p2.ey}px); opacity: 0; }
      ${Math.min(99, p2.t1 + 2)}% { transform: translate(${p0.sx}px, ${p0.sy}px); opacity: 0; }
      100% { transform: translate(${p0.sx}px, ${p0.sy}px); opacity: 0; }
    }
    @keyframes cometAngle-${idx} {
      0%, ${p0.t1}% { transform: rotate(${p0.angle}deg); }
      ${p1.t0 - 1}%, ${p1.t1}% { transform: rotate(${p1.angle}deg); }
      ${p2.t0 - 1}%, ${p2.t1}% { transform: rotate(${p2.angle}deg); }
      ${Math.min(99, p2.t1 + 2)}%, 100% { transform: rotate(${p0.angle}deg); }
    }`;

    comets += `
      <g class="comet-fly-${idx}" transform="translate(${midX}, ${midY})">
        <g class="comet-dir-${idx}" transform="rotate(${p0.angle})">
          <!-- Diffused smoke/dust wake -->
          <line x1="-116" y1="0" x2="0" y2="0" stroke="url(#cometSmoke-${mode})" stroke-width="9" stroke-linecap="round"/>
          <!-- Flickering minimalist fire/plasma trail -->
          <g class="comet-flame">
            <line x1="-68" y1="0" x2="0" y2="0" stroke="url(#cometTail-${mode})" stroke-width="3.2" stroke-linecap="round"/>
            <line x1="-42" y1="0" x2="0" y2="0" stroke="#fde047" stroke-width="1.4" stroke-opacity="0.82" stroke-linecap="round"/>
            <circle cx="-26" cy="-3.5" r="1.4" fill="#facc15" opacity="0.9"/>
            <circle cx="-48" cy="3" r="1.1" fill="${t.accent}" opacity="0.8"/>
            <circle cx="-64" cy="-2" r="0.9" fill="${t.textMuted}" opacity="0.65"/>
          </g>
          <!-- Glowing comet head -->
          <circle class="comet-core" cx="0" cy="0" r="10.5" fill="${t.accent}" fill-opacity="0.26"/>
          <circle cx="0" cy="0" r="5.5" fill="#fde047" fill-opacity="0.6"/>
          <circle cx="0" cy="0" r="3.4" fill="${t.cometColor}"/>
        </g>
        <text x="0" y="-14" text-anchor="middle" class="mono" font-size="14.5" font-weight="600" fill="${t.textPrimary}">${esc(label)}</text>
      </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Solar System Language Map for @${esc(stats.login)}">
  <defs>
    <radialGradient id="sunHalo-${mode}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.sunGlow}" stop-opacity="${mode === 'dark' ? '0.46' : '0.32'}"/>
      <stop offset="44%" stop-color="#d97706" stop-opacity="${mode === 'dark' ? '0.16' : '0.10'}"/>
      <stop offset="100%" stop-color="${t.sunGlow}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="cometSmoke-${mode}" gradientUnits="userSpaceOnUse" x1="-116" y1="0" x2="0" y2="0">
      <stop offset="0%" stop-color="${t.textMuted}" stop-opacity="0"/>
      <stop offset="58%" stop-color="${t.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0.42"/>
    </linearGradient>

    <linearGradient id="cometTail-${mode}" gradientUnits="userSpaceOnUse" x1="-68" y1="0" x2="0" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="48%" stop-color="#f97316" stop-opacity="0.78"/>
      <stop offset="82%" stop-color="#facc15" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${t.cometColor}" stop-opacity="1"/>
    </linearGradient>

    <clipPath id="sunAvatar-${mode}">
      <circle cx="${cx}" cy="${cy}" r="35"/>
    </clipPath>
    ${planetGrads}
  </defs>

  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
    .twk-a { animation: twinkle 3.1s ease-in-out infinite; }
    .twk-b { animation: twinkle 4.4s ease-in-out infinite; }
    .twk-c { animation: twinkle 5.8s ease-in-out infinite; }
    .hero-star { animation: heroShimmer 3.6s ease-in-out infinite; }
    .sun-glow { transform-origin: ${cx}px ${cy}px; animation: sunPulse 5.5s ease-in-out infinite; }
    @keyframes twinkle { 0%, 100% { opacity: 0.14; } 50% { opacity: 0.94; } }
    @keyframes heroShimmer {
      0%, 100% { opacity: 0.35; transform: scale(0.78); }
      50% { opacity: 1; transform: scale(1.24); }
    }
    @keyframes sunPulse { 0%, 100% { opacity: 0.86; transform: scale(0.98); } 50% { opacity: 1; transform: scale(1.035); } }
    @keyframes moonSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .comet-flame { animation: flameFlicker 0.38s ease-in-out infinite alternate; }
    .comet-core { animation: headPulse 0.6s ease-in-out infinite alternate; }
    @keyframes flameFlicker { from { opacity: 0.75; transform: scale(0.94); } to { opacity: 1; transform: scale(1.08); } }
    @keyframes headPulse { from { opacity: 0.18; transform: scale(0.9); } to { opacity: 0.34; transform: scale(1.18); } }
    ${orbitKeyframes}
    ${cometKeyframes}
  </style>

  ${stars}
  ${orbitRings}

  <circle class="sun-glow" cx="${cx}" cy="${cy}" r="114" fill="url(#sunHalo-${mode})"/>
  <circle cx="${cx}" cy="${cy}" r="38" fill="#070a12" stroke="${t.sunRim}" stroke-width="2.6"/>
  ${
    avatarDataUri
      ? `<image href="${avatarDataUri}" x="${cx - 35}" y="${cy - 35}" width="70" height="70" clip-path="url(#sunAvatar-${mode})" preserveAspectRatio="xMidYMid slice"/>`
      : `<text x="${cx}" y="${cy + 7}" text-anchor="middle" class="mono" font-size="20" font-weight="800" fill="${t.sunRim}">${esc(stats.login.slice(0, 3).toUpperCase())}</text>`
  }

  ${
    stats.languages.length > 0
      ? planets
      : `<text x="${cx}" y="${cy + 78}" text-anchor="middle" class="mono" font-size="13" fill="${t.textMuted}">No public language data yet</text>`
  }
  ${comets}

  <text x="${W - 16}" y="${H - 16}" text-anchor="end" class="mono" font-size="13.5" fill="${t.textSecondary}" fill-opacity="0.72">planets = languages · moons = repos · comets = recent pushes</text>
</svg>`;
}

/**
 * 6. Clickable Pinned Repository Card SVG with full-bleed cover framing.
 */
export function generateRepoCardSVG(repo, mode = 'dark') {
  const t = THEMES[mode];
  const W = 440;
  const H = 256;
  const bannerH = 124;

  const langName = repo.primaryLanguage?.name || 'Code';
  const langColor = repo.primaryLanguage?.color || GITHUB_LANG_COLORS[langName] || '#64748b';
  const icon = LANG_ICONS[langName] || fallbackIcon(langName);
  const fullName = repo.nameWithOwner || repo.name;
  const titleText = fullName.length > 36 ? repo.name : fullName;
  const descLines = wrapText(repo.description || 'Repository on GitHub', 52, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="${esc(fullName)}">
  <defs>
    <clipPath id="cardClip-${mode}">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/>
    </clipPath>
    <clipPath id="bannerClip-${mode}">
      <rect x="1" y="1" width="${W - 2}" height="${bannerH}"/>
    </clipPath>
    <filter id="coverBlur-${mode}" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
    <linearGradient id="bannerFade-${mode}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="60%" stop-color="${t.cardBannerBg}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${t.cardFill}" stop-opacity="0.92"/>
    </linearGradient>
    <radialGradient id="bannerGlow-${mode}" cx="25%" cy="40%" r="70%">
      <stop offset="0%" stop-color="${esc(langColor)}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${t.cardBannerBg}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="miniGrid-${mode}" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M 22 0 L 0 0 0 22" fill="none" stroke="${t.divider}" stroke-width="0.6" stroke-opacity="0.35"/>
    </pattern>
  </defs>
  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
    .sans { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  </style>

  <g clip-path="url(#cardClip-${mode})">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${t.cardFill}" fill-opacity="${t.cardFillOpacity}"/>

    <!-- Top Cover Banner -->
    <rect x="1" y="1" width="${W - 2}" height="${bannerH}" fill="${t.cardBannerBg}"/>
    ${
      repo.coverDataUri
        ? `<g clip-path="url(#bannerClip-${mode})">
             <image href="${repo.coverDataUri}" x="-20" y="-20" width="${W + 40}" height="${bannerH + 40}" preserveAspectRatio="xMidYMid slice" filter="url(#coverBlur-${mode})" opacity="0.55"/>
             <image href="${repo.coverDataUri}" x="1" y="1" width="${W - 2}" height="${bannerH}" preserveAspectRatio="xMidYMid meet"/>
             <rect x="1" y="1" width="${W - 2}" height="${bannerH}" fill="url(#bannerFade-${mode})"/>
           </g>
           <rect x="${W - 44}" y="12" width="30" height="30" rx="8" fill="${esc(langColor)}" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>
           <g transform="translate(${W - 38}, 18) scale(0.75)">${icon}</g>`
        : `<rect x="1" y="1" width="${W - 2}" height="${bannerH}" fill="url(#miniGrid-${mode})"/>
           <rect x="1" y="1" width="${W - 2}" height="${bannerH}" fill="url(#bannerGlow-${mode})"/>
           <circle cx="46" cy="64" r="21" fill="${esc(langColor)}"/>
           <g transform="translate(32, 50) scale(1.16)">${icon}</g>
           <text x="80" y="71" class="sans" font-size="22" font-weight="700" fill="${t.textPrimary}">${esc(repo.name)}</text>`
    }

    <!-- Repo Metadata Body -->
    <text x="20" y="152" class="sans" font-size="15.5" font-weight="700" fill="${t.textPrimary}">${esc(titleText)}</text>
    ${descLines
      .map(
        (line, idx) =>
          `<text x="20" y="${175 + idx * 18}" class="sans" font-size="12.5" fill="${t.textSecondary}">${esc(line)}</text>`
      )
      .join('')}

    <!-- Footer Stats (dynamic horizontal spacing for long language names or star counts) -->
    <line x1="20" y1="216" x2="${W - 20}" y2="216" stroke="${t.divider}" stroke-opacity="0.45" stroke-width="1"/>
    ${(() => {
      const langDisplay = langName.length > 18 ? `${langName.slice(0, 16)}...` : langName;
      const starCount = repo.stargazerCount || 0;
      const forkCount = repo.forkCount || 0;
      const starX = Math.max(132, Math.min(220, 48 + Math.round(langDisplay.length * 7.2) + 18));
      const starTextX = starX + 11;
      const forkX = starTextX + String(starCount).length * 7.2 + 24;
      return `<circle cx="25" cy="235" r="4.5" fill="${esc(langColor)}"/>
    <text x="36" y="239" class="mono" font-size="11.5" fill="${t.textSecondary}">${esc(langDisplay)}</text>

    <path d="M ${starX} 229 l 2 4 4.4.6 -3.2 3.1 .8 4.4 -4-2.1 -4 2.1 .8-4.4 -3.2-3.1 4.4-.6 z" fill="${t.textMuted}"/>
    <text x="${starTextX}" y="239" class="mono" font-size="11.5" fill="${t.textMuted}">${starCount}</text>

    <circle cx="${forkX}" cy="231" r="1.8" fill="none" stroke="${t.textMuted}" stroke-width="1.3"/>
    <circle cx="${forkX + 6}" cy="231" r="1.8" fill="none" stroke="${t.textMuted}" stroke-width="1.3"/>
    <circle cx="${forkX + 3}" cy="240" r="1.8" fill="none" stroke="${t.textMuted}" stroke-width="1.3"/>
    <path d="M${forkX} 233 v2 h6 v-2 M${forkX + 3} 235 v3" fill="none" stroke="${t.textMuted}" stroke-width="1.3"/>
    <text x="${forkX + 13}" y="239" class="mono" font-size="11.5" fill="${t.textMuted}">${forkCount}</text>`;
    })()}

    <text x="${W - 20}" y="239" text-anchor="end" class="mono" font-size="11" fill="${t.accent}">VIEW REPO →</text>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="${t.cardBorder}" stroke-width="1.2"/>
</svg>`;
}

/**
 * 7. Custom HUD Contribution Snake (transparent background, HUD blue-cyan palette).
 */
export function generateContributionSnakeSVG(stats, mode = 'dark') {
  const t = THEMES[mode];
  const cols = stats.contributionWeeks?.length || 53;
  const rows = 7;
  const pitch = 16;
  const size = 12;
  const padX = 18;
  const padY = 12;
  const gridW = cols * pitch - (pitch - size);
  const W = padX * 2 + gridW;
  const H = padY + rows * pitch + 24;

  const emptyColor = mode === 'dark' ? '#161b22' : '#ebedf0';
  const levelMap =
    mode === 'dark'
      ? {
          NONE: emptyColor,
          FIRST_QUARTILE: '#0c2d6b',
          SECOND_QUARTILE: '#1d4ed8',
          THIRD_QUARTILE: '#3b82f6',
          FOURTH_QUARTILE: '#38bdf8',
        }
      : {
          NONE: emptyColor,
          FIRST_QUARTILE: '#dbeafe',
          SECOND_QUARTILE: '#93c5fd',
          THIRD_QUARTILE: '#3b82f6',
          FOURTH_QUARTILE: '#0284c7',
        };

  // Build grid matrix
  const grid = Array.from({ length: cols }, (_, c) => {
    const week = stats.contributionWeeks?.[c];
    return Array.from({ length: rows }, (__, r) => {
      const day = week?.contributionDays?.[r];
      const level = day?.contributionLevel || 'NONE';
      const count = day?.contributionCount || 0;
      return {
        c,
        r,
        count,
        level,
        color: levelMap[level] || emptyColor,
      };
    });
  });

  // Collect active cells & build a greedy nearest-neighbor tour
  const active = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (grid[c][r].count > 0 || grid[c][r].level !== 'NONE') {
        active.push({ c, r });
      }
    }
  }

  const waypoints = [{ c: 0, r: 3 }];
  const remaining = [...active];
  let cur = waypoints[0];
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = Math.abs(remaining[i].c - cur.c) + Math.abs(remaining[i].r - cur.r);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    cur = remaining.splice(bestIdx, 1)[0];
    waypoints.push(cur);
  }
  waypoints.push({ c: cols - 1, r: 3 });

  // Convert waypoints into orthogonal Manhattan segments and compute cumulative distances
  const pts = [waypoints[0]];
  for (let i = 1; i < waypoints.length; i++) {
    const prev = pts[pts.length - 1];
    const next = waypoints[i];
    if (prev.c !== next.c && prev.r !== next.r) {
      pts.push({ c: next.c, r: prev.r });
    }
    if (prev.c !== next.c || prev.r !== next.r) {
      pts.push(next);
    }
  }

  const segLens = [0];
  let totalDist = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.abs(pts[i].c - pts[i - 1].c) + Math.abs(pts[i].r - pts[i - 1].r);
    totalDist += d;
    segLens.push(totalDist);
  }
  if (totalDist === 0) totalDist = 1;

  // Map each active cell to the earliest fraction along the path when the snake visits it
  const visitFrac = new Map();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) continue;
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.abs(b.c - a.c) + Math.abs(b.r - a.r);
    const dc = Math.sign(b.c - a.c);
    const dr = Math.sign(b.r - a.r);
    for (let s = 0; s <= steps; s++) {
      const cc = a.c + dc * s;
      const rr = a.r + dr * s;
      const key = `${cc},${rr}`;
      if (!visitFrac.has(key)) {
        const distAt = segLens[i - 1] + s;
        visitFrac.set(key, distAt / totalDist);
      }
    }
  }

  const dur = Math.max(14, Math.min(26, Math.round(totalDist * 0.11)));
  const cellCenter = (p) => ({
    x: (padX + p.c * pitch + size / 2).toFixed(1),
    y: (padY + p.r * pitch + size / 2).toFixed(1),
  });
  const pathD = pts
    .map((p, idx) => {
      const { x, y } = cellCenter(p);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  // Render cells (active cells get eaten smoothly when snake arrives)
  let cellsMarkup = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const cell = grid[c][r];
      const x = padX + c * pitch;
      const y = padY + r * pitch;
      const f = visitFrac.get(`${c},${r}`);
      if ((cell.count > 0 || cell.level !== 'NONE') && typeof f === 'number') {
        const f1 = Math.max(0.002, Math.min(0.94, f * 0.94)).toFixed(4);
        const f2 = Math.min(0.955, parseFloat(f1) + 0.008).toFixed(4);
        cellsMarkup += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.6" fill="${cell.color}">
          <animate attributeName="fill" values="${cell.color};${cell.color};${emptyColor};${emptyColor};${cell.color}" keyTimes="0;${f1};${f2};0.975;1" dur="${dur}s" repeatCount="indefinite"/>
        </rect>`;
      } else {
        cellsMarkup += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.6" fill="${emptyColor}"/>`;
      }
    }
  }

  // Render 6 tapering snake segments synced to the path
  const segColors =
    mode === 'dark'
      ? ['#38bdf8', '#38bdf8', '#3b82f6', '#3b82f6', '#6366f1', '#818cf8']
      : ['#0284c7', '#0284c7', '#2563eb', '#2563eb', '#4f46e5', '#6366f1'];
  const segSizes = [12, 11, 10, 9, 8, 6.5];
  const stepTime = dur / totalDist;

  let snakeMarkup = '';
  for (let s = segSizes.length - 1; s >= 0; s--) {
    const sz = segSizes[s];
    const half = (sz / 2).toFixed(2);
    const delay = (s * stepTime * 0.9).toFixed(3);
    snakeMarkup += `<rect x="-${half}" y="-${half}" width="${sz}" height="${sz}" rx="${(sz * 0.34).toFixed(1)}" fill="${segColors[s]}" opacity="0">
      <animateMotion path="${pathD}" keyPoints="0;1;1" keyTimes="0;0.94;1" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" calcMode="linear"/>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.015;0.93;0.945;1" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/>
    </rect>`;
  }

  const barY = padY + rows * pitch + 10;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Contribution Snake for @${esc(stats.login)}">
  <defs>
    <linearGradient id="snakeBar-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accentBlue}"/>
      <stop offset="100%" stop-color="${t.accent}"/>
    </linearGradient>
  </defs>

  ${cellsMarkup}
  ${snakeMarkup}

  <!-- Minimalist HUD progress bar -->
  <rect x="${padX}" y="${barY}" width="${gridW}" height="3" rx="1.5" fill="${emptyColor}"/>
  <rect x="${padX}" y="${barY}" width="0" height="3" rx="1.5" fill="url(#snakeBar-${mode})">
    <animate attributeName="width" values="0;${gridW};${gridW};0" keyTimes="0;0.94;0.975;1" dur="${dur}s" repeatCount="indefinite"/>
  </rect>
</svg>`;
}

/**
 * Reads backtick-delimited stack items from README.md (Stack by Domain)
 * and merges them with languages automatically detected from GitHub repos.
 */
async function buildTechStackItems(stats) {
  const items = [];
  const seen = new Set();

  const pushItem = (rawName, colorOverride = '') => {
    const normalized = rawName.trim().replace(/^FPGA Architectures$/i, 'FPGA');
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const color =
      colorOverride ||
      GITHUB_LANG_COLORS[normalized] ||
      Object.entries(GITHUB_LANG_COLORS).find(([k]) => k.toLowerCase() === key)?.[1] ||
      '#3b82f6';
    items.push({ name: normalized, color });
  };

  try {
    const readme = await fs.readFile(path.resolve('README.md'), 'utf8');
    const stackLines = readme
      .split('\n')
      .filter((line) => /^\s*-\s+\*\*[^*]+:\*\*/.test(line));
    for (const line of stackLines) {
      const codeMatches = line.matchAll(/`([^`]+)`/g);
      for (const m of codeMatches) {
        const parts = m[1].split('/').map((s) => s.trim()).filter(Boolean);
        for (const p of parts) {
          pushItem(p);
        }
      }
    }
  } catch {
    // Fallback cleanly to detected repository languages when no README is present
  }

  for (const lang of stats.languages) {
    pushItem(lang.name, lang.color);
  }

  return items;
}

/**
 * 8. Self-hosted Dynamic Tech Stack Grid SVG (zero external icon services).
 */
export function generateTechStackSVG(items, mode = 'dark') {
  const t = THEMES[mode];
  const cols = items.length <= 8 ? Math.max(1, items.length) : 7;
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const tileSize = 54;
  const pitchX = 78;
  const pitchY = 82;
  const padX = 24;
  const padY = 12;
  const W = padX * 2 + (cols - 1) * pitchX + tileSize;
  const H = padY * 2 + (rows - 1) * pitchY + tileSize + 18;

  let tileDefs = '';
  let tilesMarkup = '';

  items.forEach((item, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === rows - 1 ? items.length - row * cols : cols;
    const rowWidth = (itemsInRow - 1) * pitchX + tileSize;
    const rowStartX = Math.round((W - rowWidth) / 2);
    const x = rowStartX + col * pitchX;
    const y = padY + row * pitchY;

    const icon =
      LANG_ICONS[item.name] ||
      Object.entries(LANG_ICONS).find(([k]) => k.toLowerCase() === item.name.toLowerCase())?.[1] ||
      fallbackIcon(item.name);

    const gradId = `tg-${mode}-${i}`;
    tileDefs += `
    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${esc(item.color)}" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#050914" stop-opacity="${mode === 'dark' ? '0.45' : '0.28'}"/>
    </linearGradient>`;

    const label = item.name.length > 11 ? `${item.name.slice(0, 10)}.` : item.name;
    const iconCenterOffset = (tileSize - 31) / 2;

    tilesMarkup += `
      <g>
        <rect x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" rx="13" fill="${esc(item.color)}"/>
        <rect x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" rx="13" fill="url(#${gradId})"/>
        <rect x="${x + 0.6}" y="${y + 0.6}" width="${tileSize - 1.2}" height="${tileSize - 1.2}" rx="12.4" fill="none" stroke="#ffffff" stroke-opacity="${mode === 'dark' ? '0.18' : '0.28'}" stroke-width="1"/>
        <g transform="translate(${(x + iconCenterOffset).toFixed(1)}, ${(y + iconCenterOffset).toFixed(1)}) scale(1.29)">${icon}</g>
        <text x="${x + tileSize / 2}" y="${y + tileSize + 15}" text-anchor="middle" class="mono" font-size="11" font-weight="600" fill="${t.textSecondary}">${esc(label)}</text>
      </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="Tech Stack">
  <defs>
    ${tileDefs}
  </defs>
  <style>
    .mono { font-family: ui-monospace, 'JetBrains Mono', 'Fira Code', SFMono-Regular, Menlo, Consolas, monospace; }
  </style>
  ${tilesMarkup}
</svg>`;
}

async function writeDualTheme(baseName, generatorFn) {
  await fs.writeFile(path.join(OUT_DIR, `${baseName}-dark.svg`), generatorFn('dark'), 'utf8');
  await fs.writeFile(path.join(OUT_DIR, `${baseName}-light.svg`), generatorFn('light'), 'utf8');
}

async function main() {
  if (!USERNAME) {
    throw new Error('Missing GITHUB_USER environment variable.');
  }

  const { user, pinnedRepos, trafficViews } = await fetchGitHubData();
  const stats = computeStats(user, pinnedRepos, trafficViews);
  const avatarDataUri = await fetchImageBase64(user.avatarUrl);

  await fs.mkdir(OUT_DIR, { recursive: true });

  await writeDualTheme('living-identity', (m) => generateLivingIdentitySVG(stats, avatarDataUri, m));
  await writeDualTheme('solar-system', (m) => generateSolarSystemSVG(stats, avatarDataUri, m));

  // Compact HUD diamond marker for natively responsive Markdown headings
  await writeDualTheme('hud-marker', (m) => generateHudMarkerSVG(m));

  // Vector icons for Focus bullets (replacing emojis)
  for (const kind of ['build', 'explore', 'ask']) {
    await writeDualTheme(`icon-${kind}`, (m) => generateFocusIconSVG(kind, m));
  }

  // Custom matching SVG buttons (no redundant repo counter pill)
  await writeDualTheme('btn-email', (m) => generateActionPillSVG('EMAIL', 'mail', THEMES[m].accent, m));
  await writeDualTheme('btn-linkedin', (m) => generateActionPillSVG('LINKEDIN', 'linkedin', THEMES[m].accentBlue, m));
  await writeDualTheme('btn-all-repos', (m) =>
    generateActionPillSVG(`VIEW ALL PUBLIC REPOSITORIES (${stats.repoCount}) →`, 'repos', THEMES[m].accent, m)
  );

  // Custom HUD contribution snake matching our palette
  await writeDualTheme('contribution-snake', (m) => generateContributionSnakeSVG(stats, m));

  // Self-hosted dynamic tech stack grid (parsed from README + detected repo languages)
  const techStackItems = await buildTechStackItems(stats);
  await writeDualTheme('tech-stack', (m) => generateTechStackSVG(techStackItems, m));

  // Clickable pinned project cards
  const cardRepos = [...stats.pinnedRepos];
  for (const r of stats.repos) {
    if (cardRepos.length >= 2) break;
    if (!cardRepos.some((p) => p.name.toLowerCase() === r.name.toLowerCase())) {
      cardRepos.push({ ...r, coverDataUri: '' });
    }
  }
  for (let i = 0; i < Math.min(cardRepos.length, 6); i++) {
    await writeDualTheme(`repo-card-${i}`, (m) => generateRepoCardSVG(cardRepos[i], m));
  }

  console.log('Generated upgraded profile SVGs in dist/:', {
    login: stats.login,
    repos: stats.repoCount,
    contributions: stats.contributions,
    trafficViews: stats.trafficViews,
    pinnedCards: cardRepos.map((r) => r.nameWithOwner || r.name),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
