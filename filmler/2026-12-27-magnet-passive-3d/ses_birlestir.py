import json,wave,subprocess,os,numpy as np
SRC='ses'; OUT='ses_son'; os.makedirs(OUT,exist_ok=True)
TEMPO=1.12; SR=24000
rd=lambda p:np.frombuffer(wave.open(p).readframes(10**9),np.int16).astype(np.float32)/32768
def env(y): return np.array([20*np.log10(np.sqrt((y[i:i+240]**2).mean())+1e-7) for i in range(0,len(y)-240,240)])
def trim(y):
    e=env(y); on=np.where(e>-45)[0]; a=max(0,on[0]*240-int(.07*SR)); b=min(len(y),on[-1]*240+int(.18*SR)); y=y[a:b].copy()
    n=int(.02*SR); y[:n]*=np.linspace(0,1,n); m=int(.05*SR); y[-m:]*=np.linspace(1,0,m); return y,a/SR
def tempo(y):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'atempo={TEMPO}','-f','f32le','-'],input=y.tobytes(),capture_output=True,check=True); return np.frombuffer(r.stdout,np.float32).copy()
def norm(y): 
    e=env(y); n=np.sqrt(np.mean(np.concatenate([y[i*240:i*240+240] for i in np.where(e>-40)[0]])**2)); return np.clip(y*(0.12/n),-.97,.97)
HAM='../../hf/ses_cache/'   # ham kayittan elle kesim: s07 sonundaki patlama, s14'te kirpilan "the powder"
KES={'s07':('4833a35e9d3c4db047b146f828402fed',0.0,2.54),'s14':('55c1d8799c2aa06de2c9f81f52df750e',.14,3.74)}
Z={l['id']:l for l in json.load(open(SRC+'/zaman.json'))['satirlar']}
# satir oncesi bosluklar (sn); s13 ve s20 geri sayimdan sonra gelir
ara=dict(s02=.3,s03=.22,s04=.4,s05=.22,s06=.4,s07=.22,s08=.4,s09=.22,s10=.4,s11=.5,s12=1.1,s13=3.1,s14=.4,s14b=.28,s15=.45,s16=.25,s17=.3,s18=.25,s19=.6,s20=3.1,s21=.3,s22=.5)
t=.45; out=[]
for k in [x for i in range(1,23) for x in ([f's{i:02d}']+(['s14b'] if i==14 else []))]:
    t+=ara.get(k,0)
    l=Z[k]; y,a=trim(rd(f'{SRC}/{k}.wav') if k not in KES else (lambda h,p,q: rd(HAM+h+'.wav')[int(p*SR):int(q*SR)])(*KES[k])); y=tempo(y); f=lambda x:(x-l['t0']-a)/TEMPO
    y=norm(y); d=len(y)/SR
    w=wave.open(f'{OUT}/{k}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
    out.append(dict(id=k,dil=l['dil'],metin=l['metin'],t0=round(t,3),t1=round(t+d,3),kelimeler=[dict(w=x['w'],t0=round(t+max(0,f(x['t0'])),3),t1=round(t+min(d,f(x['t1'])),3)) for x in l['kelimeler']]))
    print(k,round(d,2),l['metin'][:60],[(x['w'],round(x['t0']-t,2)) for x in out[-1]['kelimeler']]); t+=d
import difflib,re
p=next(i for i,l in enumerate(out) if l['id']=='s14b'); b=out.pop(p); a=out[p-1]   # s14 + s14b tek satir sayilir
ya,yb=rd(OUT+'/s14.wav'),rd(OUT+'/s14b.wav'); g=np.zeros(max(0,int(round((b['t0']-a['t0'])*SR))-len(ya)),np.float32)
w=wave.open(OUT+'/s14.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.concatenate([ya,g,yb])*32767).astype(np.int16).tobytes()); w.close()
a['metin']+=' '+b['metin']; a['t1']=b['t1']; a['kelimeler']+=b['kelimeler']
nz=lambda w:re.sub(r'[^a-zçğıöşü0-9]','',w.replace('I','ı' ).replace('İ','i').lower())
for l in out:                                   # duyulan kelimeleri yazili metne hizala (sayi/yazim farki olsa da)
    k=l['kelimeler']; toks=l['metin'].split()
    a=[nz(x['w']) for x in k]; b=[nz(w) for w in toks]
    if len(a)!=len(b) or a!=b: print('DUYULAN FARKLI',l['id'],[x['w'] for x in k])
    res=[None]*len(toks)
    if len(a)==len(b): res=[(x['t0'],x['t1']) for x in k]
    else:
        for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
            if j2==j1: continue
            if i2>i1: t0,t1=k[i1]['t0'],k[i2-1]['t1']
            else: t0=k[i1-1]['t1'] if i1 else l['t0']; t1=k[i1]['t0'] if i1<len(k) else l['t1']
            if tag=='equal':
                for n in range(j2-j1): res[j1+n]=(k[i1+n]['t0'],k[i1+n]['t1'])
            else:
                tot=sum(len(toks[n])+1 for n in range(j1,j2)); c=t0
                for n in range(j1,j2): d=(t1-t0)*(len(toks[n])+1)/tot; res[n]=(c,c+d); c+=d
    l['kelimeler']=[dict(w=w,t0=round(p,3),t1=round(q,3)) for w,(p,q) in zip(toks,res)]
Zt=dict(dur=round(t+2.0,2),satirlar=out); json.dump(Zt,open('proje/src/videos/halic/zaman.json','w'),ensure_ascii=False,indent=1); print(Zt['dur'])
