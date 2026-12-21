import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {books, t} from './i18n.js';

test('Navigation across tabs and 66 books',async()=>{
  const tabs=['#biblia','#historico','#backup'].map(hash=>({
    hash,setAttribute(){this.active=true},removeAttribute(){this.active=false}
  }));
  const panel={querySelector(){return {focus(){}}}};
  let onChange;
  Object.assign(globalThis,{
    document:{querySelector:()=>panel,querySelectorAll:()=>tabs},
    history:{},location:{hash:''},scrollY:0,scrollTo(x,y){globalThis.scrollY=y},
    window:{localStorage:{getItem(){return this.value??null},setItem(k,v){this.value=v}},addEventListener:(event,fn)=>{if(event==='hashchange') onChange=fn}}
  });
  const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
  const [,src,number]=html.match(/src="(app[.]js[?]v=([0-9]+[.][0-9]+(?:[.][0-9]+)?))"/);
  assert.ok(html.includes('style.css?v='+number+'"'));
  if(process.env.GIT_VERSION) assert.equal('v'+number,process.env.GIT_VERSION);
  await import('./'+src);
  const openPage=hash=>{location.hash=hash; onChange();return panel.innerHTML};
  assert.equal(panel.innerHTML.match(/href="#livro/g).length,66);
  assert.ok(panel.innerHTML.includes('<header><h1>'+t('appName')+'</h1></header><div class="filters">'));
  for(const book of books){
    const html=openPage('#livro/'+book.id);
    assert.ok(html.includes(book.name));
    assert.equal(html.match(/data-chapter=/g).length,book.chapters);
    assert.ok(html.includes('href="#biblia"'));
    assert.ok(openPage('#biblia').includes(t('greekTitle')));
  }
  globalThis.scrollY=160;
  openPage('#livro/19');
  globalThis.scrollY=940;
  assert.ok(openPage('#historico').startsWith('<header><h1>'+t('history')+'</h1></header>'));
  assert.equal(tabs[0].hash,'#livro/19');
  const backup=openPage('#backup');
  assert.ok(backup.startsWith('<header><h1>'+t('backup')+'</h1></header>'));
  assert.ok(backup.includes(t('versionLabel')+'</h2><p class="latest">v'+number+'</p>'));
  assert.ok(backup.indexOf(t('versionLabel'))>backup.indexOf(t('deleteLabel')));
  assert.match(openPage(tabs[0].hash),/data-chapter="150"/);
  assert.equal(scrollY,940);
  assert.equal(tabs[0].active,true);
  openPage('#biblia');
  assert.equal(scrollY,160);
  openPage('#backup');
  assert.equal(tabs[0].hash,'#biblia');
  assert.ok(openPage(tabs[0].hash).includes(t('greekTitle')));
  assert.ok(openPage('#livro/99').includes(t('appName')));
  const setFilter=filter=>panel.onclick({target:{closest:()=>({dataset:{filter}})}});
  for(const i of [1,2]){setFilter(i);assert.ok(panel.innerHTML.includes(t("emptyFilter")))}
  setFilter(0);assert.equal(panel.innerHTML.match(/href="#livro/g).length,66);
});
