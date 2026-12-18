// The demo field also holds native releases. Only known browser experiences
// belong inside a workstation window. Keep each lesson's query and fragment.
const names = new Map([
  ['preflight-review', 'Preflight'],
  ['smartphrase-builder', 'SmartPhrase Builder'],
  ['project-atlas', 'Project Atlas'],
  ['resume-tailor', 'Resume Tailor'],
  ['mathematical-expression-atlas', 'Math Atlas'],
  ['code-language-library', 'Code Language Library'],
  ['gardening-field-guide', 'Practical Gardening Guide'],
  ['philosophy-atlas', 'Philosophy Atlas'],
  ['map-marker-studio', 'Map Marker Studio'],
  ['productivity-methods-atlas', 'Productivity Methods Atlas'],
  ['trade-craft-card-library', 'Trade Craft Card Library'],
  ['big-peckture-studio', 'Big Peckture Studio'],
]);

export function demoName(slug) {
  return names.get(slug);
}

// Only directory launches jump to a particular activity. Notes and cases
// can still link to any other lesson, or to the app's own home page.
export function directoryDemo(href) {
  const route = demoRoute(href);
  if (!route) return;
  const url = new URL(route.url, 'https://ppeck.me');
  if (url.hash || route.remote) return route.url;
  switch (route.slug) {
    case 'smartphrase-builder': url.searchParams.set('example', 'follow-up'); break;
    case 'preflight-review': url.hash = 'emr'; break;
    case 'mathematical-expression-atlas': url.hash = 'card/population-sample'; break;
    case 'productivity-methods-atlas': url.hash = 'playground-value-stream-lean'; break;
  }
  return url.pathname + url.search + url.hash;
}

export function demoRoute(href) {
  if (!href || !/^(?:\/(?!\/)|https:\/\/)/.test(href)) return null;
  const url = new URL(href, 'https://ppeck.me');
  if (url.username || url.password) return null;
  if (url.origin === 'https://bigpeckturestudio.com')
    return { slug: 'big-peckture-studio', url: url.href, remote: true };
  if (url.origin !== 'https://ppeck.me') return null;
  const path = url.pathname.replace(/^\/(?:demo\/)?mathcards\/?$/, '/demo/mathcards/index.html');
  const bundle = path.match(/^\/demo\/([\w-]+)(?:\/|$)/)?.[1];
  if (!bundle) return null;
  const slug = bundle === 'mathcards' ? 'mathematical-expression-atlas' : bundle;
  if (!names.has(slug) || ['resume-tailor','project-atlas','big-peckture-studio'].includes(slug)) return null;
  return { slug, url: path + url.search + url.hash, remote: false };
}
