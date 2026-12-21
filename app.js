import {books, t, formatDate, localizePage} from './i18n.js';
import {prepareOffline} from './offline.js';
import {createProgress,getBookStatus,groupByDate,updateChapters,localDate} from './reading.js';

import {parseBackup,serializeProgress,isBackupDue,readSaved,writeSaved} from './storage.js';

let progress=createProgress(), lastSaved=null, locked=false;
try{
  lastSaved=readSaved();
  if(lastSaved!==null) progress=parseBackup(lastSaved);
  else saveProgress(progress);
}catch{
  locked=true;
  alert(t('loadError'));
}
function saveProgress(next,replace=false){
  try{
    if(locked && !replace) throw Error();
    if(readSaved()!==lastSaved){
      alert(t('conflict'));
      return false;
    }
    const text=serializeProgress(next);
    writeSaved(text);
    lastSaved=text;
    progress=next;
    locked=false;
    return true;
  }catch{
    alert(t('saveError'));
    return false;
  }
}
function applyChanges(id,...args){
  const next={...progress,books:{...progress.books}};
  updateChapters(next,id,...args);
  return saveProgress(next);
}

function header(title){
  return `<header><h1>${title}</h1></header>`;
}
function renderHistory(){
  const sections=groupByDate(progress).map(([date,entries])=>
    `<section><h2>${date===localDate()?t('today'):''}${formatDate(date)}</h2>
      <div class="grid records">${entries.map(({bookId,number:n})=>
        `<button class="tile" data-record="${bookId}" data-number="${n}" aria-label="${t('editEntry',{book:books[bookId-1].name,number:n})}">${books[bookId-1].abbreviation} ${n}</button>`).join('')}</div></section>`).join('');
  return header(t('history'))+(sections?
    `<p class="hint">${t('historyHint')}</p>`+sections:
    `<h2>${t('completedReadings')}</h2><p>${t('emptyHistory')}</p>`);
}
const appVersion=new URL(import.meta.url).searchParams.get('v');
let offlineStatus=t('preparing');
function showOfflineStatus(text){
  offlineStatus=text;
  const field=panel.querySelector('#offline');
  if(field) field.textContent=text;
}
function renderBackup(){
  return `${header(t('backup'))}
    <section><h2>${t('backupTitle')}</h2>
    <div class="files">
    <button id="exportBackup"><svg viewBox="0 0 24 24"><path d="M4 15v6h16v-6M12 16V3m-6 6 6-6 6 6"/></svg>${t('exportLabel')}</button>
    <button id="importBackup"><svg viewBox="0 0 24 24"><path d="M4 15v6h16v-6M12 3v13m-6-6 6 6 6-6"/></svg>${t('importLabel')}</button></div>
    <input type="file" id="file" accept=".json,application/json" hidden>
    <p class="hint">${t('backupHelp')}</p></section>
    <section><h2>${t('lastRequest')}</h2>
    <p class="latest">${progress.lastExport?formatDate(progress.lastExport):t('never')}</p>
    <p class="hint">${t('reminderHint')}</p></section>
    <section><h2>${t('deviceData')}</h2><button id="clearProgress">${t('deleteLabel')}</button></section>
    <section><h2>${t('versionLabel')}</h2><p class="latest">${appVersion?'v'+appVersion:t('development')}</p><p id="offline" class="hint" role="status">${offlineStatus}</p></section>`;
}
async function exportBackup(){
  if(locked) return alert(t('noData'));
  const date=localDate(), source=progress;
  const file=new File([serializeProgress({...progress,lastExport:date})],'leitura-biblica-'+date+'.json',{type:'application/json'});
  const shareData={files:[file]};
  try{
    if(navigator.share && navigator.canShare?.(shareData)) await navigator.share(shareData);
    else download(file);
  }catch(e){
    if(e.name==='AbortError') return;
    download(file);
  }
  if(source===progress && saveProgress({...progress,lastExport:date}) && currentPage==='#backup') panel.innerHTML=renderBackup();
}
function download(file){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download=file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
async function importBackup(file){
  if(!file) return;
  let copy;
  try{
    if(file.size>2000000) throw Error();
    copy=parseBackup(await file.text());
  }catch{return alert(t('invalidBackup'))}
  if(currentPage==='#backup' && confirm(t('replaceBackup')) && saveProgress(copy,true)) navigate();
}
function editDate(id,n){
  const date=progress.books[id][n-1].completedOn;
  modal.innerHTML=`<h2 id="question">${books[id-1].name} ${n}</h2>
    <label>${t('completionDate')}<input aria-label="${t('completionDate')}" type="date" value="${date}"></label>
    <button id="saveDate" autofocus>${t('saveDateLabel')}</button><button>${t('cancel')}</button>`;
  modal.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.id!=='saveDate') return modal.close();
    try{
      if(applyChanges(id,[n],2,modal.querySelector('input').value)){
        modal.close();
        panel.innerHTML=renderHistory();
        panel.querySelector(`[data-record="${id}"][data-number="${n}"]`).scrollIntoView({block:'center'});
      }
    }catch{alert(t('invalidDate'))}
  };
  modal.showModal();
}

const panel=document.querySelector('#panel');
const tabs=document.querySelectorAll('nav a');
const modal=document.querySelector('dialog');
const menu=document.querySelector('nav');
const groups=[t('hebrewTitle'),t('greekTitle')];
const statuses=[t('notStarted'),t('inProgress'),t('completed')];
const filters=[t('all'),t('inProgress'),t('finished')];
const positions=new Map();
let currentPage, book, filter=0, selection=null;

function renderBooks(){
  const buttons=filters.map((name,i)=>`<button data-filter="${i}" aria-pressed="${i===filter}" class="${i===filter?'active':''}">${name}</button>`).join('');
  const sections=groups.map((title,i)=>{
    const items=books.filter(l=>l.group===(i?'greek':'hebrew')).map(l=>{
      const status=getBookStatus(progress,l.id);
      if(filter && status!==filter) return '';
      return `<a class="tile" href="#livro/${l.id}" data-status="${status}" aria-label="${l.name}, ${statuses[status]}">${l.abbreviation}</a>`;
    }).join('');
    return items ? `<section><h2>${title}</h2><div class="grid">${items}</div></section>` : '';
  }).join('');
  return `<div class="books-header">${header(t('appName'))}<div class="filters">${buttons}</div></div>${sections || `<p>${t('emptyFilter')}</p>`}`;
}

function chapters(){
  const tiles=progress.books[book.id].map(({status},i)=>
    `<button class="tile" data-chapter="${i+1}" data-status="${status}" aria-label="${t('chapterLabel',{number:i+1,status:statuses[status]})}">${i+1}</button>`);
  return `<header><a class="back" href="#biblia">${t('booksLabel')}</a><h1>${book.name}</h1>
    <button id="whole" aria-label="${t('wholeBookLabel')}">⋯</button></header>
    <div class="actions"><h2>${t('chaptersTitle')}</h2><button id="select">${t('select')}</button></div>
    <div class="grid">${tiles.join('')}</div>
    <div class="selection" hidden><button id="cancel">${t('cancel')}</button><button id="edit"></button></div>`;
}

function refreshSelection(){
  menu.hidden=!!selection;
  panel.querySelector('.selection').hidden=!selection;
  panel.querySelector('#whole').disabled=!!selection;
  panel.querySelector('#select').textContent=selection?t('cancel'):t('select');
  const edit=panel.querySelector('#edit');
  edit.textContent=t('editCount',{count:selection?.size||0});
  edit.disabled=!selection?.size;
  for(const item of panel.querySelectorAll('[data-chapter]')){
    if(selection) item.setAttribute('aria-pressed',selection.has(+item.dataset.chapter));
    else item.removeAttribute('aria-pressed');
  }
}

function handleTap(button,n){
  const status=progress.books[book.id][n-1].status;
  if(status===2 && !confirm(t('restartChapter',{book:book.name,number:n}))) return;
  const next=(status+1)%3;
  if(!applyChanges(book.id,[n],next,localDate())) return;
  button.dataset.status=String(next);
  button.setAttribute('aria-label',t('chapterLabel',{number:n,status:statuses[next]}));
}

function openEditor(numbers,wholeBook=false){
  const caps=progress.books[book.id];
  const single=numbers.length===1 && !wholeBook;
  const previous=single && caps[numbers[0]-1].completedOn;
  const title=wholeBook?t('entireBook'):single?t('chapter',{number:numbers[0]}):t('chapterCount',{count:numbers.length});
  modal.innerHTML=`<h2 id="question">${book.name} · ${title}</h2>
    <label>${t('completionDate')}<span class="date"><span id="dateText"></span>
      <input aria-label="${t('editCompletionDate')}" type="date" value="${previous||localDate()}"></span></label>
    ${wholeBook && caps.some(c=>c.completedOn)?`<label>${t('keepDates')}<input type="checkbox" checked></label>`:''}
    <button data-status="2">${t('completed')}</button><button data-status="1">${t('inProgress')}</button>
    <button data-status="0">${t('reset')}</button><button>${t('cancel')}</button>`;
  const field=modal.querySelector('[type=date]');
  function showDate(){
    const date=field.value;
    modal.querySelector('#dateText').textContent=date
      ? (date===localDate()?t('today'):'')+formatDate(date)
      : t('chooseDate');
  }
  field.onchange=showDate;
  showDate();
  modal.onclick=e=>{
    const button=e.target.closest('button');
    if(!button) return;
    if(!button.hasAttribute('data-status')) return modal.close();
    const status=+button.dataset.status;
    const date=modal.querySelector('[type=date]').value;
    if(status===2 && !date) return alert(t('missingDate'));
    const preserve=modal.querySelector('[type=checkbox]')?.checked;
    if(wholeBook && !confirm(t(status===2?'applyBook':'applyBookAndClear',{action:button.textContent,book:book.name}))) return;
    try{if(!applyChanges(book.id,numbers,status,date,preserve)) return}
    catch{alert(t('checkDate'));return}
    modal.close();
    selection=null;
    menu.hidden=false;
    panel.innerHTML=chapters();
  };
  modal.querySelector('button').autofocus=true;
  modal.showModal();
}

let timer, source, ignore;
function stopTimer(){clearTimeout(timer);source=null}
panel.onpointerdown=e=>{
  stopTimer();
  ignore=null;
  const item=e.target.closest('[data-chapter]');
  if(!item || selection || e.button!==0) return;
  source=e;
  timer=setTimeout(()=>{
    ignore=item;
    selection=new Set([+item.dataset.chapter]);
    refreshSelection();
  },500);
};
panel.onpointermove=e=>{
  if(source && Math.hypot(e.clientX-source.clientX,e.clientY-source.clientY)>10) stopTimer();
};
panel.onpointerup=panel.onpointercancel=panel.onpointerleave=stopTimer;
panel.oncontextmenu=e=>{if(e.target.closest('[data-chapter]')) e.preventDefault()};
panel.onclick=e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b===ignore){ignore=null;return}
  if(b.dataset.filter!==undefined){
    filter=+b.dataset.filter;
    panel.innerHTML=renderBooks();
    scrollTo(0,0);
    return;
  }
  if(b.dataset.record) return editDate(+b.dataset.record,+b.dataset.number);
  if(b.id==='exportBackup') return exportBackup();
  if(b.id==='importBackup'){
    const field=panel.querySelector('#file');
    field.value='';
    field.onchange=()=>importBackup(field.files[0]);
    return field.click();
  }
  if(b.id==='clearProgress'){
    if(confirm(t('resetAll')) && saveProgress(createProgress(),true)) navigate();
    return;
  }
  if(!book) return;
  if(b.id==='whole') return openEditor(Array.from({length:book.chapters},(_,i)=>i+1),true);
  if(b.id==='edit') return openEditor([...selection]);
  if(b.id==='select'||b.id==='cancel') selection=selection?null:new Set();
  else if(b.dataset.chapter){
    const n=+b.dataset.chapter;
    if(!selection) return handleTap(b,n);
    if(selection.has(n)) selection.delete(n);
    else selection.add(n);
  }
  refreshSelection();
};

function navigate(){
  stopTimer();
  if(modal.open) modal.close();
  selection=null;
  menu.hidden=false;
  if(currentPage) positions.set(currentPage,scrollY);
  book=books.find(l=>location.hash==='#livro/'+l.id);
  const tab=[...tabs].find(a=>a.hash===location.hash)||tabs[0];
  // Preserve the last Bible view when switching tabs.
  if(tab===tabs[0]) tabs[0].hash=book?location.hash:'#biblia';
  currentPage=tab.hash;
  for(const item of tabs){
    if(item===tab) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  if(book) panel.innerHTML=chapters();
  else if(currentPage==='#historico') panel.innerHTML=renderHistory();
  else if(currentPage==='#backup') panel.innerHTML=renderBackup();
  else panel.innerHTML=renderBooks();
  const title=panel.querySelector('h1');
  document.title=title.textContent;
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  scrollTo(0,positions.get(currentPage)||0);
}
localizePage(document);
history.scrollRestoration='manual';
window.addEventListener('hashchange',navigate);
navigate();

if(!locked && isBackupDue(progress) && confirm(t('reminder'))) location.hash='#backup';

prepareOffline(appVersion, showOfflineStatus);
