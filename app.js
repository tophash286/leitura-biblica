import {livros} from './livros.js';
import {criarProgresso,estadoLivro,alterarGrupo,dataLocal} from './leitura.js';

const dados=criarProgresso();
const painel=document.querySelector('#painel');
const abas=document.querySelectorAll('nav a');
const modal=document.querySelector('dialog');
const menu=document.querySelector('nav');
const grupos=['Escrituras Hebraico-Aramaicas','Escrituras Gregas Cristãs'];
const estados=['Por iniciar','Em progresso','Concluído'];
const filtros=['Todos','Em progresso','Concluídos'];
const posicoes=new Map();
let atual, livro, filtro=0, selecao=null;

function lista(){
  const botoes=filtros.map((nome,i)=>`<button data-filtro="${i}" aria-pressed="${i===filtro}" class="${i===filtro?'ativo':''}">${nome}</button>`).join('');
  const secoes=grupos.map((titulo,i)=>{
    const itens=livros.filter(l=>l.grupo===(i?'grego':'hebraico')).map(l=>{
      const estado=estadoLivro(dados,l.id);
      if(filtro && estado!==filtro) return '';
      return `<a class="caixa" href="#livro/${l.id}" data-estado="${estado}" aria-label="${l.nome}, ${estados[estado]}">${l.sigla}</a>`;
    }).join('');
    return itens ? `<section><h2>${titulo}</h2><div class="grelha">${itens}</div></section>` : '';
  }).join('');
  return `<h1 class="acessivel">Leitura bíblica</h1><div class="filtros">${botoes}</div>${secoes || '<p>Sem livros neste filtro.</p>'}`;
}

function capitulos(){
  const caixas=dados.livros[livro.id].map(({estado},i)=>
    `<button class="caixa" data-cap="${i+1}" data-estado="${estado}" aria-label="Capítulo ${i+1}, ${estados[estado]}">${i+1}</button>`);
  return `<header><a class="voltar" href="#biblia">Livros</a><h1>${livro.nome}</h1>
    <button id="inteiro" aria-label="Alterar livro inteiro">⋯</button></header>
    <div class="acoes"><h2>Capítulos</h2><button id="selecionar">Selecionar</button></div>
    <div class="grelha">${caixas.join('')}</div>
    <div class="selecao" hidden><button id="cancelar">Cancelar</button><button id="editar"></button></div>`;
}

function atualizarSelecao(){
  menu.hidden=!!selecao;
  painel.querySelector('.selecao').hidden=!selecao;
  painel.querySelector('#inteiro').disabled=!!selecao;
  painel.querySelector('#selecionar').textContent=selecao?'Cancelar':'Selecionar';
  const editar=painel.querySelector('#editar');
  editar.textContent='Alterar ('+(selecao?.size||0)+')';
  editar.disabled=!selecao?.size;
  for(const item of painel.querySelectorAll('[data-cap]')){
    if(selecao) item.setAttribute('aria-pressed',selecao.has(+item.dataset.cap));
    else item.removeAttribute('aria-pressed');
  }
}

function toqueRapido(botao,n){
  const estado=dados.livros[livro.id][n-1].estado;
  if(estado===2 && !confirm('Reiniciar a leitura de '+livro.nome+' '+n+'? A data de conclusão será apagada.')) return;
  const novo=(estado+1)%3;
  alterarGrupo(dados,livro.id,[n],novo,dataLocal());
  botao.dataset.estado=String(novo);
  botao.setAttribute('aria-label','Capítulo '+n+', '+estados[novo]);
}

function perguntar(numeros,todos=false){
  const caps=dados.livros[livro.id];
  const unico=numeros.length===1 && !todos;
  const anterior=unico && caps[numeros[0]-1].conclusao;
  const titulo=todos?'Livro inteiro':unico?'Capítulo '+numeros[0]:numeros.length+' capítulos';
  modal.innerHTML=`<h2 id="pergunta">${livro.nome} · ${titulo}</h2>
    <label>Data de conclusão<span class="dia"><span id="diaTexto"></span>
      <input aria-label="Alterar data de conclusão" type="date" value="${anterior||dataLocal()}"></span></label>
    ${todos && caps.some(c=>c.conclusao)?'<label>Preservar datas anteriores<input type="checkbox" checked></label>':''}
    <button data-estado="2">Concluído</button><button data-estado="1">Em progresso</button>
    <button data-estado="0">Reiniciar</button><button>Cancelar</button>`;
  const campo=modal.querySelector('[type=date]');
  function mostrarDia(){
    const dia=campo.value;
    modal.querySelector('#diaTexto').textContent=dia
      ? (dia===dataLocal()?'Hoje · ':'')+dia.split('-').reverse().join('/')
      : 'Escolher data';
  }
  campo.onchange=mostrarDia;
  mostrarDia();
  modal.onclick=e=>{
    const botao=e.target.closest('button');
    if(!botao) return;
    if(!botao.hasAttribute('data-estado')) return modal.close();
    const estado=+botao.dataset.estado;
    const dia=modal.querySelector('[type=date]').value;
    if(estado===2 && !dia) return alert('Escolha a data de conclusão.');
    const preservar=modal.querySelector('[type=checkbox]')?.checked;
    if(todos && !confirm('Aplicar «'+botao.textContent+'» a todo o livro de '+livro.nome+'?'+
      (estado===2?'':' As datas de conclusão serão apagadas.'))) return;
    try{alterarGrupo(dados,livro.id,numeros,estado,dia,preservar)}
    catch{alert('Verifique a data.');return}
    modal.close();
    selecao=null;
    menu.hidden=false;
    painel.innerHTML=capitulos();
  };
  modal.querySelector('button').autofocus=true;
  modal.showModal();
}

let temporizador, origem, ignorar;
function parar(){clearTimeout(temporizador);origem=null}
painel.onpointerdown=e=>{
  parar();
  ignorar=null;
  const item=e.target.closest('[data-cap]');
  if(!item || selecao || e.button!==0) return;
  origem=e;
  temporizador=setTimeout(()=>{
    ignorar=item;
    selecao=new Set([+item.dataset.cap]);
    atualizarSelecao();
  },500);
};
painel.onpointermove=e=>{
  if(origem && Math.hypot(e.clientX-origem.clientX,e.clientY-origem.clientY)>10) parar();
};
painel.onpointerup=painel.onpointercancel=painel.onpointerleave=parar;
painel.oncontextmenu=e=>{if(e.target.closest('[data-cap]')) e.preventDefault()};
painel.onclick=e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b===ignorar){ignorar=null;return}
  if(b.dataset.filtro!==undefined){
    filtro=+b.dataset.filtro;
    painel.innerHTML=lista();
    scrollTo(0,0);
    return;
  }
  if(!livro) return;
  if(b.id==='inteiro') return perguntar(Array.from({length:livro.capitulos},(_,i)=>i+1),true);
  if(b.id==='editar') return perguntar([...selecao]);
  if(b.id==='selecionar'||b.id==='cancelar') selecao=selecao?null:new Set();
  else if(b.dataset.cap){
    const n=+b.dataset.cap;
    if(!selecao) return toqueRapido(b,n);
    if(selecao.has(n)) selecao.delete(n);
    else selecao.add(n);
  }
  atualizarSelecao();
};

function navegar(){
  parar();
  if(modal.open) modal.close();
  selecao=null;
  menu.hidden=false;
  if(atual) posicoes.set(atual,scrollY);
  livro=livros.find(l=>location.hash==='#livro/'+l.id);
  const aba=[...abas].find(a=>a.hash===location.hash)||abas[0];
  atual=livro?location.hash:aba.hash;
  for(const item of abas){
    if(item===aba) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  if(livro) painel.innerHTML=capitulos();
  else if(atual==='#historico') painel.innerHTML='<h1>Histórico</h1><p>O histórico estará disponível na etapa 4.</p>';
  else if(atual==='#backup') painel.innerHTML='<h1>Backup</h1><p>A importação e a exportação estarão disponíveis na etapa 4.</p>';
  else painel.innerHTML=lista();
  const titulo=painel.querySelector('h1');
  document.title=titulo.textContent;
  titulo.tabIndex=-1;
  titulo.focus({preventScroll:true});
  scrollTo(0,posicoes.get(atual)||0);
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',navegar);
navegar();
