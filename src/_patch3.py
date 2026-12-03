import os,json,base64
from PIL import Image
P=os.path.dirname(os.path.abspath(__file__))
SP="C:/Users/pc/AppData/Local/Temp/claude/c0015b605fd0bf56/63d088ec-c6cf-4c36-8e80-95f7414764af/scratchpad/"
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)

# --- screenshots -> data URIs
shots={}
for k,f,w in [('js_feed','js_feed.png',380),('js_queue','js_queue.png',380),('rent_mid','rent_mid.png',900)]:
    im=Image.open(SP+f).convert('RGB');im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    im.save(SP+k+'.jpg',quality=74,optimize=True)
    shots[k]='data:image/jpeg;base64,'+base64.b64encode(open(SP+k+'.jpg','rb').read()).decode()
json.dump(shots,open(SP+'shots.json','w'))

b=rd('build.py')
if 'shots.json' not in b:
    b=b.replace("imgs.update(json.load(open(SP+'me.json')))","imgs.update(json.load(open(SP+'me.json')));imgs.update(json.load(open(SP+'shots.json')))")
    wr('build.py',b)

h=rd('body.html')
if 'id="jsd"' not in h:
    # Level 4: demo + real UI shots
    k=h.index('<!-- LEVEL 5 -->')
    seg=h[:k];rest=h[k:]
    end=seg.rindex('</article>')
    jsd='''  <div class="jsd-wrap">
   <div class="jsd" id="jsd" aria-label="Job Swipe basic demo">
    <div class="jsd-bar"><b>Job Swipe 🎈</b><nav><button type="button" data-t="feed" class="on">Feed</button><button type="button" data-t="queue">Queue <i id="jq">0</i></button></nav></div>
    <div class="jsd-body"></div>
    <div class="jsd-note">Basic demo with sample jobs. The real app collects ~770 per pass from 5 boards.</div>
   </div>
   <div class="gal ph jsd-shots">
    <figure><img alt="Job Swipe real UI: feed" src="%%js_feed%%"><figcaption>Real UI · feed</figcaption></figure>
    <figure><img alt="Job Swipe real UI: queue" src="%%js_queue%%"><figcaption>Real UI · queue</figcaption></figure>
   </div>
  </div>
 '''
    seg=seg[:end]+jsd+seg[end:]
    h=seg+rest
    # Level 5: live UI
    h=h.replace('<span class="status">Working, new UI in progress</span>','<span class="status">Working, new site live</span>',1)
    a=h.index('<!-- LEVEL 5 -->');e=h.index('</article>',a)
    gal='''  <div class="links" style="margin-top:14px"><a href="https://nhatrang-studio.netlify.app" target="_blank" rel="noopener">Open the live site</a></div>
  <div class="gal"><figure><img style="height:auto;width:min(900px,86vw)" alt="Rental site: listing cards and map" src="%%rent_mid%%"><figcaption>Real site · photo cards with price badges, filters, map</figcaption></figure></div>
 '''
    h=h[:e]+gal+h[e:]
    h=h.replace('Level 5: price parser, self-test 36 out of 36. New UI is in progress.','Level 5: price parser, self-test 36 out of 36. The new site is live, open it.')
    wr('body.html',h)

c=rd('style.css')
if '.jsd{' not in c:
    c+='''
/* job swipe demo */
.jsd-wrap{display:grid;grid-template-columns:minmax(0,420px) 1fr;gap:20px;margin-top:20px;align-items:start}
.jsd{background:#fff6d6;color:var(--ink);border:4px solid var(--ink);border-radius:22px;padding:14px;box-shadow:7px 7px 0 var(--ink);font-family:'Fredoka',var(--body),sans-serif}
.jsd-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.jsd-bar b{font-family:var(--display);font-size:16px}
.jsd-bar nav{display:flex;gap:6px}
.jsd-bar nav button{border:3px solid var(--ink);border-radius:99px;background:#fff;font-weight:800;padding:3px 12px;cursor:pointer;color:var(--ink)}
.jsd-bar nav button.on{background:var(--sun)}
.jsd-bar nav i{font-style:normal;background:var(--pink);color:#fff;border-radius:99px;padding:0 6px;font-size:12px}
.jcard{background:#fff;border:3px solid var(--ink);border-radius:18px;padding:14px;box-shadow:5px 5px 0 var(--sun);display:grid;gap:8px}
.jcard .top{display:flex;justify-content:space-between;align-items:center}
.score{width:46px;height:46px;border-radius:50%;border:3px solid var(--ink);background:#6ddc8b;display:grid;place-items:center;font-weight:800}
.role{background:#4cc9f0;border:2px solid var(--ink);border-radius:99px;padding:1px 10px;font-weight:800;font-size:12px}
.jcard h4{margin:0;font-family:var(--display);font-size:16px}
.jcard .co{font-size:13px;color:var(--mute);font-weight:600}
.jcard .sum{background:#e1f5ff;border:3px dashed var(--ink);border-radius:12px;padding:8px 10px;font-size:14px}
.jcard .why{font-size:12px;color:var(--mute)}
.jact{display:flex;gap:8px;margin-top:10px}
.jact button{flex:1;border:3px solid var(--ink);border-radius:14px;font-weight:800;padding:8px 4px;cursor:pointer;background:#fff;color:var(--ink);font-family:inherit}
.jact .q{background:#6ddc8b}.jact .l{background:#ffe27a}
.jsd-note{font-size:12px;color:var(--mute);margin-top:10px}
.jq-item{background:#fff;border:3px solid var(--ink);border-radius:14px;padding:8px 10px;margin-bottom:8px;display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:14px}
.jq-item button{border:2px solid var(--ink);border-radius:8px;background:var(--sun);font-weight:800;cursor:pointer;padding:2px 8px}
.jletter{background:#fff;border:3px solid var(--ink);border-radius:12px;padding:10px;font-size:13px;white-space:pre-wrap;margin-top:8px}
.jsd-shots{margin-top:0}
@media (max-width:820px){.jsd-wrap{grid-template-columns:1fr}}
'''
    wr('style.css',c)

j=rd('game.js')
if 'Job Swipe demo' not in j:
    add=open(os.path.join(P,'_jsd.js'),encoding='utf-8').read()
    j=j.rstrip();assert j.endswith('})();')
    wr('game.js',j[:-5]+add+'\n})();\n')
print('patched')
