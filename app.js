import {livros} from './livros.js';
import {criarProgresso,estadoLivro,alterarGrupo,dataLocal} from './leitura.js';

import {chave,lerBackup,lembrar,historico} from './storage.js';

let dados=criarProgresso(), anteriorSalvo=null, bloqueado=false;
try{
  anteriorSalvo=window.localStorage.getItem(chave);
  if(anteriorSalvo!==null) dados=lerBackup(anteriorSalvo);
  else salvar(dados);
}catch{
  bloqueado=true;
  alert('Não foi possível ler o progresso. A gravação está bloqueada para proteger os dados. Verifique o armazenamento ou importe uma cópia válida.');
}
function salvar(novo,substituir=false){
  try{
    if(bloqueado && !substituir) throw Error();
    if(window.localStorage.getItem(chave)!==anteriorSalvo){
      alert('Outra aba alterou o progresso. Recarregue a página antes de continuar.');
      return false;
    }
    const texto=JSON.stringify(novo);
    window.localStorage.setItem(chave,texto);
    anteriorSalvo=texto;
    dados=novo;
    bloqueado=false;
    return true;
  }catch{
    alert('Não foi possível salvar. Verifique o armazenamento do navegador. Nenhuma alteração foi aplicada.');
    return false;
  }
}
function modificar(id,...args){
  const novo={...dados,livros:{...dados.livros}};
  alterarGrupo(novo,id,...args);
  return salvar(novo);
}
const formatar=dia=>dia.split('-').reverse().join('/');
function cabecalho(titulo){
  return `<header><h1>${titulo}</h1></header>`;
}
function telaHistorico(){
  const secoes=historico(dados).map(([dia,lista])=>
    `<section><h2>${dia===dataLocal()?'Hoje · ':''}${formatar(dia)}</h2>
      <div class="grelha registros">${lista.map(({livro:l,n})=>
        `<button class="caixa" data-registro="${l.id}" data-numero="${n}" aria-label="Editar data de ${l.nome} ${n}">${l.sigla} ${n}</button>`).join('')}</div></section>`).join('');
  return cabecalho('Histórico')+(secoes?
    '<p class="dica">Toque num capítulo para alterar a data.</p>'+secoes:
    '<h2>Leituras concluídas</h2><p>Os capítulos concluídos aparecerão aqui, agrupados por dia.</p>');
}
const versaoApp=new URL(import.meta.url).searchParams.get('v');
let estadoOffline='Preparando acesso offline…';
function mostrarOffline(texto){
  estadoOffline=texto;
  const campo=painel.querySelector('#offline');
  if(campo) campo.textContent=texto;
}
async function prepararOffline(){
  const falha='Acesso offline indisponível. Reabra com internet para tentar novamente.';
  const servico=window.navigator?.serviceWorker;
  if(!servico) return mostrarOffline(falha);
  try{
    const registro=await servico.register('./sw.js',{updateViaCache:'none'});
    const atualizar=()=>mostrarOffline('Atualização pronta. Feche as abas do app e abra novamente.');
    if(registro.waiting) return atualizar();
    function acompanhar(){
      const novo=registro.installing;
      if(!novo) return;
      novo.addEventListener('statechange',()=>{
        if(novo.state==='redundant' && !registro.active) mostrarOffline(falha);
        if(novo.state==='installed' && registro.active) atualizar();
      });
    }
    registro.addEventListener('updatefound',acompanhar);
    acompanhar();
    const ativo=(await servico.ready).active;
    const canal=new MessageChannel();
    const limite=setTimeout(()=>mostrarOffline(falha),10000);
    canal.port1.onmessage=({data})=>{
      clearTimeout(limite);
      canal.port1.close();
      if(registro.waiting) return atualizar();
      mostrarOffline(data===versaoApp?'Disponível offline':falha);
    };
    ativo.postMessage('verificar',[canal.port2]);
  }catch{mostrarOffline(falha)}
}
function telaBackup(){
  return `${cabecalho('Backup')}
    <section><h2>Cópia de segurança</h2>
    <div class="arquivos">
    <button id="exportar"><svg viewBox="0 0 24 24"><path d="M4 15v6h16v-6M12 16V3m-6 6 6-6 6 6"/></svg>Exportar</button>
    <button id="importar"><svg viewBox="0 0 24 24"><path d="M4 15v6h16v-6M12 3v13m-6-6 6 6 6-6"/></svg>Importar</button></div>
    <input type="file" id="arquivo" accept=".json,application/json" hidden>
    <p class="dica">No iPhone, escolha Salvar em Arquivos e selecione o iCloud Drive. A importação substitui todo o progresso.</p></section>
    <section><h2>Última exportação solicitada</h2>
    <p class="ultima">${dados.ultimaExportacao?formatar(dados.ultimaExportacao):'Nenhuma exportação'}</p>
    <p class="dica">Lembrete ao abrir após 30 dias. Confira se a cópia ficou salva no iCloud Drive.</p></section>
    <section><h2>Dados neste dispositivo</h2><button id="apagar">Apagar todo o progresso</button></section>
    <section><h2>Versão do app</h2><p class="ultima">${versaoApp?'v'+versaoApp:'Desenvolvimento'}</p><p id="offline" class="dica" role="status">${estadoOffline}</p></section>`;
}
async function exportar(){
  if(bloqueado) return alert('Não há dados válidos para exportar.');
  const dia=dataLocal(), origem=dados;
  const arquivo=new File([JSON.stringify({...dados,ultimaExportacao:dia})],'leitura-biblica-'+dia+'.json',{type:'application/json'});
  const envio={files:[arquivo]};
  try{
    if(navigator.share && navigator.canShare?.(envio)) await navigator.share(envio);
    else baixar(arquivo);
  }catch(e){
    if(e.name==='AbortError') return;
    baixar(arquivo);
  }
  if(origem===dados && salvar({...dados,ultimaExportacao:dia}) && atual==='#backup') painel.innerHTML=telaBackup();
}
function baixar(arquivo){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(arquivo);
  link.download=arquivo.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
async function importar(arquivo){
  if(!arquivo) return;
  let copia;
  try{
    if(arquivo.size>2000000) throw Error();
    copia=lerBackup(await arquivo.text());
  }catch{return alert('Backup inválido ou incompatível. O progresso foi mantido.')}
  if(atual==='#backup' && confirm('Substituir todo o progresso e o histórico pelos dados deste arquivo?') && salvar(copia,true)) navegar();
}
function editarData(id,n){
  const dia=dados.livros[id][n-1].conclusao;
  modal.innerHTML=`<h2 id="pergunta">${livros[id-1].nome} ${n}</h2>
    <label>Data de conclusão<input aria-label="Data de conclusão" type="date" value="${dia}"></label>
    <button id="salvarDia" autofocus>Salvar data</button><button>Cancelar</button>`;
  modal.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.id!=='salvarDia') return modal.close();
    try{
      if(modificar(id,[n],2,modal.querySelector('input').value)){
        modal.close();
        painel.innerHTML=telaHistorico();
        painel.querySelector(`[data-registro="${id}"][data-numero="${n}"]`).scrollIntoView({block:'center'});
      }
    }catch{alert('Escolha uma data válida.')}
  };
  modal.showModal();
}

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
  return `<div class="topo-livros">${cabecalho('Leitura bíblica')}<div class="filtros">${botoes}</div></div>${secoes || '<p>Sem livros neste filtro.</p>'}`;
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
  if(!modificar(livro.id,[n],novo,dataLocal())) return;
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
    try{if(!modificar(livro.id,numeros,estado,dia,preservar)) return}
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
  if(b.dataset.registro) return editarData(+b.dataset.registro,+b.dataset.numero);
  if(b.id==='exportar') return exportar();
  if(b.id==='importar'){
    const campo=painel.querySelector('#arquivo');
    campo.value='';
    campo.onchange=()=>importar(campo.files[0]);
    return campo.click();
  }
  if(b.id==='apagar'){
    if(confirm('Apagar todo o progresso e o histórico deste dispositivo? Esta ação não pode ser desfeita.') && salvar(criarProgresso(),true)) navegar();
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
  // O link da aba acompanha a última tela da Bíblia. Só «Livros» volta à lista.
  if(aba===abas[0]) abas[0].hash=livro?location.hash:'#biblia';
  atual=aba.hash;
  for(const item of abas){
    if(item===aba) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  if(livro) painel.innerHTML=capitulos();
  else if(atual==='#historico') painel.innerHTML=telaHistorico();
  else if(atual==='#backup') painel.innerHTML=telaBackup();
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

if(!bloqueado && lembrar(dados) && confirm('Já passaram 30 dias ou mais. Abrir Backup para salvar uma cópia do progresso?')) location.hash='#backup';

prepararOffline();
