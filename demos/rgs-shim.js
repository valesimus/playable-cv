/* In-browser stand-in for the Stake RGS, for portfolio demos.
   Contract copied from the project's own mock-rgs.mjs. Rounds are REAL books from the game's math,
   drawn from the real lookup-table weights (sample of N draws per mode, see extract_books.py).
   Not a casino: play money only. */
(function(){
  var HOST='demo.rgs',MICRO=1000000,CUR='USD';
  var script=document.currentScript,base=script.src.replace(/[^/]*$/,'');
  var cfg=window.__DEMO_CFG||{};
  // add the query string the game expects
  try{
    var u=new URL(location.href);
    u.pathname=u.pathname.replace(/index\.html$/,'');
    if(!u.searchParams.get('rgs_url')){
      u.searchParams.set('rgs_url',HOST);u.searchParams.set('sessionID','demo');u.searchParams.set('lang','en');
      u.searchParams.set('device',innerWidth<820?'mobile':'desktop');
      history.replaceState(null,'',u.pathname+u.search+u.hash);
    }else{history.replaceState(null,'',u.pathname+u.search+u.hash)}
  }catch(e){}
  var data=null,loading=null;
  function load(){return loading||(loading=fetch(base+(cfg.books||'books.json')).then(function(r){return r.json()}).then(function(d){data=d;
    Object.keys(d.modes).forEach(function(k){d.modes[k].i=Math.floor(Math.random()*d.modes[k].draws.length)});return d}))}
  var sessions={};
  function S(id){return sessions[id]||(sessions[id]={balance:(cfg.balance||1000)*MICRO,round:null,seq:0})}
  var OK={statusCode:'SUCCESS',statusMessage:''};
  var bal=function(s){return {amount:s.balance,currency:CUR}};
  var levels=cfg.betLevels||[100000,200000,300000,400000,500000,1000000,2000000,3000000,5000000,10000000,20000000,50000000,100000000];
  var MIN=levels[0],MAX=levels[levels.length-1],STEP=10000,DEF=cfg.defaultLevel||1000000;
  var real=window.fetch.bind(window);
  function json(obj,code){return new Response(JSON.stringify(obj),{status:code||200,headers:{'Content-Type':'application/json'}})}
  function modeOf(name){var ms=data.modes;return ms[name]||ms[String(name).toLowerCase()]||ms.base}
  async function handle(path,body){
    await load();var s=S(body.sessionID||'demo');
    if(path==='/wallet/authenticate'){
      var gm=[],bm={};Object.keys(data.modes).forEach(function(k){var m=data.modes[k];gm.push({mode:k.toUpperCase(),costMultiplier:m.cost,maxBet:MAX});bm[k.toUpperCase()]={mode:k.toUpperCase(),costMultiplier:m.cost,feature:m.cost>1}});
      return {status:OK,balance:bal(s),round:s.round&&s.round.active?s.round:undefined,config:{minBet:MIN,maxBet:MAX,stepBet:STEP,defaultBetLevel:DEF,betLevels:levels,gameModes:gm,betModes:bm,
        jurisdiction:{socialCasino:false,disabledFullscreen:false,disabledTurbo:false,disabledSuperTurbo:false,disabledAutoplay:false,disabledSlamstop:false,disabledSpacebar:false,disabledBuyFeature:false,displayNetPosition:false,displayRTP:false,displaySessionTimer:false,minimumRoundDuration:0}}};
    }
    if(path==='/wallet/balance')return {status:OK,balance:bal(s)};
    if(path==='/wallet/play'){
      var mn=String(body.mode||'base').toLowerCase(),m=modeOf(mn),cost=Math.round(body.amount*m.cost);
      if(s.round&&s.round.active){if(s.round.payout>0)return {status:{statusCode:'ERR_VAL',statusMessage:'round already open'}};s.round.active=false}
      if(body.amount<MIN||body.amount>MAX||body.amount%STEP!==0)return {__http:400,error:'ERR_VAL',message:'invalid amount'};
      if(cost>s.balance){
        if(cfg.autoReload){s.balance=(cfg.balance||1000)*MICRO}else return {__http:400,error:'ERR_IPB',message:'insufficient balance'};
      }
      var id=m.draws[m.i%m.draws.length];m.i++;var book=m.books[String(id)];
      s.balance-=cost;var pm=book.p/100;
      s.round={roundID:++s.seq,amount:body.amount,payout:Math.round(body.amount*pm),payoutMultiplier:pm,active:true,mode:body.mode,event:'0',state:book.e};
      return {status:OK,balance:bal(s),round:s.round};
    }
    if(path==='/wallet/end-round'){if(!s.round||!s.round.active)return {status:OK,balance:bal(s)};s.balance+=s.round.payout;s.round.active=false;return {status:OK,balance:bal(s)}}
    if(path==='/bet/event'){if(s.round)s.round.event=String(body.event==null?'0':body.event);return {status:OK,event:String(body.event==null?'0':body.event)}}
    var rp=/^\/bet\/replay\/([^/]+)\/([^/]+)\/([^/]+)\/([^/]+)$/.exec(path);
    if(rp){var mm=modeOf(rp[3]);var b=mm.books[String(rp[4].replace(/n$/,''))];if(!b)return {__http:404};return {payoutMultiplier:b.p/100,costMultiplier:mm.cost,state:b.e}}
    return null;
  }
  window.fetch=function(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.indexOf(HOST)<0)return real(input,init);
    var path=url.split(HOST)[1].split('?')[0],body={};
    try{if(init&&init.body)body=JSON.parse(init.body)}catch(e){}
    return handle(path,body).then(function(r){
      if(!r)return json({error:'not mocked'},404);
      if(r.__http){var h=r.__http;delete r.__http;return h===404&&!r.error?new Response('',{status:404}):json(r,h)}
      return json(r);
    });
  };
})();
