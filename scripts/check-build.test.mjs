import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const origin = 'https://theme.yomilab.app';
const obsidianFile = 'obsidian/index.html';
const obsidianUrl = `${origin}/obsidian/`;
const socialImagePath = '/images/og/yomi-theme-og.png';
const publicPages = ['index.html', obsidianFile];

function html(relativePath) {
  const file = join(dist, relativePath);
  assert.equal(existsSync(file), true, `missing ${relativePath}`);
  return readFileSync(file, 'utf8');
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

function jsonLd(page) {
  return Array.from(
    page.matchAll(/<script\b[^>]*\stype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    ([, content]) => JSON.parse(content),
  );
}

function jsonLdIds(value) {
  if (value === null || typeof value !== 'object') return [];
  const ids = Object.hasOwn(value, '@id') ? [value['@id']] : [];
  return ids.concat(Object.values(value).flatMap(jsonLdIds));
}

function normalizeWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function htmlText(markup) {
  const entities = { amp: '&', apos: "'", gt: '>', lt: '<', nbsp: '\u00a0', quot: '"' };
  return markup.replace(/<[^>]*>/g, '').replace(
    /&(#x[\da-f]+|#\d+|amp|apos|gt|lt|nbsp|quot);/gi,
    (_, encoded) => {
      const entity = encoded.toLowerCase();
      if (entity.startsWith('#x')) return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
      if (entity.startsWith('#')) return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
      return entities[entity];
    },
  );
}

test('home HTML ships full static copy, metadata, and Yomi Lab brand links', () => {
  const home = html('index.html');
  assert.match(home, /<title>Yomi Theme — Quiet Reading Themes for Obsidian &amp; Beyond<\/title>/);
  assert.match(home, /rel="canonical" href="https:\/\/theme\.yomilab\.app\/"/);
  assert.match(home, /property="og:url" content="https:\/\/theme\.yomilab\.app\/"/);
  assert.match(home, /name="twitter:card" content="summary_large_image"/);
  assert.match(home, /href="\/obsidian\/"/);
  assert.match(home, /https:\/\/community\.obsidian\.md\/themes\/yomi-reading/);
  assert.match(home, /https:\/\/reader\.yomilab\.app\//);
  assert.match(home, /https:\/\/highlights\.yomilab\.app\//);
  assert.doesNotMatch(home, /<div id="root"><\/div>/);
});

test('Obsidian page includes canonical metadata, install steps, and store CTAs', () => {
  const page = html(obsidianFile);
  assert.match(page, /<title>Yomi Reading — Minimal Black &amp; White Obsidian Theme<\/title>/);
  assert.ok(page.includes(`rel="canonical" href="${obsidianUrl}"`));
  for (const lang of ['en', 'x-default']) {
    assert.ok(page.includes(`rel="alternate" hreflang="${lang}" href="${obsidianUrl}"`));
  }
  assert.ok(page.includes(`property="og:url" content="${obsidianUrl}"`));
  assert.match(page, /https:\/\/community\.obsidian\.md\/themes\/yomi-reading/);
  assert.match(page, /https:\/\/github\.com\/yomilab\/yomi-theme-obsidian/);
  assert.match(page, /aria-current="page"[^>]*>Obsidian<\/a>/);
});

test('unknown URLs get a static noindex 404 page without canonical or og:url', () => {
  const notFound = html('404.html');
  assert.match(notFound, /Page not found/);
  assert.match(notFound, /name="robots" content="noindex"/);
  assert.doesNotMatch(notFound, /rel="canonical"/);
  assert.doesNotMatch(notFound, /property="og:url"/);
  assert.doesNotMatch(notFound, /application\/ld\+json/);
});

test('generated sitemap lists exactly the two canonical public routes', () => {
  const index = html('sitemap-index.xml');
  assert.match(index, /sitemap-0\.xml/);
  const sitemap = html('sitemap-0.xml');
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url).sort();
  assert.deepEqual(locations, [`${origin}/`, obsidianUrl]);
  assert.doesNotMatch(sitemap, /404/);
});

test('public pages ship Open Graph and Twitter social card metadata', () => {
  for (const file of publicPages) {
    const metaTags = html(file).match(/<meta\b[^>]*>/g) ?? [];
    const content = (keyType, key) => {
      const tag = metaTags.find((t) => attribute(t, keyType) === key);
      return attribute(tag ?? '', 'content');
    };
    assert.equal(content('property', 'og:site_name'), 'Yomi Theme', file);
    assert.equal(content('property', 'og:image'), `${origin}${socialImagePath}`, file);
    assert.equal(content('property', 'og:image:type'), 'image/png', file);
    assert.equal(content('property', 'og:image:width'), '1200', file);
    assert.equal(content('property', 'og:image:height'), '630', file);
    const alt = content('property', 'og:image:alt');
    assert.ok(alt?.trim(), `missing og:image:alt in ${file}`);
    assert.equal(content('name', 'twitter:image'), `${origin}${socialImagePath}`, file);
    assert.equal(content('name', 'twitter:image:alt'), alt, file);
  }
});

test('built social card is a 1200x630 opaque PNG and apple-touch-icon is 180x180 PNG', () => {
  const og = readFileSync(join(dist, socialImagePath.slice(1)));
  assert.deepEqual(og.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(og.readUInt32BE(16), 1200);
  assert.equal(og.readUInt32BE(20), 630);
  assert.equal(og[25], 2, 'OG card must be opaque RGB PNG');

  const touch = readFileSync(join(dist, 'apple-touch-icon.png'));
  assert.deepEqual(touch.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(touch.readUInt32BE(16), 180);
  assert.equal(touch.readUInt32BE(20), 180);
});

test('Home JSON-LD connects Yomi Reading, WebSite, and unified Yomi Lab Organization', () => {
  const home = html('index.html');
  const nodes = jsonLd(home);
  const items = new Map(nodes.map((item) => [item['@id'], item]));
  const theme = items.get(`${origin}/obsidian/#theme`);
  const website = items.get(`${origin}/#website`);
  const org = items.get('https://yomilab.app/#organization');

  assert.equal(theme?.['@type'], 'SoftwareApplication');
  assert.equal(theme.isAccessibleForFree, true);
  assert.equal(website?.['@type'], 'WebSite');
  assert.equal(org?.['@type'], 'Organization');
  assert.equal(org.name, 'Yomi Lab');
  assert.equal(org.email, 'hello@yomilab.app');
  assert.deepEqual(org.sameAs, ['https://github.com/yomilab']);
  assert.deepEqual(theme.publisher, { '@id': org['@id'] });
  assert.deepEqual(website.publisher, { '@id': org['@id'] });
  assert.equal(Array.isArray(theme.screenshot), true);
  assert.equal(theme.screenshot.length, 2);
  for (const shotUrl of theme.screenshot) {
    const parsed = new URL(shotUrl);
    assert.equal(parsed.origin, origin);
    assert.match(parsed.pathname, /^\/_astro\/[^/]+\.webp$/);
    assert.ok(existsSync(join(dist, parsed.pathname.slice(1))), `missing built shot ${parsed.pathname}`);
  }
});

test('Obsidian JSON-LD defines FAQPage, BreadcrumbList, and matches all 5 visible FAQs', () => {
  const page = html(obsidianFile);
  const nodes = jsonLd(page);
  const items = new Map(nodes.map((item) => [item['@id'], item]));
  const webpage = items.get(`${obsidianUrl}#webpage`);
  const breadcrumb = items.get(`${obsidianUrl}#breadcrumb`);

  assert.deepEqual(webpage?.['@type'], ['WebPage', 'FAQPage']);
  assert.equal(breadcrumb?.['@type'], 'BreadcrumbList');
  assert.deepEqual(breadcrumb.itemListElement, [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
    { '@type': 'ListItem', position: 2, name: 'Obsidian', item: obsidianUrl },
  ]);
  for (const id of nodes.flatMap(jsonLdIds)) {
    assert.ok(items.has(id), `unresolved JSON-LD @id ${id}`);
  }

  const details = Array.from(page.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g), ([, c]) => c);
  assert.equal(details.length, 5);
  assert.equal(webpage.mainEntity.length, 5);

  const visible = details.map((content) => {
    const m = content.match(/^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*$/);
    assert.ok(m, 'each FAQ detail must have summary + paragraph');
    return {
      question: normalizeWhitespace(htmlText(m[1])),
      answer: normalizeWhitespace(htmlText(m[2])),
    };
  });
  const structured = webpage.mainEntity.map((entry) => ({
    question: normalizeWhitespace(entry.name),
    answer: normalizeWhitespace(entry.acceptedAnswer.text),
  }));
  assert.deepEqual(visible, structured);
});

test('footers, robots.txt, _headers, and llms.txt cross-link the Yomi Lab ecosystem', () => {
  for (const file of [...publicPages, '404.html']) {
    const footer = html(file).match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.match(footer, /href="\/llms\.txt"/, file);
    assert.match(footer, /href="https:\/\/reader\.yomilab\.app\/"/, file);
    assert.match(footer, /href="https:\/\/highlights\.yomilab\.app\/"/, file);
  }
  const llms = html('llms.txt');
  assert.match(llms, /https:\/\/theme\.yomilab\.app\/obsidian\//);
  assert.match(llms, /https:\/\/reader\.yomilab\.app\//);
  assert.match(llms, /https:\/\/highlights\.yomilab\.app\//);

  const robots = html('robots.txt');
  assert.match(robots, /Sitemap: https:\/\/theme\.yomilab\.app\/sitemap-index\.xml/);

  const headers = html('_headers');
  assert.match(headers, /X-Frame-Options: DENY/);
  assert.match(headers, /\/images\/og\/yomi-theme-og\.png/);
  assert.doesNotMatch(headers, /\/_astro\/\*/, 'must not wildcard-cache /_astro/* on Workers');
});

test('Home hero ships responsive WebP and JPEG width candidates', () => {
  const hero = html('index.html').match(/<figure\b[^>]*class="[^"]*\bshot-hero\b[^"]*"[^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? '';
  const source = hero.match(/<source\b[^>]*>/)?.[0] ?? '';
  const img = hero.match(/<img\b[^>]*>/)?.[0] ?? '';
  assert.equal(attribute(source, 'type'), 'image/webp');
  assert.equal(attribute(img, 'loading'), 'eager');
  for (const tag of [source, img]) {
    const widths = Array.from((attribute(tag, 'srcset') ?? '').matchAll(/\s(\d+)w(?:,|$)/g), ([, w]) => Number(w));
    assert.deepEqual(widths, [640, 960, 1280, 1800]);
  }
});
