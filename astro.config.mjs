import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, writeFileSync } from 'node:fs';
import { sep } from 'node:path';

// Match GitHub Pages directory URLs for standalone demos in public/ during dev.
const publicIndexes = {
  name: 'local-demo-indexes',
  apply: 'serve',
  configureServer(server) {
    const directories = new Set(
      readdirSync(new URL('./public/', import.meta.url), { recursive: true })
        .filter(file => file.endsWith(sep + 'index.html'))
        .map(file => '/' + file.split(sep).join('/').slice(0, -'index.html'.length))
    );
    server.middlewares.use((req, _res, next) => {
      const path = req.url?.split('?')[0];
      if (directories.has(path)) {
        req.url = path + 'index.html' + req.url.slice(path.length);
      }
      next();
    });
  }
};

// Give Search Console a single-file fallback when it cannot fetch the XML
// child. Use the exact same filtered URL list as the primary sitemap.
const sitemapUrls = new Set();
const xmlSitemap = sitemap({
  serialize(item) {
    sitemapUrls.add(item.url);
    return item;
  }
});
const textSitemap = {
  name: 'text-sitemap',
  hooks: {
    'astro:build:done'({ dir }) {
      writeFileSync(new URL('sitemap.txt', dir), [...sitemapUrls].join('\n') + '\n');
      sitemapUrls.clear();
    }
  }
};

export default defineConfig({
  site: 'https://ppeck.me',
  devToolbar: { enabled: false },
  vite: { plugins: [publicIndexes] },
  integrations: [mdx(), xmlSitemap, textSitemap],
  output: 'static',
  build: {
    assets: 'assets'
  }
});
