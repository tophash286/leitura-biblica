import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const css=read('style.css');
const colors=Object.fromEntries([...css.matchAll(/--([\w-]+):\s*#([\da-f]{6});/gi)].map(m=>[m[1],m[2]]));
test('Shared theme and defined variables',()=>{
  assert.ok(read('index.html').includes('name="theme-color" content="#'+colors.header+'"'));
  for(const [,name] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(css.includes(name+':'),name);
});
function luminance(name){
  return colors[name].match(/../g).reduce((s,c,i)=>{
    const v=parseInt(c,16)/255;
    return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  },0);
}
test('Text and reading status contrast',()=>{
  for(const [text,backgrounds] of Object.entries({
    text:['background','tile','inProgress','completed','record','confirm','button'],
    accent:['header','active-tab','dialog','bar'],secondary:['background'],danger:['danger-background']
  })) for(const background of backgrounds) assert.ok((luminance(text)+.05)/(luminance(background)+.05)>=4.5,text+' / '+background);
});

test('Site icon matches the active Bible tab without text',()=>{
  const svg=read('icon.svg');
  const path=read('index.html').match(/href="#biblia".*?<path d="([^"]+)"/)[1];
  assert.ok(svg.includes('d="'+path+'"'));
  assert.ok(svg.includes('stroke="#'+colors.accent+'"'));
  assert.ok(svg.includes('fill="#'+colors['active-tab']+'"'));
  assert.doesNotMatch(svg,/<text/);
});
