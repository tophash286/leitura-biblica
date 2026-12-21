import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ler=nome=>readFileSync(new URL(nome,import.meta.url),'utf8');

test('Cache e publicação incluem os recursos da versão atual',async()=>{
  const base='https://exemplo.invalid/leitura-biblica/';
  const versao=ler('index.html').match(/app[.]js[?]v=([.0-9]+)/)[1];
  const eventos={},apagados=[];
  let lista=[];
  const cache={addAll:async reqs=>{lista=reqs.map(r=>r.url)}};
  const prefixo='leitura-biblica:'+base+':';
  const caches={open:async nome=>{assert.equal(nome,prefixo+versao);return cache},
    keys:async()=>['outro-projeto',prefixo+'antigo',prefixo+versao],delete:k=>apagados.push(k)};
  const self={registration:{scope:base},clients:{claim(){}},addEventListener:(k,fn)=>eventos[k]=fn};
  runInNewContext(ler('sw.js'),{self,caches,URL,Request});
  for(const etapa of ['install','activate']){
    let tarefa;
    eventos[etapa]({waitUntil:p=>tarefa=p});
    await tarefa;
  }
  assert.deepEqual(apagados,[prefixo+'antigo']);
  const esperados=['index.html','style.css?v='+versao,'app.js?v='+versao,'livros.js','leitura.js','storage.js'];
  assert.deepEqual(Array.from(lista,u=>u.slice(base.length)),esperados);
  const publicados=ler('.github/workflows/testes.yml').match(/cp (.+) public[/]/)[1].split(' ');
  assert.deepEqual(publicados.sort(),[...esperados.map(x=>x.split('?')[0]),'sw.js'].sort());
});
