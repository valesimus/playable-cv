import os
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)
h=rd('body.html')
if 'class="top"' not in h:
    # take the figure out and build the top row with the CV card next to it
    a=h.index(' <figure class="me">');b=h.index('</figure>',a)+len('</figure>\n')
    fig=h[a:b];h=h[:a]+h[b:]
    about='''<div class="top">
 '''+fig.strip()+'''
 <section class="about" aria-label="About me">
  <h2>Valentin A.</h2>
  <p class="role-line">AI product builder · vibe coder · aiming at AI platform engineer roles</p>
  <p>Based in Vietnam (UTC+7). I turn ideas into working products with Claude Code and LLM APIs: bots, apps and games. Russian and English (working level).</p>
  <div class="cols2">
   <div>
    <h3>Character</h3>
    <ul>
     <li>Hands-on and fast: a working version first, then iterate on feedback.</li>
     <li>I verify before I say "done": self-tests, simulations, real devices.</li>
     <li>Product eye for niches and markets: Montenegro, Vietnam, US remote.</li>
     <li>Likes bold design and small hidden details (try the easter eggs).</li>
    </ul>
   </div>
   <div>
    <h3>Experience</h3>
    <ul>
     <li><b>2026 to now · independent builder.</b></li>
     <li>MonteGO taxi app (iOS, Android, driver app, web): live.</li>
     <li>2 slot games on Stake Engine: accepted and published.</li>
     <li>Lead bot for transfer drivers; rentals bot with live site; Job Swipe.</li>
     <li>VibeBot (Telegram agent), X Copilot (Chrome extension).</li>
    </ul>
   </div>
  </div>
  <div class="chips"><span>Python</span><span>JavaScript</span><span>Svelte</span><span>PixiJS</span><span>Flutter</span><span>Supabase</span><span>Telegram API</span><span>LLM APIs</span><span>Docker</span></div>
  <p class="cta-line">Telegram <b>@vantinabasov</b> · <span class="mailsel">valessimus@gmail.com</span> <button type="button" class="copy" id="copymail">Copy email</button> <a class="tg" href="https://t.me/vantinabasov" target="_blank" rel="noopener">Open Telegram</a></p>
 </section>
</div>
'''
    h=h.replace('<span class="tag" id="tag">',about+' <span class="tag" id="tag">',1)
    # contact block
    h=h.replace('<p style="margin:0">Telegram: <code>@your_handle</code> · Email: <code>you@example.com</code> · GitHub: <code>github.com/your-name</code></p>',
      '<p style="margin:0">Telegram: <a href="https://t.me/vantinabasov" target="_blank" rel="noopener"><code>@vantinabasov</code></a> · Email: <code>valessimus@gmail.com</code></p>',1)
    # Runaway link in HUD
    h=h.replace('<button id="mute" type="button" aria-pressed="false">','<a class="runaway" href="https://www.youtube.com/results?search_query=Kanye+West+Runaway" target="_blank" rel="noopener" title="Opens the song in a new tab">♪ Runaway ↗</a>\n <button id="mute" type="button" aria-pressed="false">',1)
    wr('body.html',h)
c=rd('style.css')
if '.about{' not in c:
    c+='''
/* CV card next to the photo */
.top{display:grid;grid-template-columns:auto 1fr;gap:26px;align-items:start;position:relative;z-index:3}
@media (min-width:821px){.me{position:relative!important;right:auto!important;top:auto!important;width:260px!important;transform:rotate(-2deg)!important}.hero h1{max-width:100%}}
.about{background:#fff;color:var(--ink);border:4px solid var(--ink);border-radius:22px;padding:18px 20px;box-shadow:8px 8px 0 var(--blue),14px 14px 0 var(--sun);min-width:0}
.about h2{font-size:clamp(24px,3.4vw,38px);font-weight:800}
.about .role-line{font-weight:800;color:var(--blue);margin:4px 0 8px}
.about p{margin:0 0 10px;color:var(--mute)}
.about h3{font-size:14px;margin:4px 0 6px;text-transform:uppercase;letter-spacing:.06em}
.about ul{margin:0;padding-left:18px}
.about li{margin-bottom:3px;font-size:14px}
.cols2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:10px}
.cta-line{margin:10px 0 0!important;font-weight:700;color:var(--ink)!important;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.cta-line .mailsel{user-select:all;background:var(--chip);border:2px solid var(--ink);border-radius:8px;padding:1px 8px}
.copy,.tg{border:3px solid var(--ink);border-radius:10px;background:var(--sun);color:var(--ink);font-weight:800;font-size:13px;padding:3px 10px;cursor:pointer;text-decoration:none;box-shadow:3px 3px 0 var(--ink)}
.runaway{background:var(--pink);color:#fff;border:2px solid var(--ink);border-radius:10px;font-weight:800;font-size:13px;padding:3px 10px;text-decoration:none}
@media (max-width:820px){.top{grid-template-columns:1fr}.cols2{grid-template-columns:1fr}.me{justify-self:center}}
'''
    wr('style.css',c)
j=rd('game.js')
if 'copymail' not in j:
    add='''
(function(){var b=$('#copymail');if(!b)return;b.addEventListener('click',function(){
  var t='valessimus@gmail.com';var ok=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy email'},1500)};
  try{navigator.clipboard.writeText(t).then(ok,function(){var r=document.createRange();r.selectNode($('.mailsel'));var s=getSelection();s.removeAllRanges();s.addRange(r)})}catch(e){}
})})();
'''
    j=j.rstrip();assert j.endswith('})();')
    wr('game.js',j[:-5]+add+'\n})();\n')
print('ok')
