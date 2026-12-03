import json,base64
from PIL import Image
SP="C:/Users/pc/AppData/Local/Temp/claude/c0015b605fd0bf56/63d088ec-c6cf-4c36-8e80-95f7414764af/scratchpad/"
im=Image.open("C:/Users/pc/AppData/Local/Temp/claude/781dc3ab7ff64360/63d088ec-c6cf-4c36-8e80-95f7414764af/images/1.jpg").convert('RGB')
im.crop((300,385,690,775)).resize((120,120),Image.LANCZOS).save(SP+'me_head.jpg',quality=82)
b=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(SP+f,'rb').read()).decode()
json.dump({'me_hero':b('me_hero.jpg'),'me_head':b('me_head.jpg')},open(SP+'me.json','w'))
print('ok')
