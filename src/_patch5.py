import os,re
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)
h=rd('body.html')
a=h.index('<button class="cart" data-game="slots"')
seg_end=h.index('<div class="stage" hidden></div>',a)+len('<div class="stage" hidden></div>')
new='''<div class="realdemo">
     <div class="rd-fig"><svg viewBox="0 0 100 100"><use href="#m-raccoon"/></svg><svg viewBox="0 0 100 100"><use href="#m-frog"/></svg></div>
     <a class="rd-btn" data-real="vault" href="demos/vault/index.html" target="_blank" rel="noopener">▶ PLAY VAULT BREAK 10K</a>
     <a class="rd-btn alt" data-real="frog" href="demos/frog/index.html" target="_blank" rel="noopener">▶ PLAY FROG FORECAST</a>
     <small>The real game builds, run against rounds drawn from the real math (true weights, a sample of draws). Play money, nothing is wagered. Opens in a new tab.</small>
    </div>'''
h=h[:a]+new+h[seg_end:]
h=h.replace('Level 3: two slots live on Stake. Math written with Claude, checked by simulation.','Level 3: two slots live on Stake. These buttons open the real games, with play money.')
wr('body.html',h)
c=rd('style.css')
if '.realdemo' not in c:
    c+='''
.realdemo{width:100%;background:var(--ink);border:4px solid #fff;border-radius:22px;padding:16px;box-shadow:7px 7px 0 var(--sun);display:grid;gap:10px;justify-items:center;text-align:center}
.rd-fig{display:flex;gap:10px}.rd-fig svg{width:clamp(70px,12vw,110px);animation:flt 3.6s ease-in-out infinite}.rd-fig svg+svg{animation-delay:-1.4s}
.rd-btn{display:block;width:100%;font-family:var(--display);font-weight:800;font-size:15px;background:var(--sun);color:var(--ink);padding:12px 14px;border-radius:14px;border:3px solid var(--ink);text-decoration:none;box-shadow:5px 5px 0 var(--pink);transition:transform .12s}
.rd-btn.alt{background:var(--mint)}
.rd-btn:hover{transform:translate(-2px,-2px)}
.realdemo small{font-size:12px;font-weight:700;color:#c9cdf5}
'''
    wr('style.css',c)
j=rd('game.js')
if "data-real" not in j:
    j=j.replace("if(Object.keys(played).length>=5)","if(Object.keys(played).length>=5)",1)
    add='''
$$('[data-real]').forEach(function(a){a.addEventListener('click',function(){done('slots');addXP(5)})});
'''
    j=j.rstrip();assert j.endswith('})();')
    wr('game.js',j[:-5]+add+'\n})();\n')
print('ok')
