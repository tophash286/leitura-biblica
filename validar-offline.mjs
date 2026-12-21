// Usa o Chrome do executor de testes. O site não depende de Playwright.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';

const raiz='/leitura-biblica/';
const tipos={html:'text/html',css:'text/css',js:'text/javascript'};
const servidor=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const nome=path.slice(raiz.length)||'index.html';
  if(!path.startsWith(raiz)||!/^([a-z]+)\.(html|css|js)$/.test(nome)){
    res.writeHead(404).end();return;
  }
  res.setHeader('Content-Type',tipos[nome.split('.')[1]]+'; charset=utf-8');
  res.end(readFileSync(new URL(nome,import.meta.url)));
});
await new Promise(resolve=>servidor.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+servidor.address().port+raiz;
let navegador;
try{
  navegador=await chromium.launch({channel:'chrome'});
  const contexto=await navegador.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const pagina=await contexto.newPage();
  await pagina.goto(url+'#backup');
  await pagina.getByText('Disponível offline',{exact:true}).waitFor({timeout:15000});
  await pagina.close();
  await contexto.setOffline(true);
  servidor.close();
  const semRede=await contexto.newPage();
  await semRede.goto(url);
  await semRede.locator('[href="#livro/1"]').tap();
  const cap=semRede.locator('[data-cap="1"]');
  await cap.tap();
  await cap.tap();
  await semRede.reload();
  assert.equal(await cap.getAttribute('data-estado'),'2');
  await semRede.locator('[href="#historico"]').tap();
  await semRede.locator('[data-registro="1"][data-numero="1"]').waitFor();
  await semRede.locator('nav a').first().tap();
  await cap.waitFor();
  assert.equal(await semRede.locator('[data-cap]').count(),50);
  console.log('CA09 OK — reabertura, leitura, recarga e histórico sem rede.');
}finally{
  servidor.close();
  await navegador?.close();
}
