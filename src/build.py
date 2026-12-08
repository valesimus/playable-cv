import json,re,os
P=os.path.dirname(os.path.abspath(__file__))
SP="C:/Users/pc/AppData/Local/Temp/claude/c0015b605fd0bf56/63d088ec-c6cf-4c36-8e80-95f7414764af/scratchpad/"
rd=lambda n:open(os.path.join(P,n),encoding='utf-8').read()
head='<title>Valentin A. — Ops and Customer Success CV</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Manrope:wght@400;600;800&display=swap">\n'
src=head+'<style>\n'+rd('style.css')+'\n</style>\n'+rd('body.html')+'\n<script>\n'+rd('game.js')+'\n</script>\n'
open(os.path.join(P,'..','cv-site.src.html'),'w',encoding='utf-8').write(src)
imgs={};imgs.update(json.load(open(SP+'imgs.json')));imgs.update(json.load(open(SP+'mg.json')));imgs.update(json.load(open(SP+'me.json')));imgs.update(json.load(open(SP+'shots.json')))
out=src
cut=os.path.join(P,'me_cut.png')
if os.path.exists(cut):
    import base64
    imgs_head='data:image/png;base64,'+base64.b64encode(open(cut,'rb').read()).decode()
    out=out.replace('%%me_head%%',imgs_head).replace('%%headcls%%','cut')
else:
    out=out.replace('%%headcls%%','circle')
for k,v in imgs.items(): out=out.replace('%%'+k+'%%',v)
print('left',re.findall(r'%%\w+%%',out),'KB',len(out)//1024)
open(os.path.join(P,'..','cv-site.html'),'w',encoding='utf-8').write(out)
