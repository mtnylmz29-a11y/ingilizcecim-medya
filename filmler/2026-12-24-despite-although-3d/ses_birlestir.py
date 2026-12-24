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
Z={l['id']:l for l in json.load(open(SRC+'/zaman.json'))['satirlar']}
ara=dict(s02=.12,s03=.12,s04=.28,s05=.3,s06=.3,s07=.3,s08=2.9,s09=.28,s10=.32,s11=.35,s12=3.2,s13=.35)
t=.45; out=[]
for i in range(1,14):
    k=f's{i:02d}'; t+=ara.get(k,0)
    l=Z[k]; y,a=trim(rd(f'{SRC}/{k}.wav')); y=tempo(y); f=lambda x:(x-l['t0']-a)/TEMPO
    y=norm(y); d=len(y)/SR
    w=wave.open(f'{OUT}/{k}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
    out.append(dict(id=k,dil=l['dil'],metin=l['metin'],t0=round(t,3),t1=round(t+d,3),kelimeler=[dict(w=x['w'],t0=round(t+max(0,f(x['t0'])),3),t1=round(t+min(d,f(x['t1'])),3)) for x in l['kelimeler']]))
    print(k,round(d,2),l['metin'][:60],[(x['w'],round(x['t0']-t,2)) for x in out[-1]['kelimeler']]); t+=d
M={'s02':[(1,2)],'s03':[(8,9)],'s04':[(6,7)],'s09':[(8,9)],'s13':[(4,5)]}
for l in out:
    k=l['kelimeler']
    for a,b in M.get(l['id'],[]): k[a:b+1]=[dict(w='',t0=k[a]['t0'],t1=k[b]['t1'])]
    toks=l['metin'].split(); assert len(toks)==len(k),(l['id'],len(toks),len(k))
    for x,w in zip(k,toks): x['w']=w
Zt=dict(dur=round(t+2.0,2),satirlar=out); json.dump(Zt,open('proje/src/videos/halic/zaman.json','w'),ensure_ascii=False,indent=1); print(Zt['dur'])
