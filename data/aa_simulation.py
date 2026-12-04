import numpy as np, json
rng=np.random.default_rng(7)
p=0.12; n=600; D=28
def run(r):
    a=r.binomial(n,p,D).cumsum(); b=r.binomial(n,p,D).cumsum(); N=n*np.arange(1,D+1)
    pa=a/N; pb=b/N; se=np.sqrt(pa*(1-pa)/N+pb*(1-pb)/N); d=pb-pa
    return d/pa*100, (d-1.96*se)/pa*100, (d+1.96*se)/pa*100, np.abs(d/se)>1.96
# FPR vs looks
R=20000; sig_any={k:0 for k in [1,2,4,7,14,28]}
for i in range(R):
    l,lo,hi,s=run(rng)
    for k in sig_any:
        idx=np.unique(np.round(np.linspace(D/k,D,k)).astype(int)-1)
        if s[idx].any(): sig_any[k]+=1
fpr={k:round(v/R*100,1) for k,v in sig_any.items()}
print('fpr',fpr)
# find a nice run
for seed in range(1,5000):
    r=np.random.default_rng(seed); l,lo,hi,s=run(r)
    early=s[2:10]; 
    if early.sum()>=3 and l[2:10][early].min()>0 and not s[12:].any() and abs(l[-1])<1.0 and not s[:2].any():
        print('seed',seed,'sigdays',[i+1 for i in range(D) if s[i]],'final',round(l[-1],2))
        json.dump({'fpr':fpr,'lift':[round(x,2) for x in l],'lo':[round(x,2) for x in lo],'hi':[round(x,2) for x in hi],'sig':[int(x) for x in s]},open('aa.json','w'))
        break
