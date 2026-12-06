// Áreas ludo (Ludoteca) e file (Archive): lê ../main/zona.csv e mostra só as linhas cuja coluna Area
// é igual ao data-area da página ("ludo" ou "file"). Depende de site.js (TW).
(function(){
const AREA=document.body.dataset.area;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isUrl=s=>/^https?:\/\//i.test(s);
const U=u=>isUrl(u)||/^\.{0,2}\//.test(u)?u:'https://'+u;
const clean=v=>{v=(v||'').trim();return v==='-'?'':v};
const pick=(r,k)=>(TW.lang==='br'&&r[k+'BR'])?r[k+'BR']:(r[k]||'');
const norm=x=>(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const paras=t=>(t||'').split(/\|\||\r?\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>`<p>${i?'':'* '}${esc(x)}</p>`).join('');
const linksA=s=>s.split('*').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)\s*<([^>\s]+\.[^>\s]+)>$/);return m?`<a href="${esc(U(m[2]))}" target="_blank" rel="noopener">${esc(m[1]||m[2])}</a>`:`<span>${esc(x)}</span>`});
const links=s=>linksA(s).join(' - ');
// Pastas das imagens (nome do arquivo sempre convertido para minúsculas; endereço https:// é usado como está):
//   coluna Thumb -> main/thumbs (todas as áreas);  coluna Image -> projects/images (área projects)
const SRC=(v,dir)=>!v?'':(/^(https?:|data:)/i.test(v)?v:dir+'/'+v.replace(/^\.?\/+/,'').toLowerCase());
const thumbSrc=v=>SRC(v,'../main/thumbs');   // páginas ficam em subpastas (ludo/, archive/, projects/)
const imageSrc=v=>SRC(v,'images');           // relativo a projects/projects.html
const tg=r=>(r.Tags||'').split(/\s+-\s+|\s*;\s*/).map(x=>x.trim()).filter(Boolean);
const TXT={
 file:{en:{t:'ARCHIVE',e:'No entries yet.',up:'Back to top',n:' entries',ph:'Search by name',ab:'About the Archive',cl:'Close',tag:'(Tags)',about:['Placeholder text about the Archive.']},
       br:{t:'ARQUIVO',e:'Nenhum item ainda.',up:'Voltar ao topo',n:' itens',ph:'Buscar por nome',ab:'Sobre o Arquivo',cl:'Fechar',tag:'(Tags)',about:['Texto provisório sobre o Arquivo.']}},
 ludo:{en:{t:'LUDOTECH',e:'No entries yet.',up:'Back to top'},br:{t:'LUDOTECA',e:'Nenhum item ainda.',up:'Voltar ao topo'}}}[AREA];
let ROWS=[];

/* ---------- Archive ---------- */
function barTags(d){const q=$('q');q.placeholder=d.ph;q.setAttribute('aria-label',d.ph);
 const m={};ROWS.forEach(r=>tg(r).forEach(t=>{const k=norm(t);(m[k]=m[k]||{n:0,l:t}).n++}));
 const T=Object.entries(m).sort((a,b)=>b[1].n-a[1].n||a[1].l.localeCompare(b[1].l));
 ['t1','t2'].forEach(id=>{const s=$(id),c=s.value;s.innerHTML='<option value="">'+d.tag+'</option>'+T.map(([k,o])=>`<option value="${esc(k)}">${esc(o.l)}</option>`).join('');s.value=c;s.setAttribute('aria-label','Tag')});
 $('info').setAttribute('aria-label',d.ab);$('aboutclose').textContent=d.cl;$('abouttext').innerHTML=d.about.map(x=>`<p>${esc(x)}</p>`).join('')}
function archive(d){barTags(d);
 const q=norm($('q').value.trim()),a=$('t1').value,c=$('t2').value;
 const it=ROWS.filter(r=>{const k=tg(r).map(norm);return(!q||norm(r.Nome+' '+(r.NomeBR||'')).includes(q))&&(!a||k.includes(a))&&(!c||k.includes(c))});
 $('count').textContent=it.length+d.n;
 $('list').innerHTML=it.length?it.map(r=>{const t=tg(r).join(' - '),ds=pick(r,'Desc'),lk=r.Links;
  return `<article class="entry"><h2>${esc(pick(r,'Nome'))}</h2>${t?`<div class="etags">${esc(t)}</div>`:''}${ds?`<div class="edesc">${paras(ds)}</div>`:''}${lk?`<p class="elinks">- ${links(lk)} -</p>`:''}</article>`}).join(''):`<p class="empty">${d.e}</p>`}

/* ---------- Ludoteca ---------- */
// Thumbnails: proporção 16:9, ideal 1280x720, mínimo aceito 640x360. Arquivos na pasta main/thumbs.
const SU=[['♣','#000'],['♥','#c40000'],['♠','#000'],['♦','#c40000']];
const suit=i=>`<span class="suit" style="color:${SU[i%4][1]}" aria-hidden="true">${SU[i%4][0]}\uFE0E</span>`;
const PC=['#e53935','#1e88e5','#fdd835','#43a047'];
const pawn=i=>`<span class="suit" style="color:${PC[i%4]};font-size:1.25em;text-shadow:0 0 2px rgba(0,0,0,.85)" aria-hidden="true">♟\uFE0E</span>`;
const withSuits=(a,edges,f=suit)=>{const p=[];let k=0;if(edges)p.push(f(k++));a.forEach((x,i)=>{if(i)p.push(f(k++));p.push(x)});if(edges)p.push(f(k++));return p.join('')};
const PH='<div class="lthumb ph"><span>16:9</span><small>1280×720 (min 640×360)</small></div>';
const thumb=r=>r.Thumb?`<img class="lthumb" src="${esc(thumbSrc(r.Thumb))}" alt="${esc(pick(r,'Nome'))}" width="640" height="360" loading="lazy">`:PH;
const TH=[];const tacks=i=>{const t=TH[i]||(TH[i]=[Math.random()*360|0,Math.random()*360|0]);return `<i class="tack" style="--h:${t[0]};left:7px"></i><i class="tack" style="--h:${t[1]};right:7px"></i>`};
function ludo(d){
 $('list').innerHTML=ROWS.length?ROWS.map((r,i)=>{const pp=/^paper$/i.test(r.Type||''),cd=/^cards?$/i.test(r.Type||''),bd=/^board(\s*game)?s?$/i.test(r.Type||''),f=bd?pawn:suit,
  t=(cd||bd)?withSuits(tg(r).map(esc),0,f):esc(tg(r).join(' - ')),ds=pick(r,'Desc'),lk=r.Links;
  return `<article class="lcard${cd?' t-card':bd?' t-board':r.Type?' t-'+r.Type.toLowerCase().replace(/[^a-z0-9]+/g,'-'):''}" data-type="${esc(r.Type||'')}">${thumb(r)}<div class="ltext"><div class="entry"><h2>${esc(pick(r,'Nome'))}</h2>${t?`<div class="etags">${t}</div>`:''}${ds?`<div class="edesc">${paras(ds)}</div>`:''}${lk?`<p class="elinks">${(cd||bd)?withSuits(linksA(lk),1,f):'- '+links(lk)+' -'}</p>`:''}</div></div>${cd?'<i class="coin" aria-hidden="true"></i>':''}${pp?tacks(i):''}</article>`}).join(''):`<p class="empty">${d.e}</p>`;
 document.querySelectorAll('img.lthumb').forEach(i=>i.addEventListener('error',()=>i.replaceWith(Object.assign(document.createElement('div'),{className:'lthumb ph',innerHTML:'<span>16:9</span><small>1280×720 (min 640×360)</small>'}))))}

/* ---------- comum ---------- */
function render(){const d=TXT[TW.lang];
 $('title').textContent=d.t;document.title=d.t+' – Terrivel World';
 const tp=$('top');if(tp){tp.textContent='↑';tp.setAttribute('aria-label',d.up)}
 (AREA==='file'?archive:ludo)(d)}
if(AREA==='file'){
 ['q','t1','t2'].forEach(id=>$(id).addEventListener(id==='q'?'input':'change',render));
 const ab=$('about');
 $('info').onclick=()=>{ab.showModal();ab.querySelector('div').scrollTop=0};
 ab.addEventListener('click',e=>{if(e.target===ab||e.target.id==='aboutclose')ab.close()})}
$('top').onclick=()=>scrollTo({top:0,behavior:TW.still?'auto':'smooth'});
TW.on(render);
(async()=>{
 try{const raw=await TW.loadCSV('../main/zona.csv');
  ROWS=raw.map(r=>{const o={};for(const k in r)o[k]=clean(r[k]);return o}).filter(r=>(r.Area||'').trim().toLowerCase()===AREA&&r.Nome);
 }catch(e){const loc=location.protocol==='file:';
  $('list').innerHTML='<p class="empty">'+(TW.lang==='br'?'Não foi possível carregar main/zona.csv.':'Could not load main/zona.csv.')+(loc?(TW.lang==='br'?' O navegador bloqueia a leitura de arquivos abertos direto do disco; use o site publicado ou um servidor local.':' Browsers block this when the file is opened straight from disk; use the published site or a local server.'):'')+'</p>';return}
 render()})();
})();
