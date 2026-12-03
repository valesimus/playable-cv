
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
