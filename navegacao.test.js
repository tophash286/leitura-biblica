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
    history:{},location:{hash:''},scrollY:0,scrollTo(){},
    window:{localStorage:{getItem(){return this.valor??null},setItem(k,v){this.valor=v}},addEventListener:(evento,fn)=>{if(evento==='hashchange') mudar=fn}}
  });
  await import('./app.js');
  const abrir=hash=>{location.hash=hash; mudar();return painel.innerHTML};
  assert.equal(painel.innerHTML.match(/href="#livro/g).length,66);
  for(const livro of livros){
    const html=abrir('#livro/'+livro.id);
    assert.ok(html.includes(livro.nome));
    assert.equal(html.match(/data-cap=/g).length,livro.capitulos);
    assert.ok(html.includes('href="#biblia"'));
    assert.ok(abrir('#biblia').includes('Escrituras Gregas'));
  }
  assert.match(abrir('#historico'),/Histórico/);
  assert.match(abrir('#backup'),/Backup/);
  assert.match(abrir('#livro/99'),/Leitura bíblica/);
  const filtrar=filtro=>painel.onclick({target:{closest:()=>({dataset:{filtro}})}});
  for(const i of [1,2]){filtrar(i);assert.match(painel.innerHTML,/Sem livros/)}
  filtrar(0);assert.equal(painel.innerHTML.match(/href="#livro/g).length,66);
});
