import {livros} from './livros.js';
import {validarData,dataLocal} from './leitura.js';

export const chave='leitura-biblica.progresso.v1';
export function lerBackup(texto){
  const d=JSON.parse(texto);
  function exigir(ok){if(!ok) throw Error('Backup inválido')}
  exigir(d?.versao===1 && Object.keys(d).length===4);
  validarData(d.inicio);
  if(d.ultimaExportacao!==null) validarData(d.ultimaExportacao);
  exigir(d.livros && !Array.isArray(d.livros) && Object.keys(d.livros).length===livros.length);
  for(const l of livros){
    const caps=d.livros[l.id];
    exigir(Array.isArray(caps) && caps.length===l.capitulos);
    for(const c of caps){
      exigir(c && Object.keys(c).length===2 && [0,1,2].includes(c.estado));
      if(c.estado===2) validarData(c.conclusao);
      else exigir(c.conclusao===null);
    }
  }
  return d;
}
export function lembrar(d,hoje=dataLocal()){
  return Date.parse(hoje)-Date.parse(d.ultimaExportacao||d.inicio)>=30*86400000;
}
export function historico(d){
  const dias=new Map();
  for(const l of livros) d.livros[l.id].forEach(({conclusao},i)=>{
    if(!conclusao) return;
    if(!dias.has(conclusao)) dias.set(conclusao,[]);
    dias.get(conclusao).push({livro:l,n:i+1});
  });
  return [...dias].sort(([a],[b])=>b.localeCompare(a));
}
