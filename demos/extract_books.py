# Usage: python extract_books.py <publish_files_dir> <out.json> <mode=N> [mode=N ...]
# Draws N rounds per mode from the REAL lookup table (proportional to weights, like the RGS does)
# and copies exactly those rounds' events from the real books. Output feeds rgs-shim.js.
import sys,os,json,io,re,random
import zstandard
import numpy as np
pub,out=sys.argv[1],sys.argv[2]
want={a.split('=')[0]:int(a.split('=')[1]) for a in sys.argv[3:]}
index=json.load(open(os.path.join(pub,'index.json'),encoding='utf-8'))
res={'modes':{}}
rng=np.random.default_rng(2026)
for m in index['modes']:
    name=m['name']
    if name not in want: continue
    ids=[];w=[];pay={}
    for row in open(os.path.join(pub,m['weights']),encoding='utf-8'):
        row=row.strip()
        if not row: continue
        i,wt,p=row.split(',')
        ids.append(int(i));w.append(float(wt));pay[int(i)]=int(p)
    w=np.array(w);w/=w.sum()
    draws=rng.choice(len(ids),size=want[name],p=w)
    draw_ids=[ids[k] for k in draws]
    need=set(draw_ids)
    books={}
    dctx=zstandard.ZstdDecompressor()
    with open(os.path.join(pub,m['events']),'rb') as fh:
        rd=io.TextIOWrapper(dctx.stream_reader(fh),encoding='utf-8')
        rx=re.compile(r'"id"\s*:\s*(\d+)')
        for line in rd:
            mm=rx.search(line)
            if not mm: continue
            i=int(mm.group(1))
            if i in need:
                b=json.loads(line);books[i]={'p':b['payoutMultiplier'],'e':b['events'],'c':b.get('criteria','')}
                need.discard(i)
                if not need: break
    rtp=sum(pay[i] for i in draw_ids)/100/len(draw_ids)
    res['modes'][name]={'cost':m['cost'],'draws':draw_ids,'books':{str(k):v for k,v in books.items()}}
    print(name,'draws',len(draw_ids),'unique',len(books),'sample mean payout x',round(rtp,3),'missing',len(need),flush=True)
json.dump(res,open(out,'w'),separators=(',',':'))
print('size MB',round(os.path.getsize(out)/1e6,2))
