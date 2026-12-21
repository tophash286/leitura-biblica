import test from 'node:test';
import assert from 'node:assert/strict';
import {livros} from './livros.js';
import {criarProgresso,alterarCapitulo,estadoLivro,dataLocal} from './leitura.js';

test('Catálogo e divisão',()=>{
  assert.equal(livros.length,66);
  assert.equal(new Set(livros.map(l=>l.sigla)).size,66);
  for(const [grupo,n,total] of [['hebraico',39,929],['grego',27,260]]){
    const lista=livros.filter(l=>l.grupo===grupo);
    assert.equal(lista.length,n);
    assert.equal(lista.reduce((s,l)=>s+l.capitulos,0),total);
  }
});
test('CA01–05 | todos os livros, incluindo os de capítulo único',()=>{
  const p=criarProgresso();
  for(const {id,capitulos} of livros){
    assert.equal(estadoLivro(p,id),0);
    alterarCapitulo(p,id,1,1);
    assert.equal(estadoLivro(p,id),1);
    for(let i=1;i<=capitulos;i++){
      alterarCapitulo(p,id,i,2,'2026-12-21');
      assert.equal(estadoLivro(p,id),i===capitulos?2:1);
    }
    alterarCapitulo(p,id,1,1);
    assert.equal(estadoLivro(p,id),1);
    assert.equal(p.livros[id][0].conclusao,null);
    for(let i=1;i<=capitulos;i++) alterarCapitulo(p,id,i,0);
    assert.equal(estadoLivro(p,id),0);
  }
});
test('Data local, edição e remoção',()=>{
  const p=criarProgresso();
  alterarCapitulo(p,1,1,2);
  assert.equal(p.livros[1][0].conclusao,dataLocal());
  alterarCapitulo(p,1,1,2,'2024-02-29');
  assert.equal(p.livros[1][0].conclusao,'2024-02-29');
  alterarCapitulo(p,1,1,0);
  assert.equal(p.livros[1][0].conclusao,null);
});
test('Atividades independentes e serialização JSON',()=>{
  const p=criarProgresso();
  alterarCapitulo(p,1,1,1);
  alterarCapitulo(p,1,2,1);
  assert.deepEqual(p.livros[1].slice(0,3).map(c=>c.estado),[1,1,0]);
  assert.equal(estadoLivro(p,2),0);
  assert.deepEqual(JSON.parse(JSON.stringify(p)),p);
});
test('Dados inválidos não alteram o progresso',()=>{
  const p=criarProgresso(), antes=JSON.stringify(p);
  for(const args of [[67,1,1],[1,51,2],[1,0,1],[1,1,3],[1,1,2,'2026-02-29']])
    assert.throws(()=>alterarCapitulo(p,...args),RangeError);
  assert.equal(JSON.stringify(p),antes);
});

import {alterarGrupo} from './leitura.js';
test('CA06 | alterar capítulos não consecutivos e recusar lote inválido',()=>{
  const p=criarProgresso();
  alterarGrupo(p,1,[1,3],2,'2026-12-01');
  assert.deepEqual(p.livros[1].slice(0,3).map(c=>c.conclusao),['2026-12-01',null,'2026-12-01']);
  assert.throws(()=>alterarGrupo(p,1,[2,51],1));
  assert.equal(p.livros[1][1].estado,0);
});
test('CA07 | preservar datas, substituir e reiniciar livro',()=>{
  const p=criarProgresso(), grupo=[1,2,3,4];
  alterarCapitulo(p,8,2,2,'2026-10-10');
  alterarGrupo(p,8,grupo,2,'2026-11-11',true);
  assert.equal(estadoLivro(p,8),2);
  assert.equal(p.livros[8][1].conclusao,'2026-10-10');
  alterarGrupo(p,8,grupo,2,'2026-11-11',false);
  assert.ok(p.livros[8].every(c=>c.conclusao==='2026-11-11'));
  for(const estado of [1,0]){
    alterarGrupo(p,8,grupo,estado);
    assert.ok(p.livros[8].every(c=>c.estado===estado && c.conclusao===null));
  }
});
