import os
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)
j=rd('game.js')
if 'MonteGO driver game' not in j:
    add=rd('_coast.js').rstrip()
    j=j.rstrip();assert j.endswith('})();')
    wr('game.js',j[:-5]+add+'\n})();\n')
h=rd('body.html')
h=h.replace('<span class="go">▶ COAST RUN</span><small>Pick up riders on the coast road. Mind the goats.</small>','<span class="go">▶ ACCEPT &amp; DRIVE</span><small>Take a ride request, pick up the rider, drive them there.</small>')
wr('body.html',h)
c=rd('style.css')
if '.mgo{' not in c:
    c+='''
.mgo{background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:16px;padding:14px;display:grid;gap:10px;text-align:center}
.mgo-h{font-family:var(--display);font-weight:800;font-size:15px;color:#fff;margin-bottom:6px}
.mgo .mgo-h{color:var(--ink);margin:0}
.mgo-r{display:grid;gap:4px;font-weight:800;text-align:left}
.mgo-m b{font-family:var(--display);font-size:34px;display:block;color:#5b3fd1}
.mgo-m small{color:var(--mute);font-weight:700}
.stage .mgo-h{display:block}
'''
    wr('style.css',c)
print('ok')
