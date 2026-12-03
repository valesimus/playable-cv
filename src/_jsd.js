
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
