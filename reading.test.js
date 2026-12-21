import test from 'node:test';
import assert from 'node:assert/strict';
import {books} from './i18n.js';
import {createProgress,updateChapter,getBookStatus,localDate} from './reading.js';

test('Catalog and groups',()=>{
  assert.equal(books.length,66);
  assert.equal(new Set(books.map(l=>l.abbreviation)).size,66);
  for(const [group,n,total] of [['hebrew',39,929],['greek',27,260]]){
    const sectionBooks=books.filter(l=>l.group===group);
    assert.equal(sectionBooks.length,n);
    assert.equal(sectionBooks.reduce((s,l)=>s+l.chapters,0),total);
  }
});
test('CA01–05 | all books including single chapters',()=>{
  const p=createProgress();
  for(const {id,chapters} of books){
    assert.equal(getBookStatus(p,id),0);
    updateChapter(p,id,1,1);
    assert.equal(getBookStatus(p,id),1);
    for(let i=1;i<=chapters;i++){
      updateChapter(p,id,i,2,'2026-12-21');
      assert.equal(getBookStatus(p,id),i===chapters?2:1);
    }
    updateChapter(p,id,1,1);
    assert.equal(getBookStatus(p,id),1);
    assert.equal(p.books[id][0].completedOn,null);
    for(let i=1;i<=chapters;i++) updateChapter(p,id,i,0);
    assert.equal(getBookStatus(p,id),0);
  }
});
test('Local date, editing and reset',()=>{
  const p=createProgress();
  updateChapter(p,1,1,2);
  assert.equal(p.books[1][0].completedOn,localDate());
  updateChapter(p,1,1,2,'2024-02-29');
  assert.equal(p.books[1][0].completedOn,'2024-02-29');
  updateChapter(p,1,1,0);
  assert.equal(p.books[1][0].completedOn,null);
});
test('Independent states and JSON serialization',()=>{
  const p=createProgress();
  updateChapter(p,1,1,1);
  updateChapter(p,1,2,1);
  assert.deepEqual(p.books[1].slice(0,3).map(c=>c.status),[1,1,0]);
  assert.equal(getBookStatus(p,2),0);
  assert.deepEqual(JSON.parse(JSON.stringify(p)),p);
});
test('Invalid input leaves progress intact',()=>{
  const p=createProgress(), before=JSON.stringify(p);
  for(const args of [[67,1,1],[1,51,2],[1,0,1],[1,1,3],[1,1,2,'2026-02-29']])
    assert.throws(()=>updateChapter(p,...args),RangeError);
  assert.equal(JSON.stringify(p),before);
});

import {updateChapters} from './reading.js';
test('CA06 | nonadjacent chapters and invalid batches',()=>{
  const p=createProgress();
  updateChapters(p,1,[1,3],2,'2026-12-01');
  assert.deepEqual(p.books[1].slice(0,3).map(c=>c.completedOn),['2026-12-01',null,'2026-12-01']);
  assert.throws(()=>updateChapters(p,1,[2,51],1));
  assert.equal(p.books[1][1].status,0);
});
test('CA07 | preserve dates, overwrite and reset',()=>{
  const p=createProgress(), group=[1,2,3,4];
  updateChapter(p,8,2,2,'2026-10-10');
  updateChapters(p,8,group,2,'2026-11-11',true);
  assert.equal(getBookStatus(p,8),2);
  assert.equal(p.books[8][1].completedOn,'2026-10-10');
  updateChapters(p,8,group,2,'2026-11-11',false);
  assert.ok(p.books[8].every(c=>c.completedOn==='2026-11-11'));
  for(const status of [1,0]){
    updateChapters(p,8,group,status);
    assert.ok(p.books[8].every(c=>c.status===status && c.completedOn===null));
  }
});
