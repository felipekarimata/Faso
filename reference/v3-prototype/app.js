/* FASO Travel Design: experiência imersiva */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const D=window.FASO_DEST, CAL=window.FASO_CAL, SEAS=window.FASO_SEASONS, PH=window.FASO_PHOTOS||{}, GEO=window.FASO_GEO;
const WHATSAPP='5511970307385';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=matchMedia('(pointer:fine)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
gsap.registerPlugin(ScrollTrigger);

/* ================= Textos ================= */
const T={
pt:{snd_off:'Som desligado',snd_on:'Som ligado',in_snd:'Entrar com som',in_mute:'Entrar em silêncio',
pre:'Preparando a sua janela',pre_ok:n=>`Hoje, a janela abre em ${n}.`,pre_back:n=>`Que bom ver você de novo. Hoje, a janela abre em ${n}.`,
casa_h:'Toda viagem começa antes da mala ser feita.',casa_p:'Começa numa conversa, na escuta atenta do que se busca.',scroll:'Role para entrar',
q_small:'Hoje, a janela abre em',time:t=>`Agora são ${t} por lá.`,open_win:'Abrir a janela',
f_time:'Hora local',f_dist:'De São Paulo',f_coord:'Coordenadas',km:k=>`${k.toLocaleString('pt-BR')} km`,
route_h:n=>`De São Paulo a ${n}.`,route_p:'Voo, traslado e chegada. Cada trecho, cuidado por nós.',
tip_l:'Uma sugestão do concierge',card_k:'Uma sugestão para hoje',card_s:'Toque para abrir',tip_next:'Outra sugestão',
exp_h:'O que viver por lá',exp_p:'Três momentos escolhidos a dedo. Toque numa janela para entrar.',
quem:'Travel design não é montar pacote. É desenhar experiências sob medida, do primeiro desejo ao último detalhe.',
prop_l:'Propósito',prop:'Existir para que viajar volte a ser, sobretudo, uma experiência humana.',
miss_l:'Missão',miss:'Desenhar experiências de viagem profundamente pessoais, cuidando de cada detalhe para que o cliente viva o mundo com leveza, segurança e significado.',
vis_l:'Visão',vis:'Ser a referência mais completa em travel design e concierge no Brasil.',
c1:'anos de experiência',c2:'mil passageiros',c3:'quatro empresas trabalhando juntas',
dl_l:'O que entregamos',dl1:'Hotéis, resorts e residências de alto padrão',dl2:'Roteiro gastronômico feito para o seu gosto',dl3:'Passeios e experiências escolhidos a dedo',
como_h:'Do primeiro desejo ao último detalhe.',
steps:[['Escuta','Cada projeto começa numa conversa, nunca num destino.'],['Desenho do roteiro','Hotéis, mesas e experiências escolhidos para o seu momento de vida.'],['Execução silenciosa','Reservas, confirmações e logística sem falhas visíveis.'],['Acompanhamento contínuo','Presença discreta antes, durante e depois da viagem.']],
cuid_h:'O cuidado que você nem vê acontecer.',cuid_p:'Quando algo muda, a FASO já está resolvendo.',
n_time:'Dia 3 da viagem',pr1:'Concierge antes, durante e depois da viagem.',pr2:'Cada reserva validada direto com o fornecedor.',pr3:'A alternativa em mãos antes de você sentir o problema.',
br_h:s=>`O Brasil ${s==='primavera'?'nesta':'neste'} ${s}`,br_p:'Passe o mouse para espiar. Toque para abrir a janela.',
six_h:s=>`Seis destinos para ${s==='primavera'?'esta':'este'} ${s}`,six_p:'Cada um na sua melhor época.',
cal_h:'Uma janela para cada época do ano.',cal_p:'O site muda de destino sozinho ao longo do ano. Toque em qualquer ponto para abrir outra janela agora.',
next_l:'Próxima janela',in_days:n=>n<=1?'amanhã':`em ${n} dias`,
fim_h:'A FASO não se limita a vender viagens. Entrega a tranquilidade de saber que cada detalhe foi pensado, conduzido e acompanhado por quem cuida.',
tk_t:'Cartão de embarque',tk_p:'Passageiro',tk_you:'Você',tk_d:'Quando',tk_s:'Assento',tk_b:'Embarque',tk_bw:'Uma conversa',cta:'Comece por uma conversa',tk_note:'Atendimento pelo WhatsApp',
ft_tel:'Telefone',ft_priv:'Política de Privacidade e Cookies',ft_photo:'Fotografias: Pexels',ft_by:'Site por Eyesbot',
cl_open:'Abrir',cl_view:'Ver',cl_flip:'Virar',
rail:['A janela','Chegada','Rota','Sugestão','Experiências','Quem somos','Como','Cuidado','Brasil','Estação','Calendário','Convite'],next:'Avançar',to:'a'},
en:{snd_off:'Sound off',snd_on:'Sound on',in_snd:'Enter with sound',in_mute:'Enter in silence',
pre:'Preparing your window',pre_ok:n=>`Today, the window opens onto ${n}.`,pre_back:n=>`Good to see you again. Today, the window opens onto ${n}.`,
casa_h:'Every journey begins before the suitcase is packed.',casa_p:'It begins in a conversation, in listening closely to what you are looking for.',scroll:'Scroll to enter',
q_small:'Today, the window opens onto',time:t=>`It is ${t} there now.`,open_win:'Open the window',
f_time:'Local time',f_dist:'From São Paulo',f_coord:'Coordinates',km:k=>`${k.toLocaleString('en-US')} km`,
route_h:n=>`From São Paulo to ${n}.`,route_p:'Flight, transfer and arrival. Every leg, looked after by us.',
tip_l:'A note from the concierge',card_k:'A suggestion for today',card_s:'Tap to open',tip_next:'Another suggestion',
exp_h:'What to live there',exp_p:'Three moments, hand picked. Tap a window to step in.',
quem:'Travel design is not putting packages together. It is designing experiences made to measure, from the first wish to the last detail.',
prop_l:'Purpose',prop:'To exist so that travel becomes, above all, a human experience again.',
miss_l:'Mission',miss:'To design deeply personal journeys, caring for every detail so that clients live the world with ease, safety and meaning.',
vis_l:'Vision',vis:'To be the most complete reference in travel design and concierge in Brazil.',
c1:'years of experience',c2:'thousand passengers',c3:'four companies working together',
dl_l:'What we deliver',dl1:'High end hotels, resorts and residences',dl2:'A dining itinerary shaped to your taste',dl3:'Tours and experiences, hand picked',
como_h:'From the first wish to the last detail.',
steps:[['Listening','Every project begins in a conversation, never in a destination.'],['Designing the journey','Hotels, tables and experiences chosen for this moment of your life.'],['Silent execution','Bookings, confirmations and logistics with no visible flaws.'],['Continuous presence','Discreet company before, during and after the journey.']],
cuid_h:'Care you never even see happen.',cuid_p:'When something changes, FASO is already solving it.',
n_time:'Day 3 of the journey',pr1:'Concierge before, during and after the journey.',pr2:'Every booking confirmed directly with the supplier.',pr3:'The alternative in hand before you feel the problem.',
br_h:s=>`Brazil this ${s}`,br_p:'Hover to take a peek. Tap to open the window.',
six_h:s=>`Six destinations for this ${s}`,six_p:'Each one in its best season.',
cal_h:'A window for every time of year.',cal_p:'The site changes destination on its own through the year. Tap any point to open another window now.',
next_l:'Next window',in_days:n=>n<=1?'tomorrow':`in ${n} days`,
fim_h:'FASO does more than sell trips. It delivers the peace of mind of knowing every detail was thought through, guided and looked after by people who care.',
tk_t:'Boarding pass',tk_p:'Passenger',tk_you:'You',tk_d:'When',tk_s:'Seat',tk_b:'Boarding',tk_bw:'A conversation',cta:'Begin with a conversation',tk_note:'We answer on WhatsApp',
ft_tel:'Phone',ft_priv:'Privacy and Cookie Policy',ft_photo:'Photography: Pexels',ft_by:'Site by Eyesbot',
cl_open:'Open',cl_view:'View',cl_flip:'Flip',
rail:['The window','Arrival','Route','Suggestion','Experiences','About us','How','Care','Brazil','Season','Calendar','Invitation'],next:'Continue',to:'to'}};
let lang='pt';
try{const s=localStorage.getItem('faso-lang'); if(s==='en'||s==='pt')lang=s;}catch(e){}
const tr=a=>a[lang==='pt'?0:1], t=()=>T[lang];

/* ================= Datas e destino ================= */
const today=new Date();
const md=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function calIndex(d){const k=md(d);let i=CAL.length-1;for(let j=0;j<CAL.length;j++){if(CAL[j][0]<=k)i=j;}return i;}
function season(d){const k=md(d);if(k>='12-21'||k<'03-21')return SEAS[0];if(k<'06-21')return SEAS[1];if(k<'09-23')return SEAS[2];return SEAS[3];}
function daysUntil(mmdd){const [m,dd]=mmdd.split('-').map(Number);const base=new Date(today.getFullYear(),today.getMonth(),today.getDate());let x=new Date(today.getFullYear(),m-1,dd);if(x<=base)x=new Date(today.getFullYear()+1,m-1,dd);return Math.round((x-base)/864e5);}
const has=s=>PH[s]&&PH[s].length>0;
function defaultDest(){const i=calIndex(today);if(has(CAL[i][1]))return CAL[i][1];for(let k=1;k<CAL.length;k++){for(const j of [i+k,i-k]){const s=CAL[(j%CAL.length+CAL.length)%CAL.length][1];if(has(s))return s;}}return CAL[i][1];}
function localTime(tz){try{
  if(lang==='pt'){const p=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:tz}).formatToParts(new Date());const h=p.find(x=>x.type==='hour').value,m=p.find(x=>x.type==='minute').value;return {txt:`${h}h${m}`,h:+h};}
  const s=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:tz}).format(new Date()).toLowerCase();
  return {txt:s,h:+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:tz}).format(new Date())};
}catch(e){return {txt:'',h:12};}}
function dist(a,b){const R=6371,r=x=>x*Math.PI/180;const dl=r(b[0]-a[0]),dn=r(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(h))/10)*10;}
function coord(g){const f=(v,p,n)=>{const a=Math.abs(v),d=Math.floor(a),m=Math.round((a-d)*60);return `${d}°${String(m).padStart(2,'0')}′${v>=0?p:n}`;};return `${f(g[0],'N','S')} ${f(g[1],'E',lang==='pt'?'O':'W')}`;}
function fmtDay(k){const [m,d]=k.split('-').map(Number);return new Intl.DateTimeFormat(lang==='pt'?'pt-BR':'en-US',{day:'numeric',month:'short'}).format(new Date(2027,m-1,d)).replace('.','').replace(' de ',' ');}
function period(s){const i=CAL.findIndex(c=>c[1]===s);if(i<0){const se=SEAS.find(x=>x.br.includes(s)||x.six.includes(s));return se?tr(se.n).replace(/^./,c=>c.toUpperCase()):'';}
  const a=CAL[i][0],b=CAL[(i+1)%CAL.length][0];const [bm,bd]=b.split('-').map(Number);const e=new Date(2027,bm-1,bd-1);return `${fmtDay(a)} ${t().to} ${fmtDay(md(e))}`;}

/* ================= Visitante ================= */
let mem={v:0,last:{}};
try{mem=JSON.parse(localStorage.getItem('faso-mem'))||mem;}catch(e){}
const returning=mem.v>0; mem.v++;
const saveMem=()=>{try{localStorage.setItem('faso-mem',JSON.stringify(mem));}catch(e){}};

/* ================= Fotos ================= */
const portrait=()=>innerHeight>innerWidth*1.05;
const src=(s,p,m)=>`photos/${s}/${p.f}${m?'-m':''}.jpg`;
function imgHTML(s,p,alt,eager){const w=p.o==='h'?[1000,2400]:[820,1400];return `<img src="${src(s,p)}" srcset="${src(s,p,1)} ${w[0]}w, ${src(s,p)} ${w[1]}w" sizes="(max-width:820px) 100vw, 60vw" alt="${alt||''}" ${eager?'':'loading="lazy"'} decoding="async">`;}
function phHTML(s){const p=D[s].pal;return `<div class="ph" style="--a:${p[0]};--b:${p[1]};--c:${p[2]}"></div>`;}
function anyPic(s,o){if(!has(s))return phHTML(s);const pool=PH[s].filter(p=>!o||p.o===o);return imgHTML(s,pickOne(pool.length?pool:PH[s]),tr(D[s].n));}
function bgList(s){ // fotos para o fundo vivo, na orientação da tela
  if(!has(s))return ['pal:'+s];
  const o=portrait()?'v':'h', m=innerWidth<900;
  let l=PH[s].filter(p=>p.o===o); if(l.length<2)l=PH[s];
  const last=mem.last[s]; l=shuffle(l); if(l.length>1&&l[0].f===last)l.push(l.shift());
  mem.last[s]=l[0].f; saveMem();
  return l.map(p=>src(s,p,m));
}

/* ================= Fundo vivo (WebGL) ================= */
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision mediump float;
uniform sampler2D t0,t1;uniform vec2 r0,r1,view,mouse;uniform float time,mixv,dim,tintAmt,water;uniform vec3 tint;varying vec2 v;
vec2 cover(vec2 uv,vec2 img){float ra=view.x/view.y,ri=img.x/img.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);return (uv-.5)*s+.5;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
vec2 warp(vec2 uv,float tt){float w=smoothstep(.45,.95,uv.y);
 float n1=noise(uv*vec2(5.,26.)+vec2(tt*.12,tt*.42));float n2=noise(uv*vec2(12.,48.)-vec2(tt*.18,tt*.55));
 vec2 d=vec2(n1-.5,n2-.5)*.011*w*water; d+=vec2(sin(uv.y*26.+tt*.7),cos(uv.x*22.+tt*.5))*.0007*water; return uv+d;}
void main(){vec2 uv=v;float z=1.07+.035*sin(time*.045);vec2 u=(uv-.5)/z+.5+(mouse-.5)*.02;
 vec2 wu=warp(u,time);vec4 c0=texture2D(t0,cover(wu,r0));vec4 c1=texture2D(t1,cover(wu,r1));
 float n=noise(uv*3.5+time*.08)*.65+noise(uv*11.)*.35;float m=smoothstep(n-.16,n+.16,mixv*1.32-.16);
 vec3 col=mix(c0.rgb,c1.rgb,m);
 float sp=pow(noise(u*vec2(90.,220.)+vec2(0.,time*1.6)),16.)*smoothstep(.55,.95,uv.y)*water;col+=sp*.5;
 col=mix(col,tint,tintAmt);col*=dim;float vg=smoothstep(1.25,.35,length(uv-.5));col*=mix(.8,1.,vg);
 col+=(hash(uv*view+fract(time))-.5)*.03;gl_FragColor=vec4(col,1.);}`;
const bg={ok:false,cache:new Map(),list:[],li:0,mixv:0,a:null,b:null,busy:false,timer:0,previewing:false,
 look:{dim:1,tintAmt:0,tint:[.26,.33,.17],water:1},tgt:{dim:1,tintAmt:0,tint:[.26,.33,.17],water:1},mouse:[.5,.5],m:[.5,.5],t0:performance.now(),
 init(){
  const c=$('#bg'); const gl=c.getContext('webgl',{antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
  if(!gl){$('#bgFallback').style.display='block';c.style.display='none';return;}
  const sh=(type,s)=>{const o=gl.createShader(type);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
  try{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);this.pr=pr;}
  catch(e){console.warn(e);$('#bgFallback').style.display='block';c.style.display='none';return;}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(this.pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.u={};['t0','t1','r0','r1','view','mouse','time','mixv','dim','tintAmt','water','tint'].forEach(k=>this.u[k]=gl.getUniformLocation(this.pr,k));
  gl.uniform1i(this.u.t0,0);gl.uniform1i(this.u.t1,1);
  this.gl=gl;this.ok=true;this.resize();addEventListener('resize',()=>this.resize());
  addEventListener('pointermove',e=>{this.mouse=[e.clientX/innerWidth,e.clientY/innerHeight];},{passive:true});
  const loop=()=>{this.draw();requestAnimationFrame(loop);};requestAnimationFrame(loop);
 },
 resize(){if(!this.ok)return;const dpr=Math.min(devicePixelRatio||1,innerWidth<900?1.25:1.5),c=$('#bg');c.width=Math.round(innerWidth*dpr);c.height=Math.round(innerHeight*dpr);this.gl.viewport(0,0,c.width,c.height);},
 texFrom(source,w,h){const gl=this.gl,tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source);
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return {tx,w,h};},
 load(url){
  if(this.cache.has(url))return this.cache.get(url);
  const pr=new Promise(res=>{
   if(url.startsWith('pal:')){const s=url.slice(4),p=D[s].pal,c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,p[0]);g.addColorStop(.58,p[1]);g.addColorStop(1,p[2]);x.fillStyle=g;x.fillRect(0,0,64,128);
    res(this.ok?this.texFrom(c,16,9):{src:null});return;}
   const im=new Image();im.decoding='async';im.onload=()=>res(this.ok?this.texFrom(im,im.naturalWidth,im.naturalHeight):{src:url});im.onerror=()=>res(null);im.src=url;});
  this.cache.set(url,pr);return pr;
 },
 async show(url,instant){
  const tex=await this.load(url); if(!tex)return;
  if(!this.ok){this.fallback(url);return;}
  if(!this.a||instant){this.a=tex;this.b=tex;this.mixv=0;return;}
  if(tex===this.a)return;
  this.b=tex;this.mixv=0;
  await new Promise(r=>gsap.to(this,{mixv:1,duration:reduced?.01:2.4,ease:'power2.inOut',onComplete:r,overwrite:true}));
  this.a=this.b;this.mixv=0;
 },
 fallback(url){const fb=$('#bgFallback');let im=[...fb.children].find(x=>x.dataset.u===url);if(!im){if(url.startsWith('pal:')){const p=D[url.slice(4)].pal;im=document.createElement('div');im.style.cssText=`position:absolute;inset:0;opacity:0;transition:opacity 2s;background:linear-gradient(${p[0]},${p[1]} 58%,${p[2]})`;}else{im=document.createElement('img');im.src=url;}im.dataset.u=url;fb.appendChild(im);}
  [...fb.children].forEach(x=>x.classList.toggle('on',x===im));},
 setList(list){this.list=list;this.li=0;clearInterval(this.timer);
  this.timer=setInterval(()=>{if(this.previewing||document.hidden||this.list.length<2)return;this.li=(this.li+1)%this.list.length;this.show(this.list[this.li]);},9000);},
 preview(s){this.previewing=true;this.show(has(s)?bgList(s)[0]:'pal:'+s);},
 endPreview(){if(!this.previewing)return;this.previewing=false;this.show(this.list[this.li]);},
 setLook(o){Object.assign(this.tgt,o);},
 draw(){
  if(!this.ok||!this.a)return;const gl=this.gl,u=this.u,L=this.look,G=this.tgt,k=.05;
  L.dim+=(G.dim-L.dim)*k;L.tintAmt+=(G.tintAmt-L.tintAmt)*k;L.water+=(G.water-L.water)*k;for(let i=0;i<3;i++)L.tint[i]+=(G.tint[i]-L.tint[i])*k;
  this.m[0]+=(this.mouse[0]-this.m[0])*.04;this.m[1]+=(this.mouse[1]-this.m[1])*.04;
  const tm=reduced?0:(performance.now()-this.t0)/1000;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.a.tx);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.b.tx);
  gl.uniform2f(u.r0,this.a.w,this.a.h);gl.uniform2f(u.r1,this.b.w,this.b.h);gl.uniform2f(u.view,gl.canvas.width,gl.canvas.height);
  gl.uniform2f(u.mouse,this.m[0],this.m[1]);gl.uniform1f(u.time,tm);gl.uniform1f(u.mixv,this.mixv);
  gl.uniform1f(u.dim,L.dim);gl.uniform1f(u.tintAmt,L.tintAmt);gl.uniform1f(u.water,reduced?0:L.water);gl.uniform3f(u.tint,L.tint[0],L.tint[1],L.tint[2]);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }};

/* ================= Sala (SVG) ================= */
const room={t0:performance.now(),open:0,gust:0,mx:0,my:0,dust:[],
 init(){
  const svg=$('#room'), far=$('#far'), near=$('#near');
  // embrulha para separar parallax do mouse e câmera
  const wrap=(g,id)=>{const w=document.createElementNS('http://www.w3.org/2000/svg','g');w.id=id;g.parentNode.insertBefore(w,g);w.appendChild(g);return w;};
  this.farM=wrap(far,'farM');this.nearM=wrap(near,'nearM');
  // reposiciona móveis: poltrona e espelho à direita, mesa ao lado, mala à esquerda da janela
  const kids=[...near.children];
  const place=[[0,'translate(950 -14)'],[1,'translate(950 -14)'],[2,'translate(1000 0)'],[3,'translate(600 0)'],[4,'translate(600 0)'],[5,null],[6,null],[7,'translate(-520 0)'],[8,'translate(240 0)']];
  place.forEach(([i,tf])=>{const el=kids[i];if(!el)return;if(tf===null){el.remove();return;}el.setAttribute('transform',tf);});
  // assoalho em perspectiva
  let b='';for(let x=-2400;x<=4400;x+=150){const x2=x+(1000-x)*.409;b+=`M${x} 1000L${x2.toFixed(1)} 820`;}
  $('#boards').innerHTML=`<path class="ln" d="${b}" style="stroke-opacity:.09"/>`;
  // poeira na luz
  const dg=$('#dust');for(let i=0;i<34;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',(Math.random()*1.6+.6).toFixed(2));c.setAttribute('fill','#fffbe9');dg.appendChild(c);
   this.dust.push({el:c,x:820+Math.random()*420,y:300+Math.random()*640,s:.2+Math.random()*.5,ph:Math.random()*6.28});}
  this.fit();addEventListener('resize',()=>this.fit());
  addEventListener('pointermove',e=>{this.mx=e.clientX/innerWidth-.5;this.my=e.clientY/innerHeight-.5;},{passive:true});
  const loop=()=>{this.frame();requestAnimationFrame(loop);};requestAnimationFrame(loop);
 },
 fit(){$('#room').setAttribute('viewBox',portrait()?'640 -300 720 1300':'0 0 1600 1000');},
 curtain(side,tm){
  const L=side<0, x0=L?735:1265, x1=L?850:1150, top=150, bot=828, n=18, amp=(reduced?0:4)+this.gust*18, mx=this.mx*10;
  const pts=[];for(let i=0;i<=n;i++){const y=top+(bot-top)*i/n, k=(y-top)/(bot-top);const sw=Math.sin(tm*.9+y*.012)*amp*k+mx*k*(L?1:-1)*-1;pts.push([x1+sw*(L?1:-1)*-1,y]);}
  let d=`M${x0} ${top}L${x1} ${top}`;pts.forEach(p=>d+=`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
  const last=pts[pts.length-1];d+=`Q${((x0+last[0])/2).toFixed(1)} ${bot+10} ${x0} ${bot}Z`;
  let f='';[.25,.5,.75].forEach(r=>{const xf=x0+(x1-x0)*r;f+=`M${xf.toFixed(1)} ${top}`;for(let i=1;i<=n;i++){const y=top+(bot-top)*i/n,k=(y-top)/(bot-top);const sw=Math.sin(tm*.9+y*.012+r*2)*amp*k*r+mx*k*r*(L?-1:1);f+=`L${(xf+sw).toFixed(1)} ${y.toFixed(1)}`;}});
  return [d,f];
 },
 frame(){
  if(!this.visible)return;
  const tm=(performance.now()-this.t0)/1000;
  const [dl,fl]=this.curtain(-1,tm),[dr,fr]=this.curtain(1,tm);
  $('#curLp').setAttribute('d',dl);$('#curLf').setAttribute('d',fl);$('#curRp').setAttribute('d',dr);$('#curRf').setAttribute('d',fr);
  this.gust*=.985;
  if(!reduced)this.dust.forEach(p=>{const y=p.y-((tm*p.s*14)%640);const yy=y<300?y+640:y;p.el.setAttribute('cx',(p.x+Math.sin(tm*.6+p.ph)*12).toFixed(1));p.el.setAttribute('cy',yy.toFixed(1));p.el.setAttribute('opacity',(.25+.5*Math.abs(Math.sin(tm*.8+p.ph))).toFixed(2));});
  const k=reduced?0:1;
  this.farM.setAttribute('transform',`translate(${(-this.mx*10*k).toFixed(2)} ${(-this.my*6*k).toFixed(2)})`);
  this.nearM.setAttribute('transform',`translate(${(-this.mx*28*k).toFixed(2)} ${(-this.my*12*k).toFixed(2)})`);
  $('#beam').setAttribute('opacity',(.42+.08*Math.sin(tm*.5)).toFixed(3));
 }};

/* ================= Helpers de texto ================= */
function split(el,txt){el.innerHTML=txt.split(' ').map(w=>`<span class="w"><span class="wi">${w}</span></span>`).join(' ');}
function splitChars(el,txt){el.innerHTML=txt.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span class="ch">${c}</span>`).join('')}</span>`).join(' ');}

/* ================= Render do destino ================= */
let cur, ctx, tips=[], tipAt=0, this_k=1;
function renderDOM(){
  const d=D[cur], g=GEO[cur], tx=t(), se=season(today), sname=tr(se.n);
  document.documentElement.lang=lang==='pt'?'pt-BR':'en';
  $$('[data-i]').forEach(el=>{const v=tx[el.dataset.i];if(typeof v==='string'){if(el.classList.contains('split'))split(el,v);else el.textContent=v;}});
  $('#sndTxt').textContent=soundOn?tx.snd_on:tx.snd_off;
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  $('#next').setAttribute('aria-label',tx.next);
  $('#rail').innerHTML=tx.rail.map((n,i)=>`<button data-go="${i}"><span>${n}</span><i></i></button>`).join('');
  $('#qName').textContent=tr(d.n);
  $('#arrCountry').textContent=tr(d.c); splitChars($('#arrName'),tr(d.n)); $('#arrWhy').textContent=tr(d.w);
  $('#fDist').textContent=tx.km(dist(GEO.origem,g)); $('#fCoord').textContent=coord(g);
  $('#routeH').textContent=tx.route_h(tr(d.n));
  // rota no mapa
  const P=c=>[(c[1]+180)/360*1000,(90-c[0])/180*500];
  const A=P(GEO.origem),B=P(g),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const arc=`M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${mx.toFixed(1)} ${(my-len*.32).toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
  $('#arcBase').setAttribute('d',arc);$('#arcLine').setAttribute('d',arc);
  {const cy=my-len*.32,x0=Math.min(A[0],B[0]),x1=Math.max(A[0],B[0]),y0=Math.min(A[1],B[1],cy),y1=Math.max(A[1],B[1]);
   const ar=innerWidth<=820?1.3:2.5;let w=Math.max(x1-x0+160,300),hh=Math.max(y1-y0+110,w/ar);w=Math.max(w,hh*ar);
   const cx=(x0+x1)/2,cyy=(y0+y1)/2;$('#map').setAttribute('viewBox',`${(cx-w/2).toFixed(1)} ${(cyy-hh/2).toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)}`);
   const k=w/1000;$('#map').dataset.k=k;['ptA','ptB'].forEach(id=>$('#'+id).setAttribute('r',4*k*1.6));['ringA','ringB'].forEach(id=>$('#'+id).setAttribute('r',10*k*1.6));
   $$('#map text').forEach(te=>te.setAttribute('font-size',(12*k*1.7).toFixed(2)));this_k=k;}
  [['ptA','ringA','txA',A,'GRU'],['ptB','ringB','txB',B,g[2]]].forEach(([p,r,tt,c,code])=>{$('#'+p).setAttribute('cx',c[0]);$('#'+p).setAttribute('cy',c[1]);$('#'+r).setAttribute('cx',c[0]);$('#'+r).setAttribute('cy',c[1]);const te=$('#'+tt);te.setAttribute('x',c[0]+14*(this_k||1));te.setAttribute('y',c[1]+5*(this_k||1));te.textContent=code;});
  // carta
  tips=shuffle(d.t.map((_,i)=>i));tipAt=0;$('#tip').textContent=tr(d.t[tips[0]]);$('#cardWhere').textContent=tr(d.n);
  $('#card').classList.remove('flip');$('#card').dataset.cl=tx.cl_flip;
  // experiências
  const all=shuffle(PH[cur]||[]), used=new Set();
  const take=f=>{let p=all.find(x=>!used.has(x)&&f(x))||all.find(x=>!used.has(x))||pickOne(all);if(p)used.add(p);return p;};
  const spots=[0,1,2].map(i=>take(p=>p.s===i));
  $('#ghost').textContent=tr(d.n);
  $('#xtrack').innerHTML=d.s.map((sp,i)=>{const p=spots[i];return `<div class="xitem ${p&&p.o==='h'?'h':''}"><div class="arch" data-c="1" data-cl="${tx.cl_view}" data-lb="${i}">${p?imgHTML(cur,p,tr(sp[0])):phHTML(cur)}</div><div class="cap"><p class="n">${String(i+1).padStart(2,'0')}</p><h3>${tr(sp[0])}</h3><p>${tr(sp[1])}</p></div></div>`;}).join('');
  // quem somos
  split($('#quemBig'),tx.quem);
  // como trabalhamos
  const rest=[...new Set(shuffle(all))];
  const inst=has('inst')?shuffle(PH.inst):null;
  const pic=i=>inst?imgHTML('inst',inst[i%inst.length],''):(rest.length?imgHTML(cur,rest[i%rest.length],''):phHTML(cur));
  $('#stops').innerHTML=tx.steps.map((st,i)=>`<div class="stop ${i%2?'r':''}"><div class="arch">${pic(i)}</div><div class="txt"><p class="n">${i+1}</p><h3>${st[0]}</h3><p>${st[1]}</p></div></div>`).join('');
  // cuidado
  $('#nMsg').textContent=tr(d.i[0]);$('#nFix').textContent=tr(d.i[1]);$('#cuidBg').innerHTML=pic(5);
  // Brasil e estação
  $('#brH').textContent=tx.br_h(sname);
  $('#duo').innerHTML=se.br.map(b=>{const x=D[b];return `<button class="dcard" data-open="${b}" data-peek="${b}" data-c="1" data-cl="${tx.cl_open}"><div class="arch">${anyPic(b,'v')}</div><h3>${tr(x.n)}</h3><p class="meta">${tr(x.c)}</p><p>${tr(x.w)}</p></button>`;}).join('');
  $('#sixH').textContent=tx.six_h(sname);
  $('#six').innerHTML=se.six.map(b=>{const x=D[b];return `<li><button data-open="${b}" data-peek="${b}" data-c="1" data-cl="${tx.cl_open}"><div class="arch">${anyPic(b,'v')}</div><b>${tr(x.n)}</b><small>${tr(x.w)}</small></button></li>`;}).join('');
  renderRing();
  // embarque
  $('#tkTo').textContent=g[2];$('#tkToN').textContent=tr(d.n);$('#tkDate').textContent=period(cur);
  let bars='',x=0,seed=[...cur].reduce((a,c)=>a+c.charCodeAt(0),0);const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
  while(x<180){const w=1+Math.floor(rnd()*3.2);if(rnd()>.35)bars+=`<rect x="${x}" y="0" width="${w}" height="58" fill="#321f16"/>`;x+=w+1;}
  $('#barcode').innerHTML=bars;
  const wa=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lang==='pt'?`Olá! Vi a janela de ${tr(d.n)} no site da FASO e gostaria de conversar.`:`Hello! I saw the ${tr(d.n)} window on the FASO site and would like to talk.`)}`;
  $('#cta').href=wa;$('#wa').href=wa;
  $('#openWin').dataset.cl=tx.cl_open;
  tick();
}
function tick(){if(!cur)return;const d=D[cur],lt=localTime(d.tz);$('#now').textContent=`${tr(d.n)}, ${lt.txt}`;$('#qTime').textContent=t().time(lt.txt);$('#fTime').textContent=lt.txt;}
setInterval(tick,20000);

function renderRing(){
  const tx=t(),ci=calIndex(today),ni=(ci+1)%CAL.length,R=168,C=200;
  const doy=k=>{const [m,dd]=k.split('-').map(Number);return (Date.UTC(2027,m-1,dd)-Date.UTC(2027,0,1))/864e5;};
  const pos=(k,r)=>{const a=doy(k)/365*2*Math.PI-Math.PI/2;return [C+r*Math.cos(a),C+r*Math.sin(a)];};
  const months=lang==='pt'?['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ']:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  let s=`<svg viewBox="0 0 400 400" role="group" aria-label="${tx.cal_h}"><circle id="ringC" cx="200" cy="200" r="${R}" fill="none" stroke="#43542c" stroke-opacity=".3"/>`;
  months.forEach((m,i)=>{const [x,y]=pos(String(i+1).padStart(2,'0')+'-15',R+24);s+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${m}</text>`;});
  const [tx0,ty0]=pos(md(today),R);s+=`<circle cx="${tx0}" cy="${ty0}" r="3.5" fill="#849cc1"/>`;
  CAL.forEach(([k,sl])=>{const [x,y]=pos(k,R),c=sl===cur;s+=`<g class="dot${c?' cur':''}" data-open="${sl}" data-peek="${sl}" tabindex="0" role="button" aria-label="${tr(D[sl].n)}" data-c="1" data-cl="${tx.cl_open}">${c?`<circle class="p" cx="${x}" cy="${y}" r="9"/>`:''}<circle class="c" cx="${x}" cy="${y}" r="${c?9:6}"/><circle cx="${x}" cy="${y}" r="16" fill="transparent"/></g>`;});
  s+=`</svg><div class="mid"><div><small id="ringL">${tx.next_l}</small><b id="ringN">${tr(D[CAL[ni][1]].n)}</b><small id="ringD">${tx.in_days(daysUntil(CAL[ni][0]))}</small></div></div>`;
  $('#ring').innerHTML=s;
  $$('#ring .dot').forEach(gg=>{const sl=gg.dataset.open,x=CAL.find(c=>c[1]===sl);
    const show=()=>{$('#ringL').textContent=period(sl);$('#ringN').textContent=tr(D[sl].n);$('#ringD').textContent=tr(D[sl].w);};
    const back=()=>{$('#ringL').textContent=tx.next_l;$('#ringN').textContent=tr(D[CAL[ni][1]].n);$('#ringD').textContent=tx.in_days(daysUntil(CAL[ni][0]));};
    gg.addEventListener('mouseenter',show);gg.addEventListener('focus',show);gg.addEventListener('mouseleave',back);gg.addEventListener('blur',back);
    gg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDest(sl);}});});
}

/* ================= Animações ligadas à rolagem ================= */
const marks={};
let casaTL;
function inkFor(id){return ({casa:'dg',exp:'dg',como:'dg',calendario:'dg'})[id]||'beige';}
function build(){
  const mob=innerWidth<=820;
  // ---- casa: atravessar a janela
  casaTL=gsap.timeline({scrollTrigger:{trigger:'#casa',start:'top top',end:'+=460%',pin:true,scrub:reduced?true:1.1,
    onUpdate:s=>{room.visible=s.progress<.97;sound.level('casa',s.progress);setInk('casa',s.progress>.8?'beige':'dg');},
    onToggle:s=>{if(s.isActive)bg.setLook({dim:1,tintAmt:0,water:1});}}});
  casaTL.to('#hint',{autoAlpha:0,duration:.5},0)
   .to('#tCasa',{autoAlpha:0,y:-40,duration:.8},.9)
   .fromTo('#tQ',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.8},1.7)
   .to('#tQ',{autoAlpha:0,y:-40,duration:.7},3.5)
   .to('#curL',{x:-150,duration:1.3,ease:'power2.inOut',onStart:()=>{room.gust=1;}},3.2)
   .to('#curR',{x:150,duration:1.3,ease:'power2.inOut'},3.2)
   .to('#leafL',{scaleX:.12,skewY:-7,svgOrigin:'820 560',duration:1.2,ease:'power2.inOut'},3.7)
   .to('#leafR',{scaleX:.12,skewY:7,svgOrigin:'1180 560',duration:1.2,ease:'power2.inOut'},3.7)
   .to('#dust',{autoAlpha:0,duration:.5},4.5)
   .to('#far',{scale:10,svgOrigin:'1000 540',duration:3,ease:'power2.in'},4.6)
   .to('#near',{scale:16,svgOrigin:'1000 760',duration:2.4,ease:'power2.in'},4.6)
   .to('#near',{autoAlpha:0,duration:.8},5.6)
   .to('#room',{autoAlpha:0,duration:.6},7.2);
  marks.casa=()=>0; marks.open=()=>casaTL.scrollTrigger.end-2;
  // ---- olhar do fundo em cada seção
  const look=(sel,o,ink)=>ScrollTrigger.create({trigger:sel,start:'top 55%',end:'bottom 55%',onToggle:s=>{if(s.isActive){bg.setLook(o);sound.level(sel.slice(1));}}});
  look('#chegada',{dim:1,tintAmt:0,water:1});
  look('#rota',{dim:.3,tintAmt:.35,tint:[.2,.13,.09],water:.6});
  look('#carta',{dim:.55,tintAmt:0,water:.8});
  look('#quem',{dim:.92,tintAmt:.84,tint:[.26,.33,.17],water:.5});
  look('#brasil',{dim:.5,tintAmt:.1,tint:[.2,.13,.09],water:.8});
  look('#estacao',{dim:.42,tintAmt:.25,tint:[.26,.33,.17],water:.8});
  look('#convite',{dim:.6,tintAmt:.1,tint:[.2,.13,.09],water:1});
  // ---- chegada
  gsap.from('#arrName .ch',{yPercent:110,rotate:6,duration:1.2,ease:'power4.out',stagger:.035,scrollTrigger:{trigger:'#chegada',start:'top 60%'}});
  gsap.from(['#arrCountry','#arrWhy','.facts div'],{autoAlpha:0,y:24,duration:1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'#chegada',start:'top 45%'}});
  gsap.to('.arr',{y:-80,autoAlpha:.2,ease:'none',scrollTrigger:{trigger:'#chegada',start:'top top',end:'bottom top',scrub:true}});
  // ---- rota
  const arc=$('#arcLine'),L=arc.getTotalLength();gsap.set(arc,{strokeDasharray:L,strokeDashoffset:L});
  const plane=$('#plane');const placePlane=p=>{const a=arc.getPointAtLength(L*p),b=arc.getPointAtLength(Math.min(L,L*p+1));plane.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}) scale(${(+$('#map').dataset.k||1)*1.8})`);};placePlane(0);
  gsap.timeline({scrollTrigger:{trigger:'#rota',start:'top top',end:mob?'+=90%':'+=130%',pin:true,scrub:1}})
   .from('.route h2,.route p',{autoAlpha:0,y:30,stagger:.1,duration:.4},0)
   .from('#map .dots',{autoAlpha:0,duration:.5},0)
   .to(arc,{strokeDashoffset:0,duration:1.4,ease:'none',onUpdate:function(){placePlane(this.progress());}},.35)
   .fromTo('#ringB',{attr:{r:2*this_k}},{attr:{r:26*this_k},autoAlpha:0,duration:.5},1.7);
  // ---- carta
  gsap.from('.deck',{y:80,rotate:-6,autoAlpha:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'#carta',start:'top 60%'}});
  // ---- experiências: trilho horizontal
  const track=$('#xtrack');const dx=()=>Math.max(0,track.scrollWidth-innerWidth+innerWidth*.08);
  const xt=gsap.to(track,{x:()=>-dx(),ease:'none',scrollTrigger:{trigger:'#exp',start:'top top',end:()=>'+='+dx(),pin:true,scrub:1,invalidateOnRefresh:true,onUpdate:s=>gsap.set('.xhead',{autoAlpha:1-clamp(s.progress*5)})}});
  gsap.to('#ghost',{x:()=>-dx()*.35,ease:'none',scrollTrigger:{trigger:'#exp',start:'top top',end:()=>'+='+dx(),scrub:1,invalidateOnRefresh:true}});
  $$('.xitem').forEach(it=>{
    gsap.fromTo(it.querySelector('img'),{xPercent:-8},{xPercent:8,ease:'none',scrollTrigger:{trigger:it,containerAnimation:xt,start:'left right',end:'right left',scrub:true}});
    gsap.from(it.querySelectorAll('.cap > *'),{y:40,autoAlpha:0,stagger:.08,duration:.9,ease:'power3.out',scrollTrigger:{trigger:it,containerAnimation:xt,start:'left 75%'}});
  });
  gsap.from('.xhead > *',{autoAlpha:0,y:30,stagger:.1,duration:1,scrollTrigger:{trigger:'#exp',start:'top 60%'}});
  // ---- quem somos: palavras acendem com a rolagem
  gsap.to('#quemBig .wi',{opacity:1,stagger:.05,ease:'none',scrollTrigger:{trigger:'#quemBig',start:'top 80%',end:'bottom 35%',scrub:true}});
  gsap.from('.rows > div,.creds > div,.deliver li',{autoAlpha:0,y:30,stagger:.08,duration:1,ease:'power3.out',scrollTrigger:{trigger:'.rows',start:'top 85%'}});
  $$('.creds b[data-count]').forEach(b=>{const o={v:0},n=+b.dataset.count,pre=b.dataset.pre||'';
    ScrollTrigger.create({trigger:b,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:n,duration:2.2,ease:'power2.out',onUpdate:()=>b.textContent=pre+Math.round(o.v).toLocaleString(lang==='pt'?'pt-BR':'en-US')})});});
  // ---- como: linha que se desenha
  const box=$('#pathBox'),stops=$$('.stop');
  const drawThread=()=>{const r=box.getBoundingClientRect();let d='';stops.forEach((s,i)=>{const a=s.querySelector('.arch').getBoundingClientRect();const x=a.left-r.left+a.width/2,y=a.top-r.top+a.height/2;
      if(!i)d=`M${x.toFixed(1)} ${(y-a.height*.7).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;else{const p=d.match(/(-?[\d.]+) (-?[\d.]+)$/);const px=+p[1],py=+p[2],my=(py+y)/2;d+=`C${px.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;}});
    $('#thread').setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);$('#threadBase').setAttribute('d',d);$('#threadLine').setAttribute('d',d);
    const tl=$('#threadLine').getTotalLength();gsap.set('#threadLine',{strokeDasharray:tl,strokeDashoffset:tl});return tl;};
  drawThread();
  gsap.to('#threadLine',{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'#pathBox',start:'top 70%',end:'bottom 70%',scrub:true,onRefresh:drawThread}});
  stops.forEach(s=>{const a=s.querySelector('.arch');
    gsap.timeline({scrollTrigger:{trigger:s,start:'top 75%'}})
     .to(a,{clipPath:'inset(0% 0 0 0)',duration:1.4,ease:'power4.inOut'})
     .from(a.querySelector('img,.ph'),{scale:1.35,duration:1.8,ease:'power3.out'},0)
     .from(s.querySelectorAll('.txt > *'),{autoAlpha:0,y:30,stagger:.1,duration:.9,ease:'power3.out'},.3);});
  // ---- cuidado: a conversa
  const chat=gsap.timeline({paused:mob,defaults:{ease:'power3.out'}})
   .to('#b1',{autoAlpha:1,y:0,duration:.6},0).to('#typ',{autoAlpha:1,duration:.3},.8).to('#typ',{autoAlpha:0,height:0,padding:0,duration:.3},1.8)
   .to('#b2',{autoAlpha:1,y:0,duration:.6},1.9).from('.promise li',{autoAlpha:0,x:-20,stagger:.15,duration:.6},2.3);
  if(mob){ScrollTrigger.create({trigger:'#thread2',start:'top 70%',once:true,onEnter:()=>chat.play()});}
  else ScrollTrigger.create({trigger:'#cuidado',start:'top top',end:'+=140%',pin:true,scrub:1,animation:chat});
  gsap.from('#cuidado h2 .wi',{yPercent:110,stagger:.05,duration:1,ease:'power4.out',scrollTrigger:{trigger:'#cuidado',start:'top 60%'}});
  // ---- Brasil e estação
  gsap.from('.dcard',{y:80,autoAlpha:0,stagger:.15,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'#duo',start:'top 80%'}});
  gsap.from('.six li',{y:70,autoAlpha:0,stagger:.08,duration:1,ease:'power3.out',scrollTrigger:{trigger:'#six',start:'top 85%'}});
  // ---- calendário
  gsap.from('#ring .dot',{scale:0,transformOrigin:'center',stagger:.04,duration:.6,ease:'back.out(2)',scrollTrigger:{trigger:'#ring',start:'top 75%'}});
  gsap.fromTo('#ringC',{strokeDasharray:1060,strokeDashoffset:1060},{strokeDashoffset:0,duration:1.6,ease:'power2.inOut',scrollTrigger:{trigger:'#ring',start:'top 75%'}});
  // ---- convite
  gsap.from('#ticket',{y:120,rotateX:28,autoAlpha:0,duration:1.4,ease:'power3.out',scrollTrigger:{trigger:'#ticket',start:'top 85%'}});
  // ---- títulos que sobem palavra por palavra
  $$('#como h2.split,#calendario h2.split,#convite h2.split').forEach(h=>gsap.from(h.querySelectorAll('.wi'),{yPercent:110,stagger:.04,duration:1,ease:'power4.out',scrollTrigger:{trigger:h,start:'top 82%'}}));
  // ---- marcas para a navegação
  ['chegada','rota','carta','exp','quem','como','cuidado','brasil','estacao','calendario','convite'].forEach(id=>{const st=ScrollTrigger.create({trigger:'#'+id,start:'top top'});marks[id]=()=>st.start;});
  // ---- cor dos controles
  ['exp','como','calendario'].forEach(id=>ScrollTrigger.create({trigger:'#'+id,start:'top 40px',end:'bottom 40px',onToggle:s=>setInk(id,s.isActive?'dg':'beige')}));
}
const inks={};
function setInk(id,v){inks[id]=v;const c=Object.values(inks).includes('dg')?'var(--dg)':'var(--beige)';$('#chrome').style.color=c;$('#rail').style.color=c;$('#next').style.color=c;}

/* ================= Navegação ================= */
let lenis=null;
const ORDER=['casa','chegada','rota','carta','exp','quem','como','cuidado','brasil','estacao','calendario','convite'];
function goTo(y,opt){if(lenis)lenis.scrollTo(y,Object.assign({duration:Math.min(5,1.2+Math.abs(y-scrollY)/innerHeight*.35),easing:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},opt||{}));else scrollTo(0,y);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const id=ORDER[+b.dataset.go];goTo(id==='casa'?0:marks[id]());}});
$('#next').onclick=()=>{const ys=[marks.open(),...ORDER.slice(1).map(id=>marks[id]())].sort((a,b)=>a-b);const n=ys.find(v=>v>scrollY+10);if(n!==undefined)goTo(n);};
$('#openWin').onclick=()=>{goTo(marks.open());sound.chime(392);};
function railUpdate(){const y=scrollY+innerHeight*.35;let idx=0;ORDER.forEach((id,i)=>{const m=id==='casa'?0:marks[id]&&marks[id]();if(m!==undefined&&y>=m)idx=i;});$$('#rail button').forEach((b,i)=>b.classList.toggle('on',i===idx));
  const last=marks.convite?marks.convite():1e9;$('#next').classList.toggle('end',scrollY>=last-10);}

/* ================= Abrir outra janela ================= */
function openDest(s){
  if(!D[s])return; const c=$('#curtain'); c.classList.add('on'); sound.chime(440); bg.previewing=false;
  setTimeout(()=>{ if(location.hash!=='#'+s)history.replaceState(null,'','#'+s); setDest(s); if(lenis)lenis.scrollTo(0,{immediate:true});else scrollTo(0,0);
    ScrollTrigger.refresh(); setTimeout(()=>{c.classList.remove('on');intro();},300);},reduced?0:700);
}
function setDest(s){cur=s;bg.setList(bgList(s));bg.show(bg.list[0],false);rebuild();}
function rebuild(){const y=scrollY;if(ctx)ctx.revert();renderDOM();ctx=gsap.context(build);ScrollTrigger.refresh();if(lenis)lenis.scrollTo(y,{immediate:true});bindDynamic();}
addEventListener('hashchange',()=>{const s=location.hash.slice(1);if(D[s]&&s!==cur)openDest(s);});
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b){e.preventDefault();openDest(b.dataset.open);}});
$$('.lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('faso-lang',lang)}catch(e){}rebuild();});

/* ================= Interações ================= */
function bindDynamic(){
  // espiar destino: o fundo troca ao passar o mouse
  $$('[data-peek]').forEach(el=>{el.addEventListener('mouseenter',()=>bg.preview(el.dataset.peek));el.addEventListener('mouseleave',()=>bg.endPreview());});
  // janelas da galeria abrem em tela cheia
  $$('[data-lb]').forEach(el=>el.addEventListener('click',()=>openLB(el,+el.dataset.lb)));
}
// carta
$('#card').addEventListener('click',()=>{$('#card').classList.toggle('flip');sound.chime(587.33);});
$('#tipNext').onclick=()=>{
  const c=$('#card'),d=D[cur];sound.chime(523.25);
  gsap.timeline().to(c,{x:-90,rotate:-10,autoAlpha:0,duration:.45,ease:'power2.in'})
   .add(()=>{c.classList.remove('flip');tipAt=(tipAt+1)%tips.length;$('#tip').textContent=tr(d.t[tips[tipAt]]);})
   .fromTo(c,{x:90,rotate:10},{x:0,rotate:0,autoAlpha:1,duration:.6,ease:'power3.out'})
   .add(()=>c.classList.add('flip'),'+=.15');
};
// lightbox
let lbFrom=null;
function openLB(el,i){
  const r=el.getBoundingClientRect(),lb=$('#lb'),im=$('#lbImg'),d=D[cur];lbFrom=el;
  im.innerHTML=el.innerHTML;$('#lbL').textContent=tr(d.n);$('#lbH').textContent=tr(d.s[i][0]);$('#lbP').textContent=tr(d.s[i][1]);
  lb.style.display='block';if(lenis)lenis.stop();
  gsap.set(im,{left:r.left,top:r.top,width:r.width,height:r.height,borderRadius:'999px 999px 0 0'});
  gsap.timeline().to(im,{left:0,top:0,width:innerWidth,height:innerHeight,borderRadius:0,duration:1.1,ease:'power4.inOut'})
   .to('.lbcap,#lbX',{autoAlpha:1,duration:.6},'-=.3');
  im.insertAdjacentHTML('beforeend','<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(30,18,10,.7),transparent 55%)"></div>');
}
function closeLB(){const lb=$('#lb'),im=$('#lbImg');if(lb.style.display!=='block')return;const r=lbFrom.getBoundingClientRect();
  gsap.timeline({onComplete:()=>{lb.style.display='none';if(lenis)lenis.start();}}).to('.lbcap,#lbX',{autoAlpha:0,duration:.3})
   .to(im,{left:r.left,top:r.top,width:r.width,height:r.height,borderRadius:'999px 999px 0 0',duration:.9,ease:'power4.inOut'});}
$('#lbX').onclick=closeLB;$('#lb').addEventListener('click',e=>{if(e.target.id==='lb'||e.target.closest('#lbImg'))closeLB();});
addEventListener('keydown',e=>{if(e.key==='Escape')closeLB();});
// cartão de embarque: inclina com o mouse e destaca o canhoto ao clicar
const tk=$('#ticket');
tk.addEventListener('pointermove',e=>{if(!finePointer||reduced)return;const r=tk.getBoundingClientRect();gsap.to(tk,{rotateY:((e.clientX-r.left)/r.width-.5)*10,rotateX:-((e.clientY-r.top)/r.height-.5)*8,duration:.6,ease:'power2.out'});});
tk.addEventListener('pointerleave',()=>gsap.to(tk,{rotateY:0,rotateX:0,duration:.8}));
$('#cta').addEventListener('click',()=>{sound.chime(659.25);if(reduced)return;gsap.timeline().to('#stub',{rotate:9,y:26,x:10,duration:.5,ease:'power2.out'}).to('#stub',{rotate:0,y:0,x:0,duration:.8,ease:'elastic.out(1,.5)'},'+=1.2');});

/* cursor */
if(finePointer){
  const c=$('#cur'),dot=$('#curDot'),xs=gsap.quickTo(c,'x',{duration:.45,ease:'power3'}),ys=gsap.quickTo(c,'y',{duration:.45,ease:'power3'});
  addEventListener('pointermove',e=>{xs(e.clientX);ys(e.clientY);gsap.set(dot,{x:e.clientX,y:e.clientY});},{passive:true});
  document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-c],a,button');if(el&&el.dataset.cl){$('#curTxt').textContent=el.dataset.cl;c.classList.add('big');}else c.classList.remove('big');});
}
/* botões magnéticos */
if(finePointer&&!reduced)document.addEventListener('pointermove',e=>{const b=e.target.closest('.btn');$$('.btn').forEach(x=>{if(x!==b&&x._m){gsap.to(x,{x:0,y:0,duration:.6});x._m=0;}});
  if(b){const r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.25,y:(e.clientY-r.top-r.height/2)*.35,duration:.4});b._m=1;}},{passive:true});

/* ================= Som ================= */
let soundOn=false;
const sound={ac:null,open:0,KIND:{mar:{lp:220,top:5200,rate:.09,depth:.4,pad:.75},neve:{lp:600,top:2600,rate:.05,depth:.25,pad:.55},cidade:{lp:140,top:900,rate:.03,depth:.15,pad:.9},campo:{lp:380,top:2400,rate:.06,depth:.3,pad:.7},deserto:{lp:420,top:1800,rate:.05,depth:.3,pad:.6},savana:{lp:360,top:2000,rate:.06,depth:.3,pad:.7}},
 BASE:{chegada:.95,rota:.35,carta:.6,exp:.75,quem:.45,como:.4,cuidado:.15,brasil:.6,estacao:.6,calendario:.4,convite:.25},
 init(){if(this.ac)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=this.ac=new AC();
  this.master=ac.createGain();this.master.gain.value=0;this.master.connect(ac.destination);
  const len=ac.sampleRate*5,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.4;}
  for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[len-4000+i]*(1-k);}
  const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopEnd=(len-4000)/ac.sampleRate;
  this.lp=ac.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=220;this.ng=ac.createGain();this.ng.gain.value=.12;this.sw=ac.createGain();this.sw.gain.value=.6;
  this.lfo=ac.createOscillator();this.lfo.frequency.value=.09;this.lg=ac.createGain();this.lg.gain.value=.4;this.lfo.connect(this.lg);this.lg.connect(this.sw.gain);this.lfo.start();
  s.connect(this.lp);this.lp.connect(this.sw);this.sw.connect(this.ng);this.ng.connect(this.master);s.start();
  this.pad=ac.createGain();this.pad.gain.value=.5;const pl=ac.createBiquadFilter();pl.type='lowpass';pl.frequency.value=700;this.pad.connect(pl);pl.connect(this.master);
  [110,164.81,220,277.18].forEach((f,i)=>{const o=ac.createOscillator();o.type='sine';o.frequency.value=f;o.detune.value=i%2?5:-4;const g=ac.createGain();g.gain.value=.028/(1+i*.35);const l=ac.createOscillator();l.frequency.value=.05+i*.027;const lg=ac.createGain();lg.gain.value=g.gain.value*.6;l.connect(lg);lg.connect(g.gain);l.start();o.connect(g);g.connect(this.pad);o.start();});},
 set(on){soundOn=on;if(on){this.init();if(!this.ac){soundOn=false;}else{this.ac.resume&&this.ac.resume().catch(()=>{});this.master.gain.setTargetAtTime(.55,this.ac.currentTime,.6);this.follow();}}else if(this.ac)this.master.gain.setTargetAtTime(0,this.ac.currentTime,.25);
  $('#snd').setAttribute('aria-pressed',soundOn);$('#sndTxt').textContent=soundOn?t().snd_on:t().snd_off;},
 level(id,p){const v=id==='casa'?clamp((p-.45)/.45)**1.5:(this.BASE[id]??.5);if(Math.abs(v-this.open)>.004){this.open=v;this.follow();}},
 follow(){if(!this.ac||!soundOn||!cur)return;const tt=this.ac.currentTime,k=this.KIND[D[cur].k]||this.KIND.mar,o=this.open;
  this.lfo.frequency.setTargetAtTime(k.rate,tt,.5);this.lg.gain.setTargetAtTime(k.depth,tt,.5);this.lp.frequency.setTargetAtTime(k.lp+o*o*(k.top-k.lp),tt,.35);this.ng.gain.setTargetAtTime(.1+.34*o,tt,.5);this.pad.gain.setTargetAtTime(k.pad-.5*o,tt,.8);},
 chime(f){if(!this.ac||!soundOn)return;const tt=this.ac.currentTime;[f,f*1.5].forEach((fr,i)=>{const o=this.ac.createOscillator(),g=this.ac.createGain();o.type='sine';o.frequency.value=fr;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(i?.03:.07,tt+.03+i*.12);g.gain.exponentialRampToValueAtTime(.0001,tt+2.4);o.connect(g);g.connect(this.master);o.start(tt);o.stop(tt+2.5);});}};
$('#snd').onclick=()=>sound.set(!soundOn);

/* ================= Entrada na casa ================= */
function intro(){
  const tl=gsap.timeline();
  $$('#near .draw').forEach(p=>{const l=p.getTotalLength?p.getTotalLength():1000;gsap.set(p,{strokeDasharray:l,strokeDashoffset:l});});
  tl.to('#near .draw',{strokeDashoffset:0,duration:reduced?.01:2.2,ease:'power2.inOut',stagger:.12},0)
    .from('#curL,#curR',{autoAlpha:0,duration:1.2},.2)
    .from('#tCasa h2 .wi',{yPercent:110,stagger:.05,duration:1.1,ease:'power4.out'},.3)
    .from('#tCasa p,#hint',{autoAlpha:0,y:20,duration:1,stagger:.15},.9);
}

/* ================= Início ================= */
function start(){
  const h0=location.hash.slice(1);cur=D[h0]?h0:defaultDest();
  bg.init();room.init();room.visible=true;
  if(!reduced){lenis=new Lenis({duration:1.15,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(x=>lenis.raf(x*1000));gsap.ticker.lagSmoothing(0);lenis.stop();}
  renderDOM();ctx=gsap.context(build);bindDynamic();setInk('casa','dg');
  ScrollTrigger.addEventListener('refresh',railUpdate);addEventListener('scroll',railUpdate,{passive:true});
  // abertura: o monograma se desenha
  const tx=t(),p=$('#preMono path'),L=p.getTotalLength();$('#preMsg').textContent=tx.pre;
  gsap.set(p,{strokeDasharray:L,strokeDashoffset:L});
  const list=bgList(cur);bg.list=list;
  const ready=Promise.race([bg.show(list[0],true),new Promise(r=>setTimeout(r,4500))]);
  const tl=gsap.timeline();
  tl.to(p,{strokeDashoffset:0,duration:reduced?.01:2,ease:'power2.inOut'}).to('#preBar',{width:'70%',duration:1.6,ease:'power1.out'},0);
  Promise.all([ready,tl.then()]).then(()=>{
    bg.setList(list);
    gsap.timeline().to('#preBar',{width:'100%',duration:.4}).to(p,{fill:'#43542c',duration:.6},0)
     .add(()=>{$('#preMsg').textContent=(returning?tx.pre_back:tx.pre_ok)(tr(D[cur].n));})
     .to('.prog',{autoAlpha:0,duration:.4}).to('#preEnter',{autoAlpha:1,y:0,duration:.6});
  });
  const enter=on=>{sound.set(on);gsap.timeline({onComplete:()=>{$('#pre').style.display='none';}})
    .to('#pre .mono',{scale:.6,autoAlpha:0,duration:.6,ease:'power2.in'})
    .to('#pre',{yPercent:-100,duration:1.1,ease:'power4.inOut'},'-=.2')
    .add(()=>{document.body.classList.remove('loading');if(lenis)lenis.start();intro();},'-=.6');};
  $('#inSnd').onclick=()=>enter(true);$('#inMute').onclick=()=>enter(false);
  addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(()=>ScrollTrigger.refresh(),250);});
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);else addEventListener('load',start);
})();
