import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');

const errors = [];

function err(msg) {
  errors.push(msg);
}

function loadYaml(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    err(`Missing data file: src/data/${filename}`);
    return null;
  }
  try {
    return yaml.load(fs.readFileSync(fullPath, 'utf8'));
  } catch (e) {
    err(`Invalid YAML in src/data/${filename}: ${e.message}`);
    return null;
  }
}

function checkImage(imgPath, context) {
  if (!imgPath || typeof imgPath !== 'string') {
    err(`${context}: missing image path`);
    return;
  }
  if (!imgPath.startsWith('/')) {
    err(`${context}: image path must start with '/' (got "${imgPath}")`);
    return;
  }
  const diskPath = path.join(PUBLIC_DIR, imgPath.slice(1));
  if (!fs.existsSync(diskPath)) {
    err(`${context}: image file not found at public${imgPath}`);
  }
}

function checkUrl(url, context) {
  if (!url || typeof url !== 'string') {
    err(`${context}: missing URL`);
    return;
  }
  if (!/^(https?:\/\/|mailto:|\/)/.test(url)) {
    err(`${context}: invalid URL "${url}"`);
  }
}

// 1. Check CNAME
const cnamePath = path.join(PUBLIC_DIR, 'CNAME');
if (!fs.existsSync(cnamePath) || !fs.readFileSync(cnamePath, 'utf8').trim()) {
  err('public/CNAME is missing or empty (required for GitHub Pages custom domain)');
}

// 2. Validate site.yaml
const site = loadYaml('site.yaml');
if (site) {
  if (!site.title) err('site.yaml: missing title');
  checkImage(site.logo?.src, 'site.yaml logo');
  checkImage(site.home?.backgroundImage, 'site.yaml home.backgroundImage');
  checkImage(site.footer?.backgroundImage, 'site.yaml footer.backgroundImage');
  for (const [i, nav] of (site.nav || []).entries()) {
    if (!nav.label || !nav.href) err(`site.yaml nav[${i}]: missing label or href`);
  }
  for (const [i, social] of (site.footer?.socials || []).entries()) {
    if (!social.label || !social.icon) err(`site.yaml socials[${i}]: missing label or icon`);
    checkUrl(social.url, `site.yaml socials[${i}]`);
  }
}

// 3. Validate shows.yaml
const shows = loadYaml('shows.yaml');
if (shows) {
  for (const bucket of ['upcoming', 'past']) {
    if (!Array.isArray(shows[bucket])) {
      err(`shows.yaml: "${bucket}" must be an array`);
      continue;
    }
    for (const [i, show] of shows[bucket].entries()) {
      if (!Array.isArray(show?.lines) || show.lines.length === 0) {
        err(`shows.yaml ${bucket}[${i}]: must have a non-empty "lines" array`);
      }
    }
  }
}

// 4. Validate albums.yaml
const albums = loadYaml('albums.yaml');
if (albums) {
  const slugs = new Set();
  for (const [i, album] of (albums.items || []).entries()) {
    if (!album.slug || !/^[a-z0-9-]+$/.test(album.slug)) {
      err(`albums.yaml items[${i}]: invalid slug "${album.slug}"`);
    } else if (slugs.has(album.slug)) {
      err(`albums.yaml: duplicate slug "${album.slug}"`);
    } else {
      slugs.add(album.slug);
    }
    if (!album.title) err(`albums.yaml items[${i}]: missing title`);
    checkImage(album.cover, `albums.yaml "${album.slug}" cover`);
    if (album.backgroundImage) {
      checkImage(album.backgroundImage, `albums.yaml "${album.slug}" backgroundImage`);
    }
  }
}

// 5. Validate recordings.yaml
const recordings = loadYaml('recordings.yaml');
if (recordings) {
  const slugs = new Set();
  for (const [i, rec] of (recordings.items || []).entries()) {
    if (!rec.slug || !/^[a-z0-9-]+$/.test(rec.slug)) {
      err(`recordings.yaml items[${i}]: invalid slug "${rec.slug}"`);
    } else if (slugs.has(rec.slug)) {
      err(`recordings.yaml: duplicate slug "${rec.slug}"`);
    } else {
      slugs.add(rec.slug);
    }
    if (!rec.title) err(`recordings.yaml items[${i}]: missing title`);
    checkImage(rec.cover, `recordings.yaml "${rec.slug}" cover`);
  }
}

// 6. Validate videos.yaml
const videos = loadYaml('videos.yaml');
if (videos) {
  for (const [i, sec] of (videos.sections || []).entries()) {
    if (!Array.isArray(sec.videos) || sec.videos.length === 0) {
      err(`videos.yaml sections[${i}]: must have at least one video`);
      continue;
    }
    for (const [j, vid] of sec.videos.entries()) {
      const id = typeof vid === 'string' ? vid : vid?.id;
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
        err(`videos.yaml sections[${i}].videos[${j}]: invalid YouTube ID "${id}"`);
      }
    }
  }
}

// 7. Validate press.yaml
const press = loadYaml('press.yaml');
if (press) {
  for (const [i, item] of (press.items || []).entries()) {
    if (!Array.isArray(item.blocks) || item.blocks.length === 0) {
      err(`press.yaml items[${i}]: must have non-empty "blocks"`);
    }
    if (item.image?.src) {
      checkImage(item.image.src, `press.yaml items[${i}] image`);
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Validation failed with ${errors.length} error(s):\n`);
  for (const e of errors) console.error(`  • ${e}`);
  process.exit(1);
}

console.log('✅ All content YAML files, slugs, links, and local images validated cleanly.');
