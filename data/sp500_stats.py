import json
raw="1928:43.81,1929:-8.30,1930:-25.12,1931:-43.84,1932:-8.64,1933:49.98,1934:-1.19,1935:46.74,1936:31.94,1937:-35.34,1938:29.28,1939:-1.10,1940:-10.67,1941:-12.77,1942:19.17,1943:25.06,1944:19.03,1945:35.82,1946:-8.43,1947:5.20,1948:5.70,1949:18.30,1950:30.81,1951:23.68,1952:18.15,1953:-1.21,1954:52.56,1955:32.60,1956:7.44,1957:-10.46,1958:43.72,1959:12.06,1960:0.34,1961:26.64,1962:-8.81,1963:22.61,1964:16.42,1965:12.40,1966:-9.97,1967:23.80,1968:10.81,1969:-8.24,1970:3.56,1971:14.22,1972:18.76,1973:-14.31,1974:-25.90,1975:37.00,1976:23.83,1977:-6.98,1978:6.51,1979:18.52,1980:31.74,1981:-4.70,1982:20.42,1983:22.34,1984:6.15,1985:31.24,1986:18.49,1987:5.81,1988:16.54,1989:31.48,1990:-3.06,1991:30.23,1992:7.49,1993:9.97,1994:1.33,1995:37.20,1996:22.68,1997:33.10,1998:28.34,1999:20.89,2000:-9.03,2001:-11.85,2002:-21.97,2003:28.36,2004:10.74,2005:4.83,2006:15.61,2007:5.48,2008:-36.55,2009:25.94,2010:14.82,2011:2.10,2012:15.89,2013:32.15,2014:13.52,2015:1.38,2016:11.77,2017:21.61,2018:-4.23,2019:31.21,2020:18.02,2021:28.47,2022:-18.04,2023:26.06,2024:24.88,2025:17.78"
R={int(a):float(b)/100 for a,b in (p.split(':') for p in raw.split(','))}
yrs=sorted(R); print(len(yrs), yrs[0], yrs[-1])
v=1
for y in yrs: v*=1+R[y]
print('$1 1928->2025', round(v,2), 'geo', round((v**(1/len(yrs))-1)*100,2), 'arith', round(sum(R.values())/len(R)*100,2))
print('neg years', sum(1 for y in yrs if R[y]<0), 'worst', min(R.items(),key=lambda x:x[1]), 'best', max(R.items(),key=lambda x:x[1]))
def win(n):
    out=[]
    for i in range(len(yrs)-n+1):
        g=1
        for y in yrs[i:i+n]: g*=1+R[y]
        out.append((yrs[i], g**(1/n)-1, g))
    return out
for n in [1,5,10,20,30]:
    w=win(n); neg=sum(1 for x in w if x[2]<1)
    mn=min(w,key=lambda x:x[1]); mx=max(w,key=lambda x:x[1])
    print(n,'windows',len(w),'lost money',neg, f'{neg/len(w):.0%}','min',mn[0],round(mn[1]*100,1),'max',mx[0],round(mx[1]*100,1))
# 7% smooth
r=.07
for Y in [10,20,30,40,50]: print(Y, round((1+r)**Y,2), 'simple', round(1+r*Y,2))
print('share of 40-yr value earned in last 10 yrs', round(((1.07**40)-(1.07**30))/(1.07**40-1),3))
# savers at 7% annual, $200/mo contributed annually as 2400
def fv(start,stop,end=65,amt=2400,r=.07):
    v=0
    for age in range(start,end):
        v*=1+r
        if start<=age<stop: v+=amt  # contribution at start of year then growth
    return v
def fv2(start,stop,end=65,amt=2400,r=.07):
    v=0
    for age in range(start,end):
        if age<stop: v+=amt
        v*=1+r
    return v
A=fv2(25,35); B=fv2(35,65)
print('saver A 25-35 contrib',2400*10,'->',round(A),' saver B 35-65 contrib',2400*30,'->',round(B))
json.dump({'years':yrs,'ret':[R[y] for y in yrs]},open('sp.json','w'))
