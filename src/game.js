(function(){
'use strict';
var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}

/* ---------- reveal ---------- */
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.06});
  $$('.rv').forEach(function(x){var r=x.getBoundingClientRect();if(r.top>innerHeight)io.observe(x);else x.classList.add('in')});
  setTimeout(function(){$$('.rv').forEach(function(x){x.classList.add('in')})},4000);
}else{document.documentElement.classList.add('noanim')}

/* ---------- XP / HUD ---------- */
var TITLES=['Visitor','Recruiter','Hiring Manager','Tech Lead','CTO','Legend'];
var xp=0,played={},found={},muted=false;
function setXP(n){
  xp=Math.min(n,150);var lvl=Math.min(5,Math.floor(xp/30));
  $('#xpbar').style.width=Math.min(100,xp/150*100)+'%';
  $('#lvname').textContent=TITLES[lvl]+' · LVL '+(lvl+1);
}
function addXP(n){setXP(xp+n)}
function badge(txt){
  var d=el('div','badge',txt);document.body.appendChild(d);setTimeout(function(){d.remove()},3000);
}
function egg(key,txt){
  if(found[key])return;found[key]=1;addXP(15);
  var n=Object.keys(found).length;$('#eggs').textContent=n;badge('🥚 '+txt+' ('+n+'/6)');confetti();
}
function confetti(){
  if(reduce)return;var em=['💶','🚕','🐸','🎰','⭐','🦝','🪙'];
  for(var i=0;i<34;i++){(function(i){setTimeout(function(){
    var e=el('div','egg fall',em[i%em.length]);e.style.left=rnd(0,100)+'vw';e.style.top='-40px';e.style.animationDuration=rnd(1.6,3.2)+'s';
    document.body.appendChild(e);setTimeout(function(){e.remove()},3600)},i*45)})(i)}
}
function done(name,score){
  if(!played[name]){played[name]=1;addXP(20)}
  if(Object.keys(played).length>=4){var s=$('#secret');if(s&&s.hidden){s.hidden=false;badge('🎁 Secret unlocked');confetti()}}
}

/* ---------- audio: music themes and sfx (synth only) ---------- */
var AC=null,timer=null,cur=null,step=0,nextT=0;
var N=function(m){return 440*Math.pow(2,(m-69)/12)};
var THEMES={
 taxi:{bpm:122,root:57,wave:'sawtooth',lead:[0,null,3,null,7,null,3,5,0,null,3,null,10,null,7,null],bass:[0,0,null,0,-5,-5,null,-5],name:'Night ride'},
 montego:{bpm:108,root:60,wave:'triangle',lead:[0,4,7,12,7,4,0,4,2,5,9,14,9,5,2,5],bass:[0,null,7,null,5,null,7,null],name:'Coast road'},
 slots:{bpm:132,root:64,wave:'square',lead:[0,3,7,10,12,10,7,3,0,3,7,10,15,12,10,7],bass:[0,null,0,null,-4,null,-2,null],name:'Vault jingle'},
 jobs:{bpm:96,root:62,wave:'sine',lead:[0,null,7,null,5,null,4,null,2,null,4,null,0,null,null,null],bass:[0,null,null,null,-3,null,null,null],name:'Swipe lofi'},
 rent:{bpm:100,root:59,wave:'triangle',lead:[0,null,4,7,null,4,0,null,2,null,5,9,null,5,2,null],bass:[0,null,7,null,0,null,7,null],name:'Beach bossa'}
};
function ctx(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.resume)AC.resume()}catch(e){AC=null}return AC}
function tone(f,t,d,type,v){
  var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);
}
function sfx(kind){
  if(muted||!ctx())return;var t=AC.currentTime;
  var S={good:[[660,.08],[880,.1]],bad:[[160,.18]],spin:[[300,.05]],win:[[523,.1],[659,.1],[784,.1],[1047,.2]],tick:[[420,.04]]}[kind]||[];
  S.forEach(function(n,i){tone(n[0],t+i*.09,n[1],kind==='bad'?'sawtooth':'square',.08)});
}
function sched(){
  if(!cur||muted)return;var th=THEMES[cur],sd=60/th.bpm/2;
  while(nextT<AC.currentTime+.2){
    var l=th.lead[step%th.lead.length],b=th.bass[step%th.bass.length];
    if(l!==null)tone(N(th.root+12+l),nextT,sd*1.6,th.wave,.05);
    if(b!==null)tone(N(th.root-12+b),nextT,sd*1.8,'triangle',.09);
    if(step%4===0)tone(90,nextT,.08,'sine',.12);
    step++;nextT+=sd;
  }
}
function stopMusic(){
  cur=null;clearInterval(timer);timer=null;
  $$('.play').forEach(function(b){b.setAttribute('aria-pressed','false');$('.t',b).textContent='♪ Play theme'});
}
$$('.play').forEach(function(b){b.addEventListener('click',function(){
  var id=b.getAttribute('data-theme');if(cur===id){stopMusic();return}
  if(!ctx())return;stopMusic();cur=id;step=0;nextT=AC.currentTime+.05;timer=setInterval(sched,50);
  b.setAttribute('aria-pressed','true');$('.t',b).textContent='■ '+THEMES[id].name;
})});
$('#mute').addEventListener('click',function(){
  muted=!muted;this.setAttribute('aria-pressed',muted);this.textContent=muted?'🔇 Sound off':'🔊 Sound on';
});

/* ---------- eggs ---------- */
var K=[38,38,40,40,37,39,37,39,66,65],ki=0,typed='';
document.addEventListener('keydown',function(e){
  ki=(e.keyCode===K[ki])?ki+1:(e.keyCode===K[0]?1:0);
  if(ki===K.length){ki=0;egg('konami','Konami code')}
  if(e.key&&e.key.length===1&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){typed=(typed+e.key.toLowerCase()).slice(-4);
    if(typed==='taxi'){typed='';var c=el('div','drive','🚕');document.body.appendChild(c);setTimeout(function(){c.remove()},3200);egg('taxi','Taxi!')}}
});
var tc=0;$('#tag').addEventListener('click',function(){tc++;if(tc===5){tc=0;document.body.classList.toggle('hack');egg('hack','Hack mode')}});
$('#h1').addEventListener('dblclick',function(){egg('dbl','Headline double-click')});
$('#coin').addEventListener('click',function(){var c=this;c.textContent='🪙';c.style.opacity='1';egg('coin','Coin found');setTimeout(function(){c.textContent='●';c.style.opacity='.4'},1500)});
var rc=0;
$$('.stk').forEach(function(s){s.addEventListener('click',function(){
  var old=$('.say',s);if(old)old.remove();
  var b=el('div','say',s.getAttribute('data-say'));s.appendChild(b);setTimeout(function(){b.remove()},1600);
  sfx('tick');
  if(s.getAttribute('data-egg')==='raccoon'){rc++;if(rc===3)egg('raccoon','Raccoon poked')}
})});
/* tilt on cards */
if(!reduce&&matchMedia('(hover:hover)').matches){
  $$('.lvl').forEach(function(c){
    c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(1200px) rotateY('+(x*2.2)+'deg) rotateX('+(-y*2.2)+'deg)'});
    c.addEventListener('mouseleave',function(){c.style.transform=''});
  });
  var last=0;document.addEventListener('mousemove',function(e){
    var n=Date.now();if(n-last<80)return;last=n;
    var t=el('div','egg','✦');t.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;font-size:18px;color:#ffd60a;transition:all .6s;opacity:1';
    document.body.appendChild(t);requestAnimationFrame(function(){t.style.opacity='0';t.style.transform='translateY(14px) scale(.3) rotate(90deg)'});
    setTimeout(function(){t.remove()},650);
  });
}
console.log('%cHi recruiter. 6 easter eggs are hidden here. This one does not count.','font:700 14px sans-serif;color:#1d35e8');

/* ---------- game host ---------- */
var G={};
$$('.cart').forEach(function(cart){
  cart.addEventListener('click',function(){
    var stage=cart.parentNode.querySelector('.stage'),name=cart.getAttribute('data-game');
    ctx();cart.hidden=true;stage.hidden=false;stage.innerHTML='';
    var bar=el('div','bar');var x=el('button','x','✕ close');x.type='button';bar.appendChild(x);stage.appendChild(bar);
    var h=G[name](stage,bar);
    x.addEventListener('click',function(){if(h&&h.stop)h.stop();stage.hidden=true;stage.innerHTML='';cart.hidden=false});
  });
});

/* ---- canvas helper ---- */
function mkCanvas(stage){var c=el('canvas');c.width=640;c.height=400;stage.appendChild(c);return c}
function loopGame(c,upd,drw,onEnd,dur){
  var st={run:true,t:dur,last:performance.now()};
  function f(ts){
    if(!st.run)return;var dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;st.t-=dt;
    upd(dt,st);drw(st);
    if(st.t<=0){st.run=false;onEnd();return}
    requestAnimationFrame(f);
  }
  requestAnimationFrame(f);return st;
}
function over(cx,msg){cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(0,170,640,70);cx.fillStyle='#fff';cx.font='800 26px sans-serif';cx.textAlign='center';cx.fillText(msg,320,214)}

/* ---- G1 Lead Rush (transfer bot) ---- */
G.rush=function(stage,bar){
  var sc=el('span','',''),tm=el('span','','');bar.insertBefore(sc,bar.firstChild);bar.insertBefore(tm,sc.nextSibling);
  var c=mkCanvas(stage),cx=c.getContext('2d');stage.appendChild(el('div','note','Move the taxi with mouse, finger or arrows. 💶 request +1, 🚫 driver ad −2. 30 s.'));
  var s={x:320,items:[],score:0,spawn:0},run;
  function mv(e){var r=c.getBoundingClientRect();s.x=Math.max(26,Math.min(614,(e.clientX-r.left)/r.width*640))}
  c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',mv);
  function key(e){if(e.key==='ArrowLeft'){s.x=Math.max(26,s.x-34);e.preventDefault()}if(e.key==='ArrowRight'){s.x=Math.min(614,s.x+34);e.preventDefault()}}
  document.addEventListener('keydown',key);
  function draw(st){
    cx.clearRect(0,0,640,400);var g=cx.createLinearGradient(0,0,0,400);g.addColorStop(0,'#0b1030');g.addColorStop(1,'#1d35e8');cx.fillStyle=g;cx.fillRect(0,0,640,400);
    cx.fillStyle='#ffd60a';for(var i=0;i<640;i+=44)cx.fillRect(i,372,22,5);
    cx.textAlign='center';cx.font='36px sans-serif';s.items.forEach(function(it){cx.fillText(it.good?'💶':'🚫',it.x,it.y)});
    cx.font='48px sans-serif';cx.fillText('🚕',s.x,366);
    sc.innerHTML='Score <b>'+s.score+'</b>';tm.innerHTML='Time <b>'+Math.max(0,Math.ceil(st.t))+'</b>';
  }
  run=loopGame(c,function(dt,st){
    s.spawn-=dt;if(s.spawn<=0){s.items.push({x:rnd(30,610),y:-20,v:rnd(130,240)+(30-st.t)*5,good:Math.random()>.33});s.spawn=Math.max(.22,.5-(30-st.t)*.009)}
    s.items.forEach(function(it){it.y+=it.v*dt});
    s.items=s.items.filter(function(it){if(it.y>320&&it.y<380&&Math.abs(it.x-s.x)<36){s.score=Math.max(0,s.score+(it.good?1:-2));sfx(it.good?'good':'bad');return false}return it.y<420});
  },draw,function(){draw({t:0});over(cx,'Time! Score '+s.score);if(s.score>=10)sfx('win');done('rush');if(s.score>=15)egg('rush','Lead Rush 15+')},30);
  return {stop:function(){run.run=false;document.removeEventListener('keydown',key)}};
};

/* ---- G2 Coast Run (MonteGO) ---- */
G.coast=function(stage,bar){
  var sc=el('span','',''),tm=el('span','','');bar.insertBefore(sc,bar.firstChild);bar.insertBefore(tm,sc.nextSibling);
  var c=mkCanvas(stage),cx=c.getContext('2d');stage.appendChild(el('div','note','Tap left or right half (or use arrows) to change lane. 🧍 rider +1, 🐐 goat or 🚧 −2. 25 s.'));
  var lane=1,s={items:[],score:0,spawn:0,off:0,shake:0},LX=[160,320,480];
  function tapx(e){var r=c.getBoundingClientRect();var x=(e.clientX-r.left)/r.width;lane=Math.max(0,Math.min(2,lane+(x<.5?-1:1)));sfx('tick')}
  c.addEventListener('pointerdown',tapx);
  function key(e){if(e.key==='ArrowLeft'){lane=Math.max(0,lane-1);e.preventDefault()}if(e.key==='ArrowRight'){lane=Math.min(2,lane+1);e.preventDefault()}}
  document.addEventListener('keydown',key);
  function draw(st){
    cx.save();if(s.shake>0)cx.translate(rnd(-5,5),rnd(-5,5));
    cx.fillStyle='#0a6c8f';cx.fillRect(0,0,640,400);cx.fillStyle='#16d6c0';cx.fillRect(0,0,70,400);cx.fillRect(570,0,70,400);
    cx.fillStyle='#2b2f55';cx.fillRect(70,0,500,400);cx.fillStyle='#fff';
    for(var y=-60+s.off%60;y<400;y+=60){cx.fillRect(240-3,y,6,30);cx.fillRect(400-3,y,6,30)}
    cx.textAlign='center';cx.font='38px sans-serif';s.items.forEach(function(it){cx.fillText(it.e,LX[it.l],it.y)});
    cx.font='52px sans-serif';cx.fillText('🚕',LX[lane],372);cx.restore();
    sc.innerHTML='Rides <b>'+s.score+'</b>';tm.innerHTML='Time <b>'+Math.max(0,Math.ceil(st.t))+'</b>';
  }
  var run=loopGame(c,function(dt,st){
    var sp=170+(25-st.t)*9;s.off+=sp*dt;s.shake=Math.max(0,s.shake-dt);s.spawn-=dt;
    if(s.spawn<=0){var good=Math.random()>.4;s.items.push({l:Math.floor(rnd(0,3)),y:-30,e:good?'🧍':pick(['🐐','🚧']),good:good});s.spawn=Math.max(.35,.8-(25-st.t)*.015)}
    s.items.forEach(function(it){it.y+=sp*dt});
    s.items=s.items.filter(function(it){if(it.l===lane&&it.y>315&&it.y<385){s.score=Math.max(0,s.score+(it.good?1:-2));if(!it.good)s.shake=.25;sfx(it.good?'good':'bad');return false}return it.y<430});
  },draw,function(){draw({t:0});over(cx,'Shift over! '+s.score+' rides');if(s.score>=10)sfx('win');done('coast');if(s.score>=12)egg('coast','Coast Run 12+')},25);
  return {stop:function(){run.run=false;document.removeEventListener('keydown',key)}};
};

/* ---- G3 Slot demos ---- */
var VAULT={name:'Vault Break demo',cols:5,rows:3,mode:'lines',sy:[['🪙',30,1],['🔑',24,1.5],['💎',16,3],['🦝',8,6],['🧨',7,0],['💵',15,2]]};
var FROG={name:'Frog Forecast demo',cols:5,rows:5,mode:'cluster',sy:[['🪷',30,1],['💧',26,1.2],['🍄',18,2],['🥾',14,3],['🐸',8,6],['⚡',4,0]]};
function wpick(sy){var t=0;sy.forEach(function(s){t+=s[1]});var r=Math.random()*t;for(var i=0;i<sy.length;i++){r-=sy[i][1];if(r<=0)return sy[i]}return sy[0]}
G.slots=function(stage,bar){
  var cfg=VAULT,bal=1000,bet=10,free=0,busy=false,grid=[],alive=true;
  var tabs=el('div','tabs','<button type="button" aria-selected="true">Vault Break</button><button type="button" aria-selected="false">Frog Forecast</button>');
  var box=el('div'),info=el('div','slotbar'),msg=el('div','msg','Press SPIN'),note=el('div','note','Demo with play money and its own simplified rules, not the live games or their maths.');
  stage.appendChild(tabs);stage.appendChild(box);stage.appendChild(info);stage.appendChild(msg);stage.appendChild(note);
  var reels,cells,balEl=el('span','',''),spin=el('button','','SPIN'),betB=el('button','','Bet 10'),fsEl=el('span','','');
  spin.type='button';betB.type='button';info.appendChild(balEl);info.appendChild(betB);info.appendChild(spin);info.appendChild(fsEl);
  function upd(){balEl.innerHTML='Balance <b style="color:#ffd60a">'+Math.round(bal)+'</b>';fsEl.textContent=free?('Free spins: '+free):'';spin.textContent=bal<bet&&!free?'Reload 1000':'SPIN'}
  function build(){
    box.innerHTML='';reels=el('div','reels');reels.style.gridTemplateColumns='repeat('+cfg.cols+',minmax(0,'+(cfg.cols>5?52:64)+'px))';
    cells=[];grid=[];for(var r=0;r<cfg.rows;r++){grid.push([]);for(var c=0;c<cfg.cols;c++){var d=el('div','',wpick(cfg.sy)[0]);reels.appendChild(d);cells.push(d);grid[r].push(d.textContent)}}
    box.appendChild(reels);upd();
  }
  function setCell(r,c,v){cells[r*cfg.cols+c].textContent=v;grid[r][c]=v}
  function evalGrid(){
    var win=0,hit=[],isFrog=cfg.mode==='cluster';
    var pay={};cfg.sy.forEach(function(s){pay[s[0]]=s[2]});
    if(!isFrog){
      for(var r=0;r<cfg.rows;r++){var s0=grid[r][0];if(s0==='🧨')continue;var n=1;while(n<cfg.cols&&(grid[r][n]===s0||grid[r][n]==='🦝'))n++;
        if(n>=3){win+=bet*pay[s0]*(n-2);for(var k=0;k<n;k++)hit.push(r*cfg.cols+k)}}
      var sc=0;grid.forEach(function(row){row.forEach(function(v){if(v==='🧨')sc++})});
      if(sc>=3){free+=5;msg.textContent='🧨 Bonus! +5 free spins'}
    }else{
      var seen={};
      for(var r2=0;r2<cfg.rows;r2++)for(var c2=0;c2<cfg.cols;c2++){
        var key=r2*cfg.cols+c2,v=grid[r2][c2];if(seen[key]||v==='⚡')continue;
        var st=[[r2,c2]],cl=[];seen[key]=1;
        while(st.length){var p=st.pop();cl.push(p);[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var rr=p[0]+d[0],cc=p[1]+d[1];if(rr<0||cc<0||rr>=cfg.rows||cc>=cfg.cols)return;var kk=rr*cfg.cols+cc;if(!seen[kk]&&grid[rr][cc]===v){seen[kk]=1;st.push([rr,cc])}})}
        if(cl.length>=5){win+=bet*pay[v]*(cl.length-4)*.6;cl.forEach(function(p){hit.push(p[0]*cfg.cols+p[1])})}
      }
      var zap=0;grid.forEach(function(row){row.forEach(function(v){if(v==='⚡')zap++})});
      if(win>0&&zap){win*=1+zap;msg.textContent='⚡ ZAP x'+(1+zap)}
    }
    if(free&&win)win*=2;
    return {win:Math.round(win),hit:hit};
  }
  function doSpin(){
    if(busy)return;
    if(bal<bet&&!free){bal=1000;upd();msg.textContent='Play money reloaded';return}
    busy=true;if(free)free--;else bal-=bet;upd();msg.textContent='';cells.forEach(function(d){d.classList.remove('win')});sfx('spin');
    var cols=cfg.cols,rows=cfg.rows,t0=performance.now(),stopAt=[];for(var c=0;c<cols;c++)stopAt.push(450+c*170);
    var fin=[];for(var r=0;r<rows;r++){fin.push([]);for(var c3=0;c3<cols;c3++)fin[r].push(wpick(cfg.sy)[0])}
    var stopped=0;
    var iv=setInterval(function(){
      if(!alive){clearInterval(iv);return}
      var t=performance.now()-t0;
      for(var c=0;c<cols;c++){
        if(t<stopAt[c]){for(var r=0;r<rows;r++){setCell(r,c,wpick(cfg.sy)[0]);cells[r*cols+c].classList.add('spin')}}
        else if(stopAt[c]>=0){for(var r4=0;r4<rows;r4++){setCell(r4,c,fin[r4][c]);cells[r4*cols+c].classList.remove('spin')}stopAt[c]=-1;stopped++;sfx('tick')}
      }
      if(stopped>=cols){
        clearInterval(iv);var res=evalGrid();
        res.hit.forEach(function(i){cells[i].classList.add('win')});
        if(res.win>0){bal+=res.win;msg.textContent=(msg.textContent?msg.textContent+' · ':'')+'WIN '+res.win;sfx('win');addXP(1);if(res.win>=bet*10)egg('bigwin','Big win in the demo')}
        else if(!msg.textContent)msg.textContent='No win';
        busy=false;upd();done('slots');
      }
    },60);
  }
  spin.addEventListener('click',doSpin);
  betB.addEventListener('click',function(){bet=bet===10?20:bet===20?50:10;betB.textContent='Bet '+bet});
  var tb=$$('button',tabs);
  tb.forEach(function(b,i){b.addEventListener('click',function(){if(busy)return;tb.forEach(function(x){x.setAttribute('aria-selected','false')});b.setAttribute('aria-selected','true');cfg=i?FROG:VAULT;free=0;msg.textContent='Press SPIN';build()})});
  build();
  return {stop:function(){alive=false}};
};

/* ---- G4 Scam or job? (Job Swipe) ---- */
var JOBS=[
 ['AI automation assistant','$900/mo · remote',1],['Virtual assistant, US startup','$600/mo · part time',1],['Junior Python scripting','$1,200/mo · remote',1],['Prompt tester for an LLM team','$15/h · flexible',1],['Customer support, async','$700/mo · remote',1],['Data cleanup specialist','$800/mo · contract',1],
 ['Pay $50 to unlock your job','Earn $5,000 per week',0],['Send a passport scan before the interview','Quick start!',0],['Reship packages from your home','Easy money',0],['Buy gift cards for the boss','Refund guaranteed',0],['No skills, $800 a day','Click ads all day',0],['Deposit crypto to activate account','Guaranteed returns',0]
];
G.swipe=function(stage,bar){
  var sc=el('span','',''),nx=el('span','','');bar.insertBefore(sc,bar.firstChild);bar.insertBefore(nx,sc.nextSibling);
  var deck=el('div','deck'),btns=el('div','jbtns','<button class="no" type="button">✕ Scam</button><button class="yes" type="button">✓ Apply</button>');
  stage.appendChild(deck);stage.appendChild(btns);stage.appendChild(el('div','note','Drag the card right to apply, left to skip, or use the buttons or arrow keys. 10 cards.'));
  var q=JOBS.slice().sort(function(){return Math.random()-.5}).slice(0,10),i=0,score=0,card=null,alive=true;
  function show(){
    deck.innerHTML='';if(i>=q.length){deck.innerHTML='<div class="jc"><b>Done! '+score+'/10</b><span>'+(score>=9?'Scam radar: elite':score>=7?'Solid instincts':'Read the fine print')+'</span></div>';nx.textContent='';done('swipe');if(score>=9)egg('swipe','Scam radar elite');return}
    var j=q[i];card=el('div','jc','<div class="big">'+(j[2]?'💼':'📛')+'</div><b>'+j[0]+'</b><span>'+j[1]+'</span>');deck.appendChild(card);
    sc.innerHTML='Score <b>'+score+'</b>';nx.innerHTML='Card <b>'+(i+1)+'/10</b>';
    var sx=0,drag=false;
    card.addEventListener('pointerdown',function(e){drag=true;sx=e.clientX;card.setPointerCapture(e.pointerId)});
    card.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-sx;card.style.transform='translateX('+dx+'px) rotate('+dx/18+'deg)'});
    card.addEventListener('pointerup',function(e){if(!drag)return;drag=false;var dx=e.clientX-sx;if(Math.abs(dx)>70)decide(dx>0);else card.style.transform=''});
  }
  function decide(apply){
    if(i>=q.length||!alive)return;var ok=(apply===!!q[i][2]);if(ok){score++;sfx('good')}else sfx('bad');
    card.style.transition='transform .25s,opacity .25s';card.style.transform='translateX('+(apply?400:-400)+'px) rotate('+(apply?25:-25)+'deg)';card.style.opacity='0';
    i++;setTimeout(show,220);
  }
  function key(e){if(e.key==='ArrowLeft'){decide(false);e.preventDefault()}if(e.key==='ArrowRight'){decide(true);e.preventDefault()}}
  document.addEventListener('keydown',key);
  $('.no',btns).addEventListener('click',function(){decide(false)});$('.yes',btns).addEventListener('click',function(){decide(true)});
  show();
  return {stop:function(){alive=false;document.removeEventListener('keydown',key)}};
};

/* ---- G5 Price parser (rental bot) ---- */
var PRICES=[['4,5 triệu',4.5],['5tr2',5.2],['6.5 tr',6.5],['850k',.85],['1.2 tỷ',1200],['3 triệu 500',3.5],['7tr',7],['12 triệu',12],['5.9tr/th',5.9],['6 000 000đ',6],['10tr',10],['2tr8',2.8],['5tr5',5.5],['6tr5',6.5],['2 tỷ 3',2300],['4tr',4]];
G.price=function(stage,bar){
  var sc=el('span','',''),nx=el('span','','');bar.insertBefore(sc,bar.firstChild);bar.insertBefore(nx,sc.nextSibling);
  var box=el('div','pr'),tmr=el('div','timer','<i></i>'),yn=el('div','yn','<button class="yes" type="button">✅ Within 6M</button><button class="no" type="button">❌ Over 6M</button>');
  stage.appendChild(box);stage.appendChild(tmr);stage.appendChild(yn);stage.appendChild(el('div','note','Monthly rent budget is up to 6 triệu (6,000,000 ₫). 4 seconds per listing. 10 rounds. Same kind of strings the real parser reads.'));
  var q=PRICES.slice().sort(function(){return Math.random()-.5}).slice(0,10),i=0,score=0,to=null,alive=true,open=false;
  function next(){
    clearTimeout(to);if(i>=q.length){box.innerHTML='<div class="big">'+score+'/10</div><div>'+(score>=9?'Parser level: native':score>=7?'Good eye':'Practice tỷ and triệu')+'</div>';tmr.style.visibility='hidden';yn.style.visibility='hidden';nx.textContent='';open=false;done('price');if(score>=9)egg('price','Price parser master');return}
    box.innerHTML='<div class="meta">Listing '+(i+1)+'/10</div><div class="big">'+q[i][0]+'</div><div>per month</div>';sc.innerHTML='Score <b>'+score+'</b>';nx.innerHTML='Round <b>'+(i+1)+'/10</b>';
    var b=$('i',tmr);b.style.transition='none';b.style.width='100%';void b.offsetWidth;b.style.transition='width 4s linear';b.style.width='0%';open=true;
    to=setTimeout(function(){ans(null)},4000);
  }
  function ans(yes){
    if(!open||!alive)return;open=false;clearTimeout(to);var inb=q[i][1]<=6;var ok=yes!==null&&yes===inb;if(ok){score++;sfx('good')}else sfx('bad');
    box.style.background=ok?'#b6f5dd':'#ffc2d6';setTimeout(function(){box.style.background='';i++;next()},350);
  }
  $('.yes',yn).addEventListener('click',function(){ans(true)});$('.no',yn).addEventListener('click',function(){ans(false)});
  next();
  return {stop:function(){alive=false;clearTimeout(to)}};
};

/* ---------- walking guide ---------- */
(function(){
  var gd=$('#guide'),say=$('#gsay');if(!gd)return;
  var targets=$$('[data-guide]'),curT=null,side=0,wtimer=null,sayTimer=null;
  function place(t){
    var W=document.documentElement.clientWidth,gw=120;
    side=1-side;var right=side===1;
    gd.classList.toggle('right',right);gd.classList.toggle('flip',right);
    gd.style.left=(right?Math.max(4,W-gw-6):12)+'px';
    gd.classList.add('walk');$('.garm.front',gd).classList.remove('pt');say.classList.remove('on');
    clearTimeout(wtimer);clearTimeout(sayTimer);
    wtimer=setTimeout(function(){gd.classList.remove('walk');
      $('.garm.front',gd).classList.add('pt');gd.style.setProperty('--arm','-62deg');
      say.textContent=t.getAttribute('data-guide');say.classList.add('on');
      sayTimer=setTimeout(function(){say.classList.remove('on')},6500)},reduce?0:1650);
  }
  function check(){
    var mid=innerHeight/2,best=null,bd=1e9;
    targets.forEach(function(t){var r=t.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-40)return;var d=Math.abs((r.top+r.bottom)/2-mid);if(d<bd){bd=d;best=t}});
    if(best&&best!==curT){curT=best;place(best)}
  }
  var tick=false;addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;check()})}},{passive:true});
  addEventListener('resize',check);setTimeout(check,600);
})();

/* ---------- Job Swipe demo (basic, sample jobs) ---------- */
(function(){
  var root=$('#jsd');if(!root)return;var body=$('.jsd-body',root),jq=$('#jq');
  var jobs=[
   {s:80,r:'VA · ats',t:'Executive Assistant to the CEO',c:'Remote, APAC · sample',m:'Virtual assistant. Pay not listed. APAC fits. Needs calendar and email.',w:'role va +55; format assistant +15; location fit +10'},
   {s:74,r:'Vibe coding',t:'AI Automation Builder (part time)',c:'Remote, worldwide · sample',m:'Vibe coding role. About $900/mo. Build small automations with LLM APIs.',w:'role vibe +50; pay ≥ $200 +14; fresh today +10'},
   {s:66,r:'Logic work',t:'LLM Output Reviewer',c:'Remote · sample',m:'No experience needed. About $15/h. Check model answers against a rubric.',w:'role basic +45; flexible hours +11; english ok +10'},
   {s:58,r:'Unusual',t:'Prompt Tester for a Game Studio',c:'Remote, US hours · sample',m:'Unusual fit. $700/mo. Break the chatbot, report how.',w:'role cool +40; pay ≥ $200 +10; US market +8'},
   {s:47,r:'VA · ats',t:'Support Specialist (async)',c:'Remote, EMEA · sample',m:'Virtual assistant. $650/mo. Answer tickets in writing.',w:'role va +40; async +7'}
  ];
  var deck=jobs.slice(),queue=[],tab='feed',open=-1;
  function letter(j){return 'Hi team,\n\nI saw "'+j.t+'". I build small AI tools and bots with Claude Code and LLM APIs (Telegram bots, a job collector, a taxi app in both stores), and I test before I call something done.\n\nI can start with a short trial task. Portfolio: [link]\n\nBest,\nValentin'}
  function render(){
    jq.textContent=queue.length;
    $$('.jsd-bar nav button',root).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-t')===tab)});
    if(tab==='feed'){
      if(!deck.length){body.innerHTML='<div class="jcard"><h4>Feed is empty</h4><div class="sum">You went through all sample jobs. Check the queue, or reset.</div></div><div class="jact"><button class="l" id="jreset" type="button">Reset demo</button></div>';$('#jreset').onclick=function(){deck=jobs.slice();queue=[];render()};return}
      var j=deck[0];
      body.innerHTML='<div class="jcard"><div class="top"><div class="score">'+j.s+'</div><span class="role">'+j.r+'</span></div><h4>'+j.t+'</h4><div class="co">'+j.c+'</div><div class="sum">'+j.m+'</div><div class="why">'+j.w+'</div></div><div class="jact"><button class="s" type="button">✖ Skip</button><button class="l" type="button">⭐ Later</button><button class="q" type="button">✔ Take it!</button></div>';
      $('.s',body).onclick=function(){sfx('tick');deck.shift();render()};
      $('.l',body).onclick=function(){sfx('tick');deck.push(deck.shift());render()};
      $('.q',body).onclick=function(){sfx('good');queue.push(deck.shift());addXP(2);render()};
    }else{
      if(!queue.length){body.innerHTML='<div class="jcard"><h4>Queue is empty</h4><div class="sum">Press "Take it!" on a job in the feed.</div></div>';return}
      body.innerHTML=queue.map(function(j,i){return '<div class="jq-item"><span><b>'+j.t+'</b><br><small>score '+j.s+'</small></span><button type="button" data-i="'+i+'">Draft</button></div>'+(open===i?'<div class="jletter">'+letter(j)+'\n\n(Drafts are never sent automatically.)</div>':'')}).join('');
      $$('button[data-i]',body).forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-i');open=open===i?-1:i;render()}});
    }
  }
  $$('.jsd-bar nav button',root).forEach(function(b){b.addEventListener('click',function(){tab=b.getAttribute('data-t');open=-1;render()})});
  render();
})();


(function(){var b=$('#copymail');if(!b)return;b.addEventListener('click',function(){
  var t='valesimus@gmail.com';var ok=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy email'},1500)};
  try{navigator.clipboard.writeText(t).then(ok,function(){var r=document.createRange();r.selectNode($('.mailsel'));var s=getSelection();s.removeAllRanges();s.addRange(r)})}catch(e){}
})})();


$$('[data-real]').forEach(function(a){a.addEventListener('click',function(){done('slots');addXP(5)})});


/* ---------- MonteGO driver game: accept the order, then drive it ---------- */
G.coast=function(stage,bar){
  var OFFERS=[
   ['Podgorica Airport','Budva',62,40],['Tivat Airport','Kotor',12,22],['Budva','Cetinje',31,30],['Kotor','Podgorica Airport',90,55],['Bar','Ulcinj',31,25],['Podgorica center','Budva',65,42]
  ];
  var s={ride:0,total:0,alive:true,timer:null,raf:null},TOTAL=3;
  var tot=el('span','',''),rd=el('span','','');bar.insertBefore(tot,bar.firstChild);bar.insertBefore(rd,tot.nextSibling);
  var view=el('div');stage.appendChild(view);
  var note=el('div','note','Driver app flow: a request comes in, you accept it, pick up the rider and drive them there. Tap the left or right half of the road (or use arrows) to change lane. Goats and roadworks cut your fare, 💶 tips add to it.');stage.appendChild(note);
  function hud(){tot.innerHTML='Earned <b>€'+s.total.toFixed(2)+'</b>';rd.innerHTML='Ride <b>'+Math.min(s.ride+1,TOTAL)+'/'+TOTAL+'</b>'}
  function offer(){
    hud();if(s.ride>=TOTAL)return finish();
    var o=pick(OFFERS);
    view.innerHTML='<div class="mgo"><div class="mgo-h">New ride request</div><div class="mgo-r"><span>📍 '+o[0]+'</span><span>🏁 '+o[1]+'</span></div><div class="mgo-m"><b>€'+o[3]+'</b><small>'+o[2]+' km · cash</small></div><div class="timer"><i></i></div><div class="yn"><button class="no" type="button">Decline</button><button class="yes" type="button">Accept</button></div></div>';
    var b=$('.timer i',view);b.style.transition='none';b.style.width='100%';void b.offsetWidth;b.style.transition='width 6s linear';b.style.width='0%';
    clearTimeout(s.timer);s.timer=setTimeout(function(){if(s.alive)offer()},6000);
    $('.yes',view).onclick=function(){clearTimeout(s.timer);sfx('good');drive(o)};
    $('.no',view).onclick=function(){clearTimeout(s.timer);sfx('tick');offer()};
  }
  function drive(o){
    var c=el('canvas');c.width=640;c.height=400;view.innerHTML='';var lab=el('div','mgo-h','');view.appendChild(lab);view.appendChild(c);
    var cx=c.getContext('2d'),lane=1,LX=[160,320,480],items=[],spawn=0,off=0,shake=0,fare=o[3],leg=0,legT=9,boarding=0,msg='',alive=true,last=performance.now();
    function tap(e){var r=c.getBoundingClientRect();lane=Math.max(0,Math.min(2,lane+((e.clientX-r.left)/r.width<.5?-1:1)));sfx('tick')}
    c.addEventListener('pointerdown',tap);
    function key(e){if(e.key==='ArrowLeft'){lane=Math.max(0,lane-1);e.preventDefault()}if(e.key==='ArrowRight'){lane=Math.min(2,lane+1);e.preventDefault()}}
    document.addEventListener('keydown',key);
    s.stopDrive=function(){alive=false;document.removeEventListener('keydown',key)};
    function f(ts){
      if(!alive||!s.alive)return;var dt=Math.min(.05,(ts-last)/1000);last=ts;
      if(boarding>0){boarding-=dt;if(boarding<=0){leg=1;legT=9;msg=''}}
      else{legT-=dt;spawn-=dt;off+=200*dt;shake=Math.max(0,shake-dt);
        if(spawn<=0){var tip=Math.random()<.25;items.push({l:Math.floor(rnd(0,3)),y:-30,e:tip?'💶':pick(['🐐','🚧','🐐']),good:tip});spawn=rnd(.55,1)}
        items.forEach(function(it){it.y+=200*dt});
        items=items.filter(function(it){if(it.l===lane&&it.y>315&&it.y<385){if(it.good){fare+=.5;sfx('good')}else{fare=Math.max(5,fare-1);shake=.25;sfx('bad')}return false}return it.y<430});
        if(legT<=0){if(leg===0){boarding=1.1;msg='🧍 Rider on board';items=[];sfx('win')}else{alive=false;document.removeEventListener('keydown',key);return rideDone(o,fare)}}
      }
      cx.save();if(shake>0)cx.translate(rnd(-5,5),rnd(-5,5));
      cx.fillStyle='#0a6c8f';cx.fillRect(0,0,640,400);cx.fillStyle='#16d6c0';cx.fillRect(0,0,70,400);cx.fillRect(570,0,70,400);
      cx.fillStyle='#2b2f55';cx.fillRect(70,0,500,400);cx.fillStyle='#fff';
      for(var y=-60+off%60;y<400;y+=60){cx.fillRect(237,y,6,30);cx.fillRect(397,y,6,30)}
      cx.textAlign='center';cx.font='38px sans-serif';items.forEach(function(it){cx.fillText(it.e,LX[it.l],it.y)});
      cx.font='52px sans-serif';cx.fillText('🚕',LX[lane],372);cx.restore();
      cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(0,0,640,34);cx.fillStyle='#ffd60a';cx.fillRect(10,12,(boarding>0?(leg===0?1:0):(9-legT)/9)*620,10);
      cx.fillStyle='#fff';cx.font='800 14px sans-serif';cx.textAlign='left';cx.fillText((leg===0?'To pickup: ':'To drop-off: ')+(leg===0?o[0]:o[1])+'   Fare €'+fare.toFixed(2),12,28);
      if(msg){cx.textAlign='center';cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(0,170,640,60);cx.fillStyle='#fff';cx.font='800 24px sans-serif';cx.fillText(msg,320,208)}
      s.raf=requestAnimationFrame(f);
    }
    lab.textContent='Driving: '+o[0]+' → '+o[1];s.raf=requestAnimationFrame(f);
  }
  function rideDone(o,fare){
    s.total+=fare;s.ride++;hud();
    view.innerHTML='<div class="mgo"><div class="mgo-h">Ride complete</div><div class="mgo-m"><b>+€'+fare.toFixed(2)+'</b><small>'+o[0]+' → '+o[1]+'</small></div><div class="yn"><button class="yes" type="button">'+(s.ride>=TOTAL?'See results':'Next request')+'</button></div></div>';
    sfx('win');$('.yes',view).onclick=offer;
  }
  function finish(){
    view.innerHTML='<div class="mgo"><div class="mgo-h">Shift over</div><div class="mgo-m"><b>€'+s.total.toFixed(2)+'</b><small>'+TOTAL+' rides · '+(s.total>=110?'Top driver':s.total>=85?'Solid shift':'Mind the goats')+'</small></div><div class="yn"><button class="yes" type="button">Play again</button></div></div>';
    done('coast');if(s.total>=110)egg('coast','Top MonteGO driver');
    $('.yes',view).onclick=function(){s.ride=0;s.total=0;offer()};
  }
  offer();
  return {stop:function(){s.alive=false;clearTimeout(s.timer);cancelAnimationFrame(s.raf);s.stopDrive&&s.stopDrive()}};
};

$$('[data-demo]').forEach(function(a){a.addEventListener('click',function(){addXP(5)})});

/* background music: CC0 loop, starts only on click */
(function(){
  var b=$('#bgm');if(!b)return;var a=null;
  function off(){if(a)a.pause();b.setAttribute('aria-pressed','false');b.textContent='♪ Play music'}
  b.addEventListener('click',function(){
    if(!a){a=new Audio('%%music%%');a.loop=true;a.volume=.55}
    if(b.getAttribute('aria-pressed')==='true'){off();return}
    stopMusic();
    a.play().then(function(){b.setAttribute('aria-pressed','true');b.textContent='■ Stop music'},function(){b.textContent='♪ Sound blocked'});
  });
  $$('.play').forEach(function(p){p.addEventListener('click',function(){if(b.getAttribute('aria-pressed')==='true')off()})});
  $('#mute').addEventListener('click',function(){if(a)a.muted=muted});
})();


/* role switch (#ops / #cs) and health score */
(function(){
  function lens(v,push){
    if(['all','ops','cs'].indexOf(v)<0)v='all';
    document.body.setAttribute('data-lens',v);
    $$('.seg button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lens')===v?'true':'false')});
    if(push){try{history.replaceState(null,'',v==='all'?location.pathname+location.search:'#'+v)}catch(e){}}
  }
  $$('.seg button').forEach(function(b){b.addEventListener('click',function(){lens(b.getAttribute('data-lens'),true);sfx('tick')})});
  var h=(location.hash||'').slice(1);if(h==='ops'||h==='cs')lens(h,false);
  var P=$('#hp'),R=$('#hr'),O=$('#ho');if(!P)return;
  function score(){
    var s=Math.round(P.value*.4+R.value*.3+O.value*.3),b=$('#hband'),a=$('#hact');
    $('#hscore').textContent=s;
    if(s>=75){b.className='band g';b.textContent='Green';a.textContent='Ask for a reference or an expansion conversation. Keep the quarterly review.'}
    else if(s>=50){b.className='band y';b.textContent='Yellow';a.textContent='Book a call this week. Find which goal is stuck and agree one next step.'}
    else{b.className='band r';b.textContent='Red';a.textContent='Escalate to the founder today. Write a rescue plan with dates.'}
  }
  [P,R,O].forEach(function(e){e.addEventListener('input',score)});
  $$('.presets button').forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-p').split(',');P.value=v[0];R.value=v[1];O.value=v[2];score();sfx('tick')})});
  score();
})();

})();
