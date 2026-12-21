import test from 'node:test';
import assert from 'node:assert/strict';
import {criarProgresso,alterarCapitulo} from './leitura.js';
import {lerBackup,historico,lembrar} from './storage.js';

test('CA10–11 | cópia completa e rejeição de dados inválidos',()=>{
  const d=criarProgresso();
  alterarCapitulo(d,1,1,1);
  alterarCapitulo(d,66,22,2);
  assert.deepEqual(lerBackup(JSON.stringify(d)),d);
  for(const editar of [x=>x.versao++,x=>delete x.livros[33],x=>x.livros[1].pop(),
    x=>x.livros[66][21].estado=3,x=>x.livros[1][0].conclusao='2026-01-01',
    x=>x.livros[66][21].conclusao='2026-02-29',x=>x.inicio='hoje']){
    const copia=structuredClone(d);
    editar(copia);
    assert.throws(()=>lerBackup(JSON.stringify(copia)));
  }
  assert.throws(()=>lerBackup('{'));
});
test('CA12 | lembrete no dia 30',()=>{
  const d=criarProgresso('2026-03-01');
  assert.equal(lembrar(d,'2026-03-30'),false);
  assert.equal(lembrar(d,'2026-03-31'),true);
  d.ultimaExportacao='2026-03-31';
  assert.equal(lembrar(d,'2026-04-29'),false);
  assert.equal(lembrar(d,'2026-04-30'),true);
});
test('CA13 | agrupamento, edição e remoção',()=>{
  const d=criarProgresso();
  alterarCapitulo(d,1,1,2,'2026-01-01');
  alterarCapitulo(d,2,2,2,'2026-02-01');
  assert.deepEqual(historico(d).map(([dia])=>dia),['2026-02-01','2026-01-01']);
  alterarCapitulo(d,1,1,2,'2026-02-01');
  assert.equal(historico(d)[0][1].length,2);
  alterarCapitulo(d,2,2,0);
  assert.equal(historico(d)[0][1].length,1);
});
test('CA08,10,11,15 | recarga, exportação, exclusão e restauração simuladas',async()=>{
  const campo={click(){}},painel={querySelector:q=>q==='#arquivo'?campo:{focus(){}}};
  const abas=['#biblia','#historico','#backup'].map(hash=>({hash,setAttribute(){},removeAttribute(){}}));
  let mudar,ok=false,aviso,arquivo;
  const localStorage={getItem(){return this.valor??null},setItem(k,v){this.valor=v}};
  Object.assign(globalThis,{document:{querySelector:()=>painel,querySelectorAll:()=>abas},
    history:{},location:{hash:'#livro/1'},scrollY:0,scrollTo(){},confirm:()=>ok,alert:m=>aviso=m,
    window:{localStorage,addEventListener(e,fn){if(e==='hashchange') mudar=fn}}});
  Object.defineProperty(globalThis,'navigator',{value:{canShare:()=>true,share:async a=>arquivo=a.files[0]}});
  const clicar=(id, dataset={})=>painel.onclick({target:{closest:()=>({id,dataset,setAttribute(){}})}});
  await import('./app.js?primeiro');
  clicar('',{cap:'1'});clicar('',{cap:'1'});clicar('',{cap:'2'});
  await import('./app.js?segundo');
  assert.match(painel.innerHTML,/data-cap="1" data-estado="2"/);
  assert.match(painel.innerHTML,/data-cap="2" data-estado="1"/);
  location.hash='#historico';mudar();
  assert.match(painel.innerHTML,/data-registro="1" data-numero="1"/);
  assert.doesNotMatch(painel.innerHTML,/data-estado="2"/);
  location.hash='#backup';mudar();
  await clicar('exportar');
  const salvo=localStorage.valor;
  assert.equal(await arquivo.text(),salvo);
  clicar('apagar');assert.equal(localStorage.valor,salvo);
  ok=true;clicar('apagar');
  const vazio=localStorage.valor;
  assert.notEqual(vazio,salvo);
  clicar('importar');campo.files=[new File(['{}'],'erro.json')];await campo.onchange();
  assert.match(aviso,/inválido/);assert.equal(localStorage.valor,vazio);
  ok=false;campo.files=[arquivo];await campo.onchange();assert.equal(localStorage.valor,vazio);
  ok=true;await campo.onchange();assert.equal(localStorage.valor,salvo);
});
