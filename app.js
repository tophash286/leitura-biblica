import {livros} from './livros.js';

const painel = document.querySelector('#painel');
const abas = document.querySelectorAll('nav a');
const grupos = [
  ['hebraico','Escrituras Hebraico-Aramaicas'],
  ['grego','Escrituras Gregas Cristãs']
];
const posicoes = new Map();
let atual;

function lista() {
  const secoes = grupos.map(([grupo,titulo]) => {
    const caixas = livros.filter(l=>l.grupo===grupo).map(l=>
      `<a class="caixa" href="#livro/${l.id}" aria-label="${l.nome}, por iniciar">${l.sigla}</a>`
    ).join('');
    return `<section><h2>${titulo}</h2><div class="grelha">${caixas}</div></section>`;
  });
  // Até T14, os filtros são apenas uma representação visual.
  return `<h1 class="acessivel">Leitura bíblica</h1>
    <div class="filtros" aria-label="Filtros em desenvolvimento">
      <span class="ativo">Todos</span><span>Em progresso</span><span>Concluídos</span>
    </div>${secoes.join('')}`;
}

function capitulos(livro) {
  const caixas = Array.from({length:livro.capitulos},(_,i)=>
    `<span class="caixa" role="listitem" aria-label="Capítulo ${i+1}, por iniciar">${i+1}</span>`
  );
  return `<header><a class="voltar" href="#biblia">Livros</a><h1>${livro.nome}</h1></header>
    <h2>Capítulos</h2><div class="grelha" role="list">${caixas.join('')}</div>`;
}

function navegar(){
  if(atual) posicoes.set(atual,scrollY);
  const livro = livros.find(l=>location.hash==='#livro/'+l.id);
  const aba = [...abas].find(a=>a.hash===location.hash) || abas[0];
  atual = livro ? location.hash : aba.hash;
  for(const item of abas){
    if(item===aba) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  if(livro) painel.innerHTML=capitulos(livro);
  else if(atual==='#historico') painel.innerHTML='<h1>Histórico</h1><p>Ainda não há capítulos concluídos.</p>';
  else if(atual==='#backup') painel.innerHTML='<h1>Backup</h1><p>A importação e a exportação estarão disponíveis na etapa 4.</p>';
  else painel.innerHTML=lista();
  const titulo=painel.querySelector('h1');
  document.title=titulo.textContent;
  titulo.tabIndex=-1;
  titulo.focus({preventScroll:true});
  scrollTo(0,posicoes.get(atual) || 0);
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',navegar);
navegar();
