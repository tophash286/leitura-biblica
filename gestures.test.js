import test from 'node:test';
import assert from 'node:assert/strict';
import {localDate} from './reading.js';

test('Taps, confirmation, long press and date editing',async()=>{
  const target={dataset:{chapter:'1'},setAttribute(){},removeAttribute(){}};
  const panel={querySelector:()=>({focus(){}}),querySelectorAll:()=>[target]};
  const field={},text={},menu={};
  const modal={
    set innerHTML(html){field.value=html.match(/type="date" value="([^"]+)"/)[1]},
    querySelector:q=>q==='[type=date]'?field:q==='#dateText'?text:{},
    showModal(){this.open=true},close(){this.open=false}
  };
  let confirmed=false,prompts=0;
  Object.assign(globalThis,{
    document:{querySelector:q=>({'#panel':panel,dialog:modal,nav:menu})[q],
      querySelectorAll:()=>[{hash:'#biblia',setAttribute(){}}]},
    history:{},location:{hash:'#livro/1'},scrollY:0,scrollTo(){},
    window:{localStorage:{getItem(){return this.value??null},setItem(k,v){this.value=v}},addEventListener(){}},confirm(){prompts++;return confirmed}
  });
  await import('./app.js');
  const event={target:{closest:()=>target},button:0};
  const tap=()=>panel.onclick(event);
  const edit=()=>panel.onclick({target:{closest:()=>({id:'edit',dataset:{}})}});
  async function hold(){
    panel.onpointerdown(event);
    await new Promise(resolve=>setTimeout(resolve,540));
    panel.onpointerup();tap();
    assert.equal(menu.hidden,true);
    edit();assert.equal(modal.open,true);
  }
  tap();assert.equal(target.dataset.status,'1');
  tap();assert.equal(target.dataset.status,'2');
  assert.equal(prompts,0);assert.ok(!modal.open);
  tap();assert.equal(prompts,1);assert.equal(target.dataset.status,'2');
  await hold();assert.equal(field.value,localDate());
  field.value='2025-01-03';field.onchange();
  assert.match(text.textContent,/03\/01\/2025/);
  modal.onclick({target:{closest:()=>({hasAttribute:()=>true,dataset:{status:'2'}})}});
  await hold();assert.equal(field.value,'2025-01-03');
  modal.close();panel.onclick({target:{closest:()=>({id:'cancel',dataset:{}})}});
  confirmed=true;tap();assert.equal(target.dataset.status,'0');
});
