import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');

test('Cache and deployment match the current version',async()=>{
  const base='https://exemplo.invalid/leitura-biblica/';
  const version=read('index.html').match(/app[.]js[?]v=([.0-9]+)/)[1];
  const events={},deleted=[];
  let cachedUrls=[];
  const cache={addAll:async reqs=>{cachedUrls=reqs.map(r=>r.url)}};
  const prefix='leitura-biblica:'+base+':';
  const caches={open:async name=>{assert.equal(name,prefix+version);return cache},
    keys:async()=>['other-project',prefix+'old',prefix+version],delete:k=>deleted.push(k)};
  const self={registration:{scope:base},clients:{claim(){}},addEventListener:(k,fn)=>events[k]=fn};
  runInNewContext(read('sw.js'),{self,caches,URL,Request});
  for(const stage of ['install','activate']){
    let task;
    events[stage]({waitUntil:p=>task=p});
    await task;
  }
  assert.deepEqual(deleted,[prefix+'old']);
  const expected=['index.html','style.css?v='+version,'app.js?v='+version,'books.js','reading.js','storage.js','i18n.js','pt-PT.js','offline.js','icon.svg','apple-touch-icon.png'];
  assert.deepEqual(Array.from(cachedUrls,u=>u.slice(base.length)),expected);
  const published=read('.github/workflows/testes.yml').match(/cp (.+) public[/]/)[1].split(' ');
  assert.deepEqual(published.sort(),[...expected.map(x=>x.split('?')[0]),'sw.js'].sort());
});
