'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const mime = {'.html':'text/html', '.mjs':'text/javascript', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp'};
const server = http.createServer((req,res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep)) {res.writeHead(403).end(); return;}
  fs.readFile(file, (err,data) => {
    res.writeHead(err ? 404 : 200, {'Content-Type':(mime[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8'});
    res.end(err ? 'Not found' : data);
  });
});
async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({headless:true, args:['--no-sandbox']});
    const base = 'http://127.0.0.1:' + server.address().port;
    fs.mkdirSync(path.join(root,'qa-screenshots'), {recursive:true});
    for (const width of [390,820,1440]) {
      const context = await browser.newContext({viewport:{width,height:1000}});
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + '/sakshistorie.html?sak=byens-fellesrom');
      await page.getByRole('heading', {name:'Byens fellesrom',exact:true}).waitFor();
      assert.equal(await page.locator('.sak-articles > li').count(),3);
      assert.equal(await page.locator('svg a').count(),3);
      assert.equal(await page.locator('svg path').count(),2);
      const target = page.locator('svg a[href="#artikkel-monopoliserte-sosiale-rom"]');
      await target.focus();
      assert.equal(await target.evaluate(el => el === document.activeElement),true);
      await page.keyboard.press('Enter');
      await page.waitForURL(/#artikkel-monopoliserte-sosiale-rom$/);
      const item = page.locator('#artikkel-monopoliserte-sosiale-rom');
      assert.match(await item.innerText(),/Bygger på:.*Tvunget inn i konsumerismen.*Byen under tak/s);
      const summary = item.locator('summary');
      await summary.focus(); await page.keyboard.press('Enter');
      assert.equal(await item.locator('details').getAttribute('open'),'');
      assert.match(await item.locator('details').innerText(),/Først publisert 2026-12-31/);
      assert.match(await item.locator('details').innerText(),/2027-01-02.*Oppdatering/);
      const bounds = await page.evaluate(() => ({doc:document.documentElement.scrollWidth,view:innerWidth}));
      assert.ok(bounds.doc <= bounds.view + 2, JSON.stringify(bounds));
      await page.screenshot({path:path.join(root,'qa-screenshots','sakstre-' + width + '.png'),fullPage:true});
      for (const slug of ['2026-12-27-tvunget-inn-i-konsumerismen', '2026-12-27-byen-under-tak', '2026-12-31-monopoliserte-sosiale-rom']) {
        await page.goto(base + '/artikler/' + slug + '.html');
        await page.locator('.sak-context').waitFor();
        assert.match(await page.locator('.sak-context').innerText(), /Del av saken: Byens fellesrom/);
        if (slug.includes('monopoliserte')) assert.match(await page.locator('.sak-context').innerText(), /Bygger på:.*Tvunget.*Byen under tak/s);
      }
      const reviewed = JSON.parse(fs.readFileSync(path.join(root,'redaksjon/publisert.json'),'utf8')).artikler.filter(a => a.strom === 'Forskningshjul.json' && a.publisert_dato >= '2026-12-30');
      assert.ok(reviewed.length >= 12);
      for (const a of reviewed) {
        await page.goto(base + '/' + a.artikkel);
        assert.equal(await page.locator('h1').innerText(), a.tittel);
        const images = page.locator('article figure img');
        assert.ok(await images.count() >= 2);
        for (const image of await images.all()) {
          await image.evaluate(async el => { el.loading = 'eager'; await el.decode(); });
          assert.ok(await image.evaluate(el => el.naturalWidth > 0 && el.alt.trim().length > 0));
        }
        const size = await page.evaluate(() => ({doc:document.documentElement.scrollWidth,view:innerWidth}));
        assert.ok(size.doc <= size.view + 2, a.artikkel + ': ' + JSON.stringify(size));
        if (width === 820) await page.screenshot({path:path.join(root,'qa-screenshots','forskning-' + a.id + '.png'),fullPage:true});
      }
      await page.goto(base + '/sakshistorie.html?sak=ukjent');
      await page.getByRole('heading',{name:'Saken ble ikke funnet'}).waitFor();
      await page.route('**/data/saksregister.json', route => route.fulfill({status:500,body:'Unavailable'}));
      await page.goto(base + '/sakshistorie.html?sak=byens-fellesrom');
      await page.getByText('Sakshistorien kunne ikke lastes. Prøv igjen senere.',{exact:true}).waitFor();
      await page.goto(base + '/artikler/2026-12-31-monopoliserte-sosiale-rom.html');
      await page.locator('[data-sakshistorie]').getByText('Sakshistorien kunne ikke lastes. Prøv igjen senere.',{exact:true}).waitFor();
      assert.equal(await page.locator('[data-sakshistorie] a').getAttribute('href'),'../sakshistorie.html?sak=byens-fellesrom');
      assert.deepEqual(errors,[]);
      await context.close();
      console.log('OK sakstre: ' + width + ' px, tastatur og feiltilstander');
    }
    const context = await browser.newContext({javaScriptEnabled:false});
    const page = await context.newPage();
    await page.goto(base + '/sakshistorie.html?sak=byens-fellesrom');
    assert.equal(await page.locator('noscript').isVisible(),true);
    assert.equal(await page.getByRole('link',{name:'Paradisavisa',exact:true}).getAttribute('href'),'index.html');
    await page.goto(base + '/artikler/2026-12-31-monopoliserte-sosiale-rom.html');
    assert.equal(await page.locator('[data-sakshistorie] a').isVisible(),true);
    await page.locator('details.pa-menu summary').click();
    assert.equal(await page.getByRole('link',{name:'Saker vi følger',exact:true}).isVisible(),true);
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
run().catch(e => {console.error(e);process.exitCode=1;});
