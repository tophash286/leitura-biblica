import {t} from './i18n.js';
// Chrome runs in CI only. The site has no Playwright dependency.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';

const root='/leitura-biblica/';
const types={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png'};
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const name=path.slice(root.length)||'index.html';
  if(!path.startsWith(root)||!/^([a-zA-Z0-9-]+)\.(html|css|js|svg|png)$/.test(name)){
    res.writeHead(404).end();return;
  }
  res.setHeader('Content-Type',types[name.split('.')[1]]+'; charset=utf-8');
  res.end(readFileSync(new URL(name,import.meta.url)));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+root;
let browser;
try{
  browser=await chromium.launch({channel:'chrome'});
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  await page.goto(url+'#backup');
  await page.getByText(t('offlineReady'),{exact:true}).waitFor({timeout:15000});
  assert.deepEqual(await page.locator('nav a').allTextContents(),[t('bible'),t('history'),t('backup')]);
  await page.close();
  await context.setOffline(true);
  server.close();
  const offlinePage=await context.newPage();
  await offlinePage.goto(url);
  for (const rel of ["icon","apple-touch-icon"]) {
    const size = await offlinePage.locator("link[rel="+rel+"]").evaluate(async link => {
      const image = new Image();
      image.src = link.href;
      await image.decode();
      return image.naturalWidth;
    });
    assert.ok(rel === "icon" ? size > 0 : size === 180);
  }
  await offlinePage.locator('[href="#livro/1"]').tap();
  const chapter=offlinePage.locator('[data-chapter="1"]');
  await chapter.tap();
  await chapter.tap();
  await offlinePage.reload();
  assert.equal(await chapter.getAttribute('data-status'),'2');
  await offlinePage.locator('[href="#historico"]').tap();
  await offlinePage.locator('[data-record="1"][data-number="1"]').waitFor();
  await offlinePage.locator('nav a').first().tap();
  await chapter.waitFor();
  assert.equal(await offlinePage.locator('[data-chapter]').count(),50);
  console.log('CA09 OK — offline reopening, reading, reload and history.');
}finally{
  server.close();
  await browser?.close();
}
