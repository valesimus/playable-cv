
/* ---------- walking guide ---------- */
(function(){
  var gd=$('#guide'),say=$('#gsay');if(!gd)return;
  var targets=$$('[data-guide]'),curT=null,side=0,wtimer=null,sayTimer=null;
  function place(t){
    var W=document.documentElement.clientWidth,gw=84*(W<=820?.72:1);
    side=1-side;var right=side===1;
    gd.classList.toggle('right',right);gd.classList.toggle('flip',right);
    gd.style.left=(right?Math.max(8,W-gw-16):12)+'px';
    gd.classList.add('walk');say.classList.remove('on');
    clearTimeout(wtimer);clearTimeout(sayTimer);
    wtimer=setTimeout(function(){gd.classList.remove('walk');
      gd.style.setProperty('--arm',(right?-145:-35)+'deg');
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
