import os
P=os.path.dirname(os.path.abspath(__file__))
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
def wr(n,s):open(os.path.join(P,n),'w',encoding='utf-8').write(s)

b=rd('build.py')
if 'me.json' not in b:
    b=b.replace("imgs.update(json.load(open(SP+'mg.json')))","imgs.update(json.load(open(SP+'mg.json')));imgs.update(json.load(open(SP+'me.json')))")
    wr('build.py',b)

h=rd('body.html')
if 'class="me"' not in h:
    h=h.replace('<header class="hero wrap">\n','<header class="hero wrap" data-guide="Hi, I\'m Valentin. I build AI products. Start here, then pick a level.">\n <figure class="me"><img alt="Valentin with a sun conure" src="%%me_hero%%"><figcaption>Player 1 (and a very orange friend)</figcaption></figure>\n',1)
    for cls,txt in [('night','Level 1: reads Telegram and Facebook groups in 12 languages. Play Lead Rush.'),
                ('coast','Level 2: MonteGO is live in both stores. Real screens below, game on the right.'),
                ('vault','Level 3: two slots live on Stake. Math written with Claude, checked by simulation.'),
                ('jobs','Level 4: Job Swipe. 1,380 jobs collected. Can you spot the scams?'),
                ('rent','Level 5: price parser, self-test 36 out of 36. New UI is in progress.')]:
        h=h.replace('<article class="lvl %s rv">'%cls,'<article class="lvl %s rv" data-guide="%s">'%(cls,txt),1)
    h=h.replace('<section class="game-c" id="contact">','<section class="game-c" id="contact" data-guide="Boss level. This is where you hire me.">',1)
    h=h.replace('<div class="hud" role="status">','<div class="guide" id="guide" aria-hidden="true"><div class="gsay" id="gsay"></div><div class="gman"><div class="ghead" style="background-image:url(%%me_head%%)"></div><div class="gbody"><i class="garm"></i></div><div class="glegs"><i></i><i></i></div></div></div>\n<div class="hud" role="status">',1)
    wr('body.html',h)

c=rd('style.css')
if '.guide{' not in c:
    c+=open(os.path.join(P,'_guide.css'),encoding='utf-8').read()
    wr('style.css',c)

j=rd('game.js')
if 'walking guide' not in j:
    g=open(os.path.join(P,'_guide.js'),encoding='utf-8').read().rstrip()
    j=j.rstrip()
    assert j.endswith('})();')
    wr('game.js',j[:-5]+g+'\n})();\n')
print('patched')
