import os,re
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)

# --- CSS: replace old guide block
c=rd('style.css')
i=c.index('.guide{position')
css_new='''.guide{position:fixed;z-index:55;bottom:calc(6px + env(safe-area-inset-bottom,0px));left:12px;width:120px;pointer-events:none;transition:left 1.7s cubic-bezier(.45,.05,.3,1)}
.gman{position:relative;width:120px;height:215px;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 7px rgba(255,214,10,.9)) drop-shadow(5px 6px 0 rgba(0,0,0,.45));animation:idle 2.4s ease-in-out infinite}
.gshadow{position:absolute;left:14px;bottom:-4px;width:92px;height:12px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(2px)}
.ghead{position:absolute;left:14px;top:0;width:92px;height:auto;z-index:5;display:block}
.ghead.circle{width:80px;height:80px;left:20px;border-radius:50%;border:4px solid var(--ink);object-fit:cover}
.gneck{position:absolute;left:52px;top:84px;width:16px;height:14px;background:#d99a73;border:3px solid var(--ink);border-top:0;z-index:2}
.gtorso{position:absolute;left:32px;top:94px;width:56px;height:70px;background:var(--sun);border:4px solid var(--ink);border-radius:16px 16px 10px 10px;z-index:3;display:grid;place-items:center;font:800 14px var(--display);color:var(--ink)}
.gtorso::before{content:"";position:absolute;top:-4px;left:14px;width:20px;height:12px;background:#fff;border:3px solid var(--ink);border-radius:0 0 10px 10px}
.garm{position:absolute;top:100px;width:14px;height:48px;background:var(--sun);border:3px solid var(--ink);border-radius:8px;transform-origin:7px 6px;z-index:4}
.garm::after{content:"";position:absolute;bottom:-9px;left:-3px;width:15px;height:15px;border-radius:50%;background:#f2b48c;border:3px solid var(--ink)}
.garm.back{left:26px;z-index:1;transform:rotate(8deg)}
.garm.front{left:80px;transform:rotate(-100deg);transform-origin:7px 6px;transition:transform .5s}
.garm.front.pt{transform:rotate(var(--arm,-100deg))}
.gstick{position:absolute;left:5px;bottom:-4px;width:5px;height:78px;background:#8b5a2b;border:2px solid var(--ink);border-radius:3px;transform-origin:50% 100%;transform:rotate(0deg) translateY(30px);z-index:-1}
.gstick::after{content:"";position:absolute;top:-8px;left:-4px;width:9px;height:12px;border-radius:50% 50% 40% 40%;background:#ff2d55;border:2px solid var(--ink)}
.gleg{position:absolute;top:160px;width:20px;height:42px;background:var(--blue);border:3px solid var(--ink);border-radius:6px;transform-origin:10px 0;z-index:2}
.gleg::after{content:"";position:absolute;bottom:-12px;left:-6px;width:30px;height:12px;background:#fff;border:3px solid var(--ink);border-radius:8px 12px 4px 4px}
.gleg.l{left:34px}.gleg.r{left:62px}
.guide.walk .gleg.l{animation:lega .34s linear infinite}
.guide.walk .gleg.r{animation:lega .34s linear infinite reverse}
.guide.walk .garm.back{animation:lega .34s linear infinite reverse}
.guide.walk .gman{animation:bob .34s linear infinite}
.guide.flip .gman{transform:scaleX(-1)}
@keyframes lega{0%,100%{transform:rotate(-26deg)}50%{transform:rotate(26deg)}}
@keyframes bob{50%{transform:translateY(-6px)}}
@keyframes idle{50%{transform:translateY(-3px)}}
.gsay{position:absolute;bottom:226px;left:0;width:max-content;max-width:min(280px,66vw);background:#fff;color:var(--ink);font-weight:800;font-size:14px;line-height:1.35;border:3px solid var(--ink);border-radius:16px;padding:9px 13px;box-shadow:5px 5px 0 var(--pink);opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s}
.gsay.on{opacity:1;transform:none}
.guide.right .gsay{left:auto;right:0}
@media (max-width:820px){.guide{transform:scale(.7);transform-origin:bottom left}.guide.right{transform-origin:bottom right}.gsay{font-size:13px}}
'''
wr('style.css',c[:i]+css_new)

# --- HTML guide block
h=rd('body.html')
a=h.index('<div class="guide"');b=h.index('<div class="hud"')
guide='''<div class="guide" id="guide" aria-hidden="true"><div class="gsay" id="gsay"></div><div class="gman"><div class="gshadow"></div><div class="garm back"></div><div class="gleg l"></div><div class="gleg r"></div><div class="gtorso">AI</div><div class="garm front"><i class="gstick"></i></div><div class="gneck"></div><img class="ghead %%headcls%%" alt="" src="%%me_head%%"></div></div>
'''
wr('body.html',h[:a]+guide+h[b:])

# --- JS: arm angles
j=rd('game.js')
j=j.replace("gd.style.setProperty('--arm',(right?-145:-35)+'deg');","$('.garm.front',gd).classList.add('pt');gd.style.setProperty('--arm','-62deg');")
j=j.replace("gd.classList.add('walk');say.classList.remove('on');","gd.classList.add('walk');$('.garm.front',gd).classList.remove('pt');say.classList.remove('on');")
wr('game.js',j)

# --- build.py: use cutout if present
bld=rd('build.py')
if 'headcls' not in bld:
    bld=bld.replace("out=src\n","""out=src
cut=os.path.join(P,'me_cut.png')
if os.path.exists(cut):
    import base64
    imgs_head='data:image/png;base64,'+base64.b64encode(open(cut,'rb').read()).decode()
    out=out.replace('%%me_head%%',imgs_head).replace('%%headcls%%','cut')
else:
    out=out.replace('%%headcls%%','circle')
""")
    wr('build.py',bld)
print('ok')
