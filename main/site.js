// Código compartilhado por todas as páginas: modo claro/escuro, idioma, barra superior, estrelas.
(function(){
const R=document.documentElement;
const TW=window.TW={lang:'en',theme:'dark',subs:[],still:matchMedia('(prefers-reduced-motion:reduce)').matches,
 on(fn){this.subs.push(fn)},
 root:document.body.dataset.root||'',
 MENU:[
  {k:'index',pt:'\u2302',en:'\u2302',href:'index.html',ok:true,nav:true,tpt:'Início',ten:'Home'},
  {k:'gamelog',pt:'Gamelog',en:'Gamelog',href:'gamelog/gamelog.html',ok:true,
   dpt:'Todos os jogos que já joguei e o que criei dentro deles.',den:'Every game I’ve played, and what I created inside them.'},
  {k:'ludo',pt:'Ludoteca',en:'Ludotech',href:'ludo/ludo.html',ok:true,
   dpt:'Cartas, tabuleiros e outros arquivos para imprimir e jogar.',den:'Cards, boards and other files to print and play.'},
  {k:'projects',pt:'Projetos',en:'Projects',href:'projects/projects.html',ok:true,
   dpt:'Mods, jogos que programei e outros projetos de maior importância.',den:'Mods, games I programmed and other major projects.'},
  {k:'archive',pt:'Arquivos',en:'Archive',href:'archive/archive.html',ok:true,
   dpt:'Séries de arquivos relacionados a jogos.',den:'Series of game-related files.'}]};
try{TW.lang=localStorage.getItem('tw-lang')==='br'?'br':'en';TW.theme=localStorage.getItem('tw-theme')==='light'?'light':'dark'}catch(e){}


// leitura de planilhas CSV (UTF-8 ou Windows-1252; vírgula, ponto e vírgula ou tab)
TW.parseCSV=function(t){
 const first=t.split(/\r?\n/,1)[0],cnt=c=>first.split(c).length-1;
 const d=[',',';','\t'].sort((a,b)=>cnt(b)-cnt(a))[0];
 const rows=[];let row=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;
  else if(c===d){row.push(f);f=''}
  else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}
  else if(c!=='\r')f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}
 const h=rows[0].map(x=>x.trim());
 return rows.slice(1).filter(r=>r.some(x=>x.trim())).map(r=>{const o={};h.forEach((k,i)=>o[k]=(r[i]||'').trim());return o});
};
TW.loadCSV=async function(url){
 const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);
 const buf=await r.arrayBuffer();let t;
 try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=new TextDecoder('windows-1252').decode(buf)}
 return TW.parseCSV(t.replace(/^\uFEFF/,''));
};

// barra superior. Páginas das seções: barra com placas, 4 botões e o círculo; index: barra simples.
const page=document.body.dataset.page||'';
const simple=page==='index';
const bar=document.getElementById('topbar');
bar.innerHTML=simple
 ?'<button class="tb" id="themebtn" type="button"></button><nav id="menu"></nav><button class="tb" id="langbtn" type="button"></button>'
 :'<span class="plate l"><button class="tb" id="themebtn" type="button"></button></span><nav class="nav" id="nav"></nav><a class="orb" id="orb" href="'+TW.root+'index.html"><img alt="" src="'+TW.root+'main/ave.png"></a><span class="plate r"><button class="tb" id="langbtn" type="button"></button></span>';
function menu(){const b=TW.lang==='br';
 if(simple){document.getElementById('menu').innerHTML=TW.MENU.map(m=>{const t=b?m.pt:m.en;
  return m.ok?`<a href="${TW.root+m.href}"${m.k===page?' aria-current="page"':''}${m.nav?` aria-label="${b?m.tpt:m.ten}" title="${b?m.tpt:m.ten}"`:''}>${t}</a>`:`<span class="off" aria-disabled="true" title="${b?'Em breve':'Coming soon'}">${t}</span>`}).join('');return}
 document.getElementById('nav').innerHTML=TW.MENU.filter(m=>!m.nav).map(m=>`<a class="tb" data-p="${m.k}" href="${TW.root+m.href}"${m.k===page?' aria-current="page"':''}>${b?m.pt:m.en}</a>`).join('');
 document.getElementById('orb').setAttribute('aria-label',b?'Início':'Home');
 navw()}
function layoutBar(bar,B){const t=2+4/3,s=t*1.1034,gO=6,m=6,hb=24,Gt=24,A=[...bar.querySelectorAll('.nav a')];
 A.forEach(a=>{a.style.cssText=''});
 const nat=A.map(a=>a.getBoundingClientRect().width),std=Math.ceil(Math.max(...nat));
 const geo=bh=>{const H=bh+6,dx=H*0.4663;return{bh:bh,H:H,dx:dx,inner:bh-t,edge:y=>56+dx*(1-y/H)}};
 const span=(g,y,hh,R,cy)=>{const y2=y+hh,d=cy<y?y-cy:(cy>y2?cy-y2:0),half=d>=R?0:Math.sqrt(R*R-d*d);return{xl:g.edge(y)+m,xr:B/2-gO-half}};
 const wideAt=k=>{const bh=60+(k-1)*24,g=geo(bh),hh=hb*k,R=(bh+16)/2,y=(g.inner-hh)/2,sp=span(g,y,hh,R,4+R);return{g:g,hh:hh,R:R,y:y,sp:sp,av0:sp.xr-sp.xl+m+gO}};
 let k=1,w=wideAt(1);const wide=w.av0-2*std>=9;
 if(wide){for(let i=0;i<4;i++){k=Math.max(1,Math.min(1.5,((w.av0-3*Gt)/2-4)/(std-4)));w=wideAt(k)}
  if(w.av0-2*((std-4)*k+4)<9){k=1;w=wideAt(1)}}
 const g=wide?w.g:geo(76),ot=wide?4:18,R=wide?w.R:38;
 const put=(a,l,y,wd,i,hh,kk)=>{a.style.left=l+'px';a.style.top=y+'px';a.style.width=wd+'px';a.style.height=hh+'px';
  if(kk>1){a.style.fontSize=(.92*kk)+'rem';a.style.padding='0 '+(7*kk)+'px'}
  else if(wd<nat[i]){const q=Math.max(.6,Math.min(1,(wd-10)/(nat[i]-18)));a.style.fontSize=(.92*q)+'rem';a.style.padding='0 3px'}};
 if(wide){const sw2=(std-4)*k+4,gi=(w.av0-2*sw2)/3,st=w.sp.xl-m+gi,st2=B-w.sp.xr-gO+gi;
  put(A[0],st,w.y,sw2,0,w.hh,k);put(A[1],st+sw2+gi,w.y,sw2,1,w.hh,k);put(A[2],st2,w.y,sw2,2,w.hh,k);put(A[3],st2+sw2+gi,w.y,sw2,3,w.hh,k)}
 else{const cy=ot+R,y0=(g.inner-(2*hb+6))/2;[0,1].forEach(r=>{const y=y0+r*(hb+6),sp=span(g,y,hb,R,cy),av=sp.xr-sp.xl,wd=Math.min(std,Math.max(av,38)),o=(av-wd)/2;put(A[2*r],sp.xl+o,y,wd,2*r,hb,1);put(A[2*r+1],B-sp.xr+o,y,wd,2*r+1,hb,1)})}
 const kk=g.dx*t/g.H;[['--bh',g.bh],['--ph',g.H],['--pdx',g.dx],['--ps',s],['--ibx',56-s+kk],['--ibr',g.dx+s-kk],['--ot',ot],['--od',2*R]].forEach(v=>bar.style.setProperty(v[0],v[1]+'px'));
 return g.bh}
function navw(){const b=document.getElementById('topbar');document.documentElement.style.setProperty('--bh',layoutBar(b,b.getBoundingClientRect().width)+'px')}

// estrelas
const cv=document.getElementById('stars'),cx=cv.getContext('2d');let S=[],W=0,H=0,col='#fff';
function size(){const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);S=Array.from({length:Math.round(W*H/9000)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.4,a:Math.random()*.5+.4}))}
function frame(){cx.clearRect(0,0,W,H);cx.fillStyle=col;S.forEach(s=>{if(!TW.still){s.x-=s.r*.65;if(s.x<-2)s.x=W+2}cx.globalAlpha=s.a;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill()});if(!TW.still)requestAnimationFrame(frame)}

function ui(kind){const b=TW.lang==='br',t=document.getElementById('themebtn'),l=document.getElementById('langbtn');
 R.lang=b?'pt-BR':'en';R.dataset.theme=TW.theme;
 t.innerHTML=(TW.theme==='dark'?'\u263e':'\u2600')+(simple?'<span class="tl"> '+(TW.theme==='dark'?(b?'Escuro':'Dark'):(b?'Claro':'Light'))+'</span>':'');
 t.setAttribute('aria-label',b?'Alternar modo claro ou escuro':'Switch light or dark mode');
 l.textContent=b?'BR':'EN';l.setAttribute('aria-label',b?'Idioma: português':'Language: English');
 menu();
 document.querySelectorAll('[data-pt]').forEach(e=>{e.textContent=b?e.dataset.pt:e.dataset.en});
 col=getComputedStyle(R).getPropertyValue('--star').trim()||'#fff';if(TW.still)frame();
 TW.subs.forEach(f=>f(kind))}
TW.ui=ui;
document.getElementById('themebtn').onclick=()=>{TW.theme=TW.theme==='dark'?'light':'dark';try{localStorage.setItem('tw-theme',TW.theme)}catch(e){}ui('theme')};
document.getElementById('langbtn').onclick=()=>{TW.lang=TW.lang==='en'?'br':'en';try{localStorage.setItem('tw-lang',TW.lang)}catch(e){}ui('lang')};
addEventListener('resize',()=>{size();if(TW.still)frame();if(!simple)navw()});
if(!simple&&document.fonts){document.fonts.ready.then(navw);document.fonts.load('1em VT323').then(navw,navw)}
// mudanças feitas em outra aba/janela do mesmo site
addEventListener('storage',e=>{if(e.key==='tw-lang'||e.key==='tw-theme'){try{TW.lang=localStorage.getItem('tw-lang')==='br'?'br':'en';TW.theme=localStorage.getItem('tw-theme')==='light'?'light':'dark'}catch(x){}ui(e.key==='tw-lang'?'lang':'theme')}});
size();ui('init');if(!TW.still)frame();
})();
