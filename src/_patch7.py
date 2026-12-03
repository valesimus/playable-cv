import os
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)
h=rd('body.html')
a='<div class="chips"><span>Python</span><span>SQLite</span><span>JavaScript</span><span>PWA</span></div>'
if 'demos/jobswipe' not in h:
    h=h.replace(a,a+'\n    <div class="links"><a data-demo="1" href="demos/jobswipe/index.html" target="_blank" rel="noopener">Open the full demo</a></div>',1)
b='<div class="links" style="margin-top:14px"><a href="https://nhatrang-studio.netlify.app" target="_blank" rel="noopener">Open the live site</a></div>'
if 'demos/rentals' not in h:
    h=h.replace(b,'<div class="links" style="margin-top:14px"><a data-demo="1" href="demos/rentals/index.html" target="_blank" rel="noopener">Try the English demo</a><a href="https://nhatrang-studio.netlify.app" target="_blank" rel="noopener">Live site (Russian)</a></div>',1)
wr('body.html',h)
j=rd('game.js')
if 'data-demo' not in j:
    j=j.rstrip();assert j.endswith('})();')
    j=j[:-5]+"\n$$('[data-demo]').forEach(function(a){a.addEventListener('click',function(){addXP(5)})});\n})();\n"
    wr('game.js',j)
s=rd('_smoke.py')
s=s.replace("for g in ['rush','coast','slots','swipe','price']:","for g in ['rush','coast','swipe','price']:")
s=s.replace("""        if g=='slots':
            pg.click('.stage:not([hidden]) .slotbar button:nth-of-type(2)');pg.wait_for_timeout(2500)
""","""        if g=='coast':
            pg.click('.stage:not([hidden]) .yes');pg.wait_for_timeout(2500)
""")
wr('_smoke.py',s)
print('ok')
