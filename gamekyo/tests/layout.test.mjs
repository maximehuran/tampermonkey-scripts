// Tests de mise en page de Gamekyo Modern sur le vrai site (Firefox, thème sombre, lecture seule).
// Ils détectent les mises à jour du site qui cassent le script (ex. refonte de décembre 2026) :
// barre du haut vide, feuilles de style du site qui reprennent la main, colonnes sorties de la grille,
// texte illisible, notifications non reconnues.
//
//   GK_COOKIE='id_membre_cook=…; pass_membre_cook=…; PHPSESSID=…' node layout.test.mjs
//
// Sans GK_COOKIE, seuls les contrôles « visiteur » sont lancés. Ne jamais écrire le cookie dans le dépôt.
import { firefox } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const js = fs.readFileSync(process.env.GK_SCRIPT || path.join(here, '..', 'gamekyo-modern.user.js'), 'utf8');
const COOKIE = process.env.GK_COOKIE;
const BASE = 'https://www.gamekyo.com';
const PAGES = {
  accueil: '/',
  'liste des news': '/newslist.html',
  news: '/newsfr98372_jason-schreier-firaxis-serait-sur-un-nouveau-xcom-mais-fait-face-aux-licenciements.html',
  'article de blog': '/blog_article488705.html',
  tests: '/reviewlist.html',
};

let failures = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); if (!ok) failures++; };

const browser = await firefox.launch();
for (const logged of COOKIE ? [false, true] : [false]) {
  console.log(`\n=== ${logged ? 'connecté' : 'visiteur'}`);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  if (logged) await ctx.addCookies(COOKIE.split(/;\s*/).filter(Boolean).map((kv) => { const [name, ...v] = kv.split('='); return { name, value: v.join('='), domain: 'www.gamekyo.com', path: '/' }; }));
  await ctx.addInitScript(`window.GM_info = { script: { version: 'test' } }; localStorage.setItem('gk-modern-theme', 'dark');
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#didomi-host{display:none!important}'; document.head.appendChild(st); });
    if (window.top === window) { (() => { const run = () => { ${js} }; if (document.documentElement) run(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); run(); } }).observe(document, { childList: true }); })(); }`);
  // Lecture seule : aucune écriture ne part vers le site
  await ctx.route(/gamekyo\.com\/.*(edit_in_place_action|edit_tags|delete_|vote_action|add_comment|add_article|confirm_request|sign_out|hide_notification)/, (r) => r.abort());

  for (const [label, url] of Object.entries(PAGES)) {
    const page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForTimeout(3500);
    const r = await page.evaluate(() => {
      const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return 1; const [r, g, b] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || +a[3] > 0.5)) return c; } return 'rgb(13,17,23)'; };
      const contrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(bgOf(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
      const texts = [...document.querySelectorAll('#main-container .small-title a, #main-container .medium-title a, #main-container .element-title a, #main-container .big-title, #main-container .medium-text')]
        .filter((el) => el.getBoundingClientRect().height > 0 && el.textContent.trim().length > 3).slice(0, 60);
      const low = texts.map((el) => [contrast(el), el.textContent.trim().slice(0, 40)]).filter(([c]) => c < 4.5);
      const light = [...document.querySelectorAll('#main-container .tip-container, #main-container .element-container, #main-container .article-container')]
        .filter((el) => el.getBoundingClientRect().height > 0 && lum(bgOf(el)) > 0.5).length;
      const main = document.getElementById('main-container');
      const strayCols = [...document.querySelectorAll('[id^="column-"]')].filter((c) => c.parentElement !== main).map((c) => c.id);
      const redesign = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => /likes\.css|dark\.css|cadres_arrondis/.test(l.href) && !l.disabled && l.media !== 'not all').map((l) => l.href.split('/').pop());
      const siteNav = document.querySelector('.gkn, #gk-site-nav');
      return {
        gk: document.documentElement.classList.contains('gk'),
        navLinks: document.querySelectorAll('#gk-topbar #gk-nav a[data-key]').length,
        dupIds: document.querySelectorAll('[id="gk-nav"]').length,
        siteNavShown: siteNav ? siteNav.getBoundingClientRect().height > 0 : false,
        redesign, strayCols, low, light, checked: texts.length,
        notifs: [...document.querySelectorAll('#notification-list .notification')].filter((n) => n.offsetParent).map((n) => (n.querySelector('.gk-notif-body .gk-notif-title')?.textContent.trim().length || 0) > 5),
        account: !!document.querySelector('#gk-user-panel #account, #gk-account #sub-menu-lign'),
        // Commentaires : fond du thème (pas de bloc coloré imposé par le site)
        commentBg: [...document.querySelectorAll('.comment-list .comment-information')].filter((e) => e.offsetParent).slice(0, 5)
          .map((e) => getComputedStyle(e).backgroundColor).filter((c) => !/rgba\(0, 0, 0, 0\)|transparent/.test(c)),
      };
    });
    console.log(`-- ${label}`);
    check('script actif', r.gk);
    check('barre du haut : 5 rubriques', r.navLinks === 5, `${r.navLinks} lien(s)`);
    check('un seul #gk-nav', r.dupIds === 1, `${r.dupIds}`);
    check('menu du site masqué', !r.siteNavShown);
    check('feuilles de refonte du site désactivées', !r.redesign.length, r.redesign.join(', '));
    check('colonnes dans la grille', !r.strayCols.length, r.strayCols.join(', '));
    check(`texte lisible (${r.checked} éléments)`, !r.low.length, r.low.slice(0, 3).map(([c, t]) => `${c.toFixed(1)}:1 « ${t} »`).join(' | '));
    check('pas de bloc clair en thème sombre', r.light === 0, `${r.light} bloc(s)`);
    check('menu compte construit', r.account);
    check('commentaires sans fond imposé', !r.commentBg.length, r.commentBg.slice(0, 2).join(', '));
    if (r.notifs.length) check('notifications reconnues', r.notifs.every(Boolean), `${r.notifs.filter(Boolean).length}/${r.notifs.length}`);
    await page.close();
  }
  await ctx.close();
}
// Téléphone (décembre 2026) : le site sert sa version mobile aux navigateurs « Mobile »
{
  console.log('\n=== téléphone (Firefox Android)');
  const ctx = await browser.newContext({ viewport: { width: 412, height: 900 }, userAgent: 'Mozilla/5.0 (Android 15; Mobile; rv:159.0) Gecko/159.0 Firefox/159.0' });
  if (COOKIE) await ctx.addCookies(COOKIE.split(/;\s*/).filter(Boolean).map((kv) => { const [name, ...v] = kv.split('='); return { name, value: v.join('='), domain: 'www.gamekyo.com', path: '/' }; }));
  await ctx.addInitScript(`window.GM_info = { script: { version: 'test' } }; localStorage.setItem('gk-modern-theme', 'dark');
    if (window.top === window) { (() => { const run = () => { ${js} }; if (document.documentElement) run(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); run(); } }).observe(document, { childList: true }); })(); }`);
  await ctx.route(/gamekyo\.com\/.*(edit_in_place_action|edit_tags|delete_|vote_action|add_comment|add_article|confirm_request|sign_out|hide_notification)/, (r) => r.abort());
  for (const [label, url] of [['news', PAGES.news], ['liste des news', PAGES['liste des news']], ['article de blog', PAGES['article de blog']]]) {
    const page = await ctx.newPage();
    // La redirection vers ?version=standard interrompt le premier chargement
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch((e) => { if (!/ABORTED/.test(e.message)) throw e; });
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3500);
    const r = await page.evaluate(() => ({
      search: location.search, mobileSite: document.documentElement.classList.contains('gk-mobile-site'),
      navLinks: document.querySelectorAll('#gk-topbar #gk-nav a[data-key]').length,
      siteMenu: [...document.querySelectorAll('body > #main-menu, #gktop-menu, #header')].some((e) => e.getBoundingClientRect().height > 0),
      cols: !!document.querySelector('#main-container > [id^="column-"] .article-container, #main-container > [id^="column-"] #element-list'),
      hero: !!document.querySelector('.gk-title-hero'), user: !!document.querySelector('#gk-user-btn'),
    }));
    console.log(`-- ${label}`);
    check('barre du haut : 5 rubriques', r.navLinks === 5, `${r.navLinks}`);
    check('en-tête et menu mobiles du site masqués', !r.siteMenu);
    check('contenu dans la grille du script', r.cols);
    if (COOKIE) check('menu compte construit', r.user);
    if (label === 'article de blog') check('blog : version mobile réorganisée', r.mobileSite);
    else check('version complète (?version=standard)', /version=standard/.test(r.search) && !r.mobileSite, r.search);
    if (label === 'news') check('bandeau en fond du titre', r.hero);
    await page.close();
  }
  await ctx.close();
}

// Ordinateur connecté : blog sur une seule colonne, formulaire « Modifier » (titre non modifiable)
if (COOKIE) {
  console.log('\n=== blog connecté sur ordinateur');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addCookies(COOKIE.split(/;\s*/).filter(Boolean).map((kv) => { const [name, ...v] = kv.split('='); return { name, value: v.join('='), domain: 'www.gamekyo.com', path: '/' }; }));
  await ctx.addInitScript(`window.GM_info = { script: { version: 'test' } };
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#didomi-host{display:none!important}'; document.head.appendChild(st); });
    if (window.top === window) { (() => { const run = () => { ${js} }; if (document.documentElement) run(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); run(); } }).observe(document, { childList: true }); })(); }`);
  await ctx.route(/gamekyo\.com\/.*(edit_in_place_action|edit_tags|delete_|vote_action|add_comment|add_article|confirm_request|sign_out)/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(BASE + PAGES['article de blog'], { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(3500);
  const owner = await page.locator('.gk-owner-bar button[data-mode="edit"]').count();
  check('barre « C\'est votre article »', owner === 1);
  if (owner) {
    await page.click('.gk-owner-bar button[data-mode="edit"]');
    await page.waitForFunction(() => { const t = document.querySelector('.gk-edit-panel textarea'); return t && !t.disabled && t.value.length > 20; }, null, { timeout: 15000 }).catch(() => {});
    check('formulaire « Modifier » ouvert avec le texte', await page.evaluate(() => { const t = document.querySelector('.gk-edit-panel textarea'); return !!t && t.value.length > 20 && document.querySelector('.gk-edit-panel').getBoundingClientRect().height > 0; }));
  }
  await ctx.close();
}

// Mode nuit du site activé (localStorage gk-dark=1) mais thème Clair dans le script : le script doit rester clair
{
  console.log('\n=== mode nuit du site + thème Clair du script');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addInitScript(`localStorage.setItem('gk-dark', '1'); localStorage.setItem('gk-modern-theme', 'light'); window.GM_info = { script: { version: 'test' } };
    if (window.top === window) { (() => { const run = () => { ${js} }; if (document.documentElement) run(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); run(); } }).observe(document, { childList: true }); })(); }`);
  const page = await ctx.newPage();
  await page.goto(BASE + PAGES['article de blog'], { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(3000);
  const cls = await page.evaluate(() => document.documentElement.className);
  check('reste en thème clair', !/\bgk-dark\b/.test(cls), cls);
  await ctx.close();
}
await browser.close();
console.log(failures ? `\n${failures} échec(s)` : '\nTout est OK');
process.exit(failures ? 1 : 0);
