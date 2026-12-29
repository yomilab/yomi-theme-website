# Yomi Theme Website

Public website for **Yomi Theme** (`https://theme.yomilab.app/`) — open-source reading-first themes by [Yomi Lab](https://github.com/yomilab), starting with [Yomi Reading for Obsidian](https://theme.yomilab.app/obsidian/).

## Stack

- Static **Astro** multi-page site (`output: 'static'`, `trailingSlash: 'always'`)
- Cloudflare **Workers static assets** (`wrangler.toml`)
- Automated sitemap (`@astrojs/sitemap`), `robots.txt`, `llms.txt`, `1200×630` Open Graph card, and build-time SEO verification tests

## Commands

```bash
npm install
npm test             # copy, CSS grammar, and token checks
npm run dev          # http://127.0.0.1:5175/
npm run social:image # regenerate public/images/og/yomi-theme-og.png + apple-touch-icon.png
npm run build        # astro check + astro build + dist HTML/SEO verification
```

## License

MIT © Yomi Lab
