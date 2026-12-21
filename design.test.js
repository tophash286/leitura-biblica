import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ler=nome=>readFileSync(new URL(nome,import.meta.url),'utf8');
const css=ler('style.css');
const cores=Object.fromEntries([...css.matchAll(/--([\w-]+):\s*#([\da-f]{6});/gi)].map(m=>[m[1],m[2]]));
test('Tema compartilhado e variáveis definidas',()=>{
  assert.ok(ler('index.html').includes('name="theme-color" content="#'+cores.cabecalho+'"'));
  for(const [,nome] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(css.includes(nome+':'),nome);
});
function luz(nome){
  return cores[nome].match(/../g).reduce((s,c,i)=>{
    const v=parseInt(c,16)/255;
    return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  },0);
}
test('Contraste dos textos principais e estados da leitura',()=>{
  for(const [texto,fundos] of Object.entries({
    texto:['fundo','caixa','progresso','concluido','registro','confirmar','botao'],
    destaque:['cabecalho','aba-ativa','dialogo','barra'],secundario:['fundo'],perigo:['fundo-perigo']
  })) for(const fundo of fundos) assert.ok((luz(texto)+.05)/(luz(fundo)+.05)>=4.5,texto+' / '+fundo);
});
