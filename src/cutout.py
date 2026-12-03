# Usage: python cutout.py <photo.jpg> <out.png> [x0 y0 x1 y1]   -- cuts the head out with GrabCut and adds a white sticker outline
import sys,json,base64
import cv2,numpy as np
src,out=sys.argv[1],sys.argv[2]
im=cv2.imread(src)
H,W=im.shape[:2]
if len(sys.argv)>=7: x0,y0,x1,y1=map(int,sys.argv[3:7])
else: x0,y0,x1,y1=0,0,W,H
crop=im[y0:y1,x0:x1].copy()
h,w=crop.shape[:2]
mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
# likely head: central ellipse
cv2.ellipse(mask,(w//2,int(h*0.52)),(int(w*0.40),int(h*0.46)),0,0,360,cv2.GC_PR_FGD,-1)
cv2.ellipse(mask,(w//2,int(h*0.55)),(int(w*0.25),int(h*0.32)),0,0,360,cv2.GC_FGD,-1)
mask[:int(h*0.02),:]=cv2.GC_BGD;mask[:,:int(w*0.01)]=cv2.GC_BGD;mask[:,int(w*0.99):]=cv2.GC_BGD
if len(sys.argv)>=8:
    # extra sure-background boxes: x0 y0 x1 y1 in crop coordinates (e.g. parrot)
    v=list(map(int,sys.argv[7:]))
    for i in range(0,len(v),4): mask[v[i+1]:v[i+3],v[i]:v[i+2]]=cv2.GC_BGD
bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
cv2.grabCut(crop,mask,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
m=np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype(np.uint8)
# keep largest blob, fill holes, smooth edge
n,lab,stats,_=cv2.connectedComponentsWithStats(m)
if n>1:
    k=1+np.argmax(stats[1:,cv2.CC_STAT_AREA]);m=np.where(lab==k,255,0).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
m=cv2.GaussianBlur(m,(0,0),1.6)
# sticker outline
ko=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))
pad=14
m_p=cv2.copyMakeBorder(m,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0)
crop_p=cv2.copyMakeBorder(crop,pad,pad,pad,pad,cv2.BORDER_REPLICATE)
outl=cv2.dilate((m_p>100).astype(np.uint8)*255,ko)
outl=cv2.GaussianBlur(outl,(0,0),1.2)
rgba=np.zeros(crop_p.shape[:2]+(4,),np.uint8)
rgba[...,:3]=255;rgba[...,3]=outl
a=m_p.astype(np.float32)/255.0
for c in range(3): rgba[...,c]=(crop_p[...,c]*a+255*(1-a)).astype(np.uint8)
# crop to content, resize
ys,xs=np.where(rgba[...,3]>10);rgba=rgba[ys.min():ys.max()+1,xs.min():xs.max()+1]
tw=220;rgba=cv2.resize(rgba,(tw,int(rgba.shape[0]*tw/rgba.shape[1])),interpolation=cv2.INTER_AREA)
cv2.imwrite(out,rgba)
print('saved',out,rgba.shape)
