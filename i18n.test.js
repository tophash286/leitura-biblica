import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {books, createTranslator, formatDate, t} from './i18n.js';
import * as pt from './pt-PT.js';
import {parseBackup, serializeProgress} from './storage.js';

test('All interface messages and book labels have translations', () => {
  for (const file of ['app.js','offline.js','i18n.js','index.html']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    for (const [,key] of source.matchAll(/(?:\bt\('|data-message=")(\w+)/g)) {
      assert.ok(pt.messages[key],key);
    }
  }
  assert.equal(books.length,66);
  assert.equal(books[0].name,'Génesis');
  assert.equal(books[65].abbreviation,'Ap');
  assert.equal(formatDate('2026-01-03'),'03/01/2026');
  assert.equal(t('chapterLabel',{number:7,status:t('completed')}),'Capítulo 7, Concluído');
  assert.throws(()=>t('unknown'));
  assert.throws(()=>t('editCount'));
});

test('A different locale can reorder values without changing IDs or chapter counts', () => {
  const alternate = createTranslator({
    locale:'en-US', messages:{chapterLabel:'{status} · Chapter {number}'},
    bookLabels:{...pt.bookLabels,1:['Genesis','Gen']}
  });
  assert.equal(alternate.t('chapterLabel',{number:7,status:'Read'}),'Read · Chapter 7');
  assert.equal(alternate.formatDate('2026-01-03'),'01/03/2026');
  assert.deepEqual(alternate.books[0],{...books[0],name:'Genesis',abbreviation:'Gen'});
});

test('Version 5.0 backups round trip without any field or date changes',()=>{
  const legacy={versao:1,inicio:'2025-01-01',ultimaExportacao:'2026-01-03',livros:{}};
  for (const {id,chapters} of books) {
    legacy.livros[id]=Array.from({length:chapters},()=>({estado:0,conclusao:null}));
  }
  legacy.livros[1][0]={estado:1,conclusao:null};
  legacy.livros[66][21]={estado:2,conclusao:'2026-01-03'};
  const raw=JSON.stringify(legacy);
  const progress=parseBackup(raw);
  assert.equal(progress.books[1][0].status,1);
  assert.equal(progress.books[66][21].completedOn,'2026-01-03');
  assert.equal(serializeProgress(progress),raw);
});
