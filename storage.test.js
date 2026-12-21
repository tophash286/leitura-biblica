import {t} from './i18n.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgress,groupByDate,updateChapter} from './reading.js';
import {serializeProgress,parseBackup,isBackupDue} from './storage.js';

test('CA10–11 | round trip and invalid backups',()=>{
  const d=createProgress();
  updateChapter(d,1,1,1);
  updateChapter(d,66,22,2);
  assert.deepEqual(parseBackup(serializeProgress(d)),d);
  for(const edit of [x=>x.versao++,x=>delete x.livros[33],x=>x.livros[1].pop(),
    x=>x.livros[66][21].estado=3,x=>x.livros[1][0].conclusao='2026-01-01',
    x=>x.livros[66][21].conclusao='2026-02-29',x=>x.inicio='today']){
    const copy=JSON.parse(serializeProgress(d));
    edit(copy);
    assert.throws(()=>parseBackup(JSON.stringify(copy)));
  }
  assert.throws(()=>parseBackup('{'));
});
test('CA12 | reminder on day 30',()=>{
  const d=createProgress('2026-03-01');
  assert.equal(isBackupDue(d,'2026-03-30'),false);
  assert.equal(isBackupDue(d,'2026-03-31'),true);
  d.lastExport='2026-03-31';
  assert.equal(isBackupDue(d,'2026-04-29'),false);
  assert.equal(isBackupDue(d,'2026-04-30'),true);
});
test('CA13 | group, edit and remove',()=>{
  const d=createProgress();
  updateChapter(d,1,1,2,'2026-01-01');
  updateChapter(d,2,2,2,'2026-02-01');
  assert.deepEqual(groupByDate(d).map(([date])=>date),['2026-02-01','2026-01-01']);
  updateChapter(d,1,1,2,'2026-02-01');
  assert.equal(groupByDate(d)[0][1].length,2);
  updateChapter(d,2,2,0);
  assert.equal(groupByDate(d)[0][1].length,1);
});
test('CA08,10,11,15 | reload, export, delete and restore',async()=>{
  const field={click(){}},panel={querySelector:q=>q==='#file'?field:{focus(){}}};
  const tabs=['#biblia','#historico','#backup'].map(hash=>({hash,setAttribute(){},removeAttribute(){}}));
  let onChange,ok=false,warning,file;
  const localStorage={getItem(){return this.value??null},setItem(k,v){this.value=v}};
  Object.assign(globalThis,{document:{querySelector:()=>panel,querySelectorAll:()=>tabs},
    history:{},location:{hash:'#livro/1'},scrollY:0,scrollTo(){},confirm:()=>ok,alert:m=>warning=m,
    window:{localStorage,addEventListener(e,fn){if(e==='hashchange') onChange=fn}}});
  Object.defineProperty(globalThis,'navigator',{value:{canShare:()=>true,share:async a=>file=a.files[0]}});
  const click=(id, dataset={})=>panel.onclick({target:{closest:()=>({id,dataset,setAttribute(){}})}});
  await import('./app.js?first');
  click('',{chapter:'1'});click('',{chapter:'1'});click('',{chapter:'2'});
  await import('./app.js?second');
  assert.match(panel.innerHTML,/data-chapter="1" data-status="2"/);
  assert.match(panel.innerHTML,/data-chapter="2" data-status="1"/);
  location.hash='#historico';onChange();
  assert.match(panel.innerHTML,/data-record="1" data-number="1"/);
  assert.doesNotMatch(panel.innerHTML,/data-status="2"/);
  location.hash='#backup';onChange();
  await click('exportBackup');
  const saved=localStorage.value;
  assert.equal(await file.text(),saved);
  click('clearProgress');assert.equal(localStorage.value,saved);
  ok=true;click('clearProgress');
  const empty=localStorage.value;
  assert.notEqual(empty,saved);
  click('importBackup');field.files=[new File(['{}'],'erro.json')];await field.onchange();
  assert.equal(warning,t("invalidBackup"));assert.equal(localStorage.value,empty);
  ok=false;field.files=[file];await field.onchange();assert.equal(localStorage.value,empty);
  ok=true;await field.onchange();assert.equal(localStorage.value,saved);
});
