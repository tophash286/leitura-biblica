import test from 'node:test';
import assert from 'node:assert/strict';
import {dataLocal} from './leitura.js';

test('Toques, confirmação, seleção prolongada e data manual',async()=>{
  const alvo={dataset:{cap:'1'},setAttribute(){},removeAttribute(){}};
  const painel={querySelector:()=>({focus(){}}),querySelectorAll:()=>[alvo]};
  const campo={},texto={},menu={};
  const modal={
    set innerHTML(html){campo.value=html.match(/type="date" value="([^"]+)"/)[1]},
    querySelector:q=>q==='[type=date]'?campo:q==='#diaTexto'?texto:{},
    showModal(){this.open=true},close(){this.open=false}
  };
  let confirma=false,perguntas=0;
  Object.assign(globalThis,{
    document:{querySelector:q=>({'#painel':painel,dialog:modal,nav:menu})[q],
      querySelectorAll:()=>[{hash:'#biblia',setAttribute(){}}]},
    history:{},location:{hash:'#livro/1'},scrollY:0,scrollTo(){},
    window:{localStorage:{getItem(){return this.valor??null},setItem(k,v){this.valor=v}},addEventListener(){}},confirm(){perguntas++;return confirma}
  });
  await import('./app.js');
  const evento={target:{closest:()=>alvo},button:0};
  const tocar=()=>painel.onclick(evento);
  const editar=()=>painel.onclick({target:{closest:()=>({id:'editar',dataset:{}})}});
  async function segurar(){
    painel.onpointerdown(evento);
    await new Promise(resolve=>setTimeout(resolve,540));
    painel.onpointerup();tocar();
    assert.equal(menu.hidden,true);
    editar();assert.equal(modal.open,true);
  }
  tocar();assert.equal(alvo.dataset.estado,'1');
  tocar();assert.equal(alvo.dataset.estado,'2');
  assert.equal(perguntas,0);assert.ok(!modal.open);
  tocar();assert.equal(perguntas,1);assert.equal(alvo.dataset.estado,'2');
  await segurar();assert.equal(campo.value,dataLocal());
  campo.value='2025-01-03';campo.onchange();
  assert.match(texto.textContent,/03\/01\/2025/);
  modal.onclick({target:{closest:()=>({hasAttribute:()=>true,dataset:{estado:'2'}})}});
  await segurar();assert.equal(campo.value,'2025-01-03');
  modal.close();painel.onclick({target:{closest:()=>({id:'cancelar',dataset:{}})}});
  confirma=true;tocar();assert.equal(alvo.dataset.estado,'0');
});
