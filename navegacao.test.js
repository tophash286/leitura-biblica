import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {livros} from './livros.js';

test('Navegação simulada pelas três abas e pelos 66 livros',async()=>{
  const abas=['#biblia','#historico','#backup'].map(hash=>({
    hash,setAttribute(){this.ativo=true},removeAttribute(){this.ativo=false}
  }));
  const painel={querySelector(){return {focus(){}}}};
  let mudar;
  Object.assign(globalThis,{
    document:{querySelector:()=>painel,querySelectorAll:()=>abas},
    history:{},location:{hash:''},scrollY:0,scrollTo(x,y){globalThis.scrollY=y},
    window:{localStorage:{getItem(){return this.valor??null},setItem(k,v){this.valor=v}},addEventListener:(evento,fn)=>{if(evento==='hashchange') mudar=fn}}
  });
  const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
  const [,src,numero]=html.match(/src="(app[.]js[?]v=([0-9]+[.][0-9]+(?:[.][0-9]+)?))"/);
  assert.ok(html.includes('style.css?v='+numero+'"'));
  if(process.env.VERSAO_GIT) assert.equal('v'+numero,process.env.VERSAO_GIT);
  await import('./'+src);
  const abrir=hash=>{location.hash=hash; mudar();return painel.innerHTML};
  assert.equal(painel.innerHTML.match(/href="#livro/g).length,66);
  assert.ok(painel.innerHTML.includes('<header><h1>Leitura bíblica</h1></header><div class="filtros">'));
  for(const livro of livros){
    const html=abrir('#livro/'+livro.id);
    assert.ok(html.includes(livro.nome));
    assert.equal(html.match(/data-cap=/g).length,livro.capitulos);
    assert.ok(html.includes('href="#biblia"'));
    assert.ok(abrir('#biblia').includes('Escrituras Gregas'));
  }
  globalThis.scrollY=160;
  abrir('#livro/19');
  globalThis.scrollY=940;
  assert.ok(abrir('#historico').startsWith('<header><h1>Histórico</h1></header>'));
  assert.equal(abas[0].hash,'#livro/19');
  const backup=abrir('#backup');
  assert.ok(backup.startsWith('<header><h1>Backup</h1></header>'));
  assert.ok(backup.includes('Versão do app</h2><p class="ultima">v'+numero+'</p></section>'));
  assert.ok(backup.indexOf('Versão do app')>backup.indexOf('Apagar todo o progresso'));
  assert.match(abrir(abas[0].hash),/data-cap="150"/);
  assert.equal(scrollY,940);
  assert.equal(abas[0].ativo,true);
  abrir('#biblia');
  assert.equal(scrollY,160);
  abrir('#backup');
  assert.equal(abas[0].hash,'#biblia');
  assert.match(abrir(abas[0].hash),/Escrituras Gregas/);
  assert.match(abrir('#livro/99'),/Leitura bíblica/);
  const filtrar=filtro=>painel.onclick({target:{closest:()=>({dataset:{filtro}})}});
  for(const i of [1,2]){filtrar(i);assert.match(painel.innerHTML,/Sem livros/)}
  filtrar(0);assert.equal(painel.innerHTML.match(/href="#livro/g).length,66);
});
