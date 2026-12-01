import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,fl=Math.floor;
const E=c=>({e:c}),isE=v=>v&&v.e,eV=E('#VALUE!'),eD=E('#DIV/0!'),eR=E('#REF!'),eA=E('#N/A'),eU=E('#NUM!'),
fin=x=>{if(Number.isFinite(x))return x;throw eU},
R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
N=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(typeof v=='boolean')return v?1:0;const m=R.exec(v);if(!m)throw eV;return m[2]=='%'?+m[1]/100:+m[1]},
T=v=>typeof v=='string'?v:v===null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15),
B=v=>typeof v=='boolean'?v:v===null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??(()=>{throw eV})(),
rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
od=(a,b)=>{if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0},
days=(y,m,d)=>{y-=m<=2?1:0;const e=fl(y/400),o=y-e*400;return e*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(m+(m>2?-3:9))+2)/5)+d-1-719468},
civil=z=>{z+=719468;const e=fl(z/146097),d=z-e*146097,o=fl((d-fl(d/1460)+fl(d/36524)-fl(d/146096))/365),y=d-(365*o+fl(o/4)-fl(o/100)),p=fl((5*y+2)/153),m=p+(p<10?3:-9);return[o+e*400+(m<=2?1:0),m,y-fl((153*p+2)/5)+1]},
EP=days(1899,12,30),
TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(s){
const t=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
let i=0;
const op=v=>t[i]&&t[i][5]===v;
const bn=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],[a,n()]];return a};
const prim=()=>{
const x=t[i++];
if(x[1])return['l',+x[1]];
if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){
const p=x[3].replaceAll('$','').split(':').map(y=>[y.charCodeAt(0)-64,+y.slice(1)]),a=p[0],b=p[1]||a;
return['g',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],!p[1]];
}
if(x[4]){
const w=x[4].toUpperCase();
if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['f',w,[]];
}
const e=cmp();i++;return e;
};
const un=()=>op('-')||op('+')?['u',t[i++][5],[un()]]:prim();
const pc=()=>{let a=un();for(;op('%');i++)a=['p',0,[a]];return a};
let cmp=pc;
for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cmp=bn(cmp,o);
return cmp();
}
function wb(text){
const M={},ord=[];
for(const ln of text.split('\n')){
if(!ln)continue;
const p=ln.split('\t'),x={c:p[0].charCodeAt(0)-64,r:+p[0].slice(1),ref:p[0]},s=p[1];
if(s[0]==='='){x.a=parse(s.slice(1));ord.push(x)}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
M[x.r*32+x.c]=x;
}
const wk=(n,fs)=>{
if(n[0]==='g'){const q=n[1];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const g=M[r*32+c];if(g&&g.a!==undefined)fs.add(g)}}
else if(n[2])for(const a of n[2])wk(a,fs);
};
for(const f of ord){const s=new Set();wk(f.a,s);f.d=[...s]}
let nn=0;
const st=[],visit=v=>{
v.i=v.l=nn++;st.push(v);v.on=1;
for(const w of v.d){
if(w.i===undefined)visit(w),v.l=Math.min(v.l,w.l);
else if(w.on)v.l=Math.min(v.l,w.i);
}
if(v.l===v.i){
const cp=[];let w;
do{w=st.pop();w.on=0;cp.push(w)}while(w!==v);
if(cp.length>1||v.d.includes(v))for(const x of cp)x.cc=1;
}
};
for(const f of ord)if(f.i===undefined)visit(f);
for(const f of ord)if(f.cc)f.v=E('#CIRC!');
const raw=(c,r)=>M[r*32+c]?.v??null,
val=(c,r)=>{const v=raw(c,r);if(isE(v))throw v;return v},
rc=n=>n[0]==='g'?n[1]:null,
cells=(q,t)=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(t?val(c,r):raw(c,r));return o},
nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of cells(q,1))if(typeof v=='number')o.push(v)}else o.push(N(ev(n)))}return o},
look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const d=od(x,v);if(t?t===1?d<=0:d>=0:d===0){if(!t)return k;f=k}else if(t)break}return f},
wn=a=>Math.trunc(N(ev(a))),
cn=v=>typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&R.test(v),
side=(a,l)=>{if(!a.length||a[2])throw eV;const t=T(ev(a[0])),n=a[1]?wn(a[1]):1;if(n<0)throw eV;return l?t.slice(0,n):n===0?'':t.slice(-n)},
part=(a,k)=>{if(a.length-1)throw eV;const n=fl(N(ev(a[0])));if(n<61||n>2958465)throw eU;return civil(n+EP)[k]},
sm=(a,d)=>{const x=nums(a);if(d&&!x.length)throw eD;let s=0;for(const y of x)s+=y;return fin(d?s/x.length:s)},
ex=(a,h)=>{const x=nums(a);let m=x.length?x[0]:0;for(const y of x)if(h?y>m:y<m)m=y;return m},
F={
SUM:a=>sm(a,0),AVERAGE:a=>sm(a,1),MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of cells(q))if(typeof v=='number')n++;continue}let v;try{v=ev(x)}catch(e){continue}if(cn(v))n++}return n},
IF:a=>{if(a.length<2||a[3])throw eV;return B(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a[4])throw eV;const v=ev(a[0]);if(v===null)throw eA;const q=rc(a[1]);if(!q)throw eV;const c=wn(a[2]);const ap=a[3]?B(ev(a[3])):true;if(c<1)throw eV;if(c>q[2]-q[0]+1)throw eR;const k=look(v,cells([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)throw eA;return val(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(a.length<2||a[3])throw eV;const q=rc(a[0]);if(!q)throw eV;let row=wn(a[1]),col=1;if(a[2])col=wn(a[2]);else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1}if(row<1||col<1)throw eV;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw eR;return val(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{if(a.length<2||a[3])throw eV;const v=ev(a[0]);if(v===null)throw eA;const q=rc(a[1]);if(!q)throw eV;let t=1;if(a[2])t=Math.sign(wn(a[2]));if(q[1]!==q[3]&&q[0]!==q[2])throw eA;const k=look(v,cells(q),t);if(k<0)throw eA;return k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?cells(q,1):[ev(n)])s+=T(v)}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(a.length-1)throw eV;return T(ev(a[0])).length},
DATE:a=>{if(a.length-3)throw eV;const p=[];for(const n of a)p.push(wn(n));if(p[0]<1900||p[0]>9999)throw eU;const ms=p[0]*12+(p[1]-1),yy=fl(ms/12),s=days(yy,ms-yy*12+1,1)+(p[2]-1)-EP;if(s<61||s>2958465)throw eU;return s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
},
ev=n=>{
switch(n[0]){
case 'l':return n[1];
case 'g':if(n[2])return val(n[1][0],n[1][1]);throw eV;
case 'u':{const v=ev(n[2][0]);if(n[1]==='+')return v;const x=N(v);return x===0?0:-x}
case 'p':return N(ev(n[2][0]))/100;
case 'f':if(!Object.hasOwn(F,n[1]))throw E('#NAME?');return F[n[1]](n[2]);
default:return bi(n[1],()=>ev(n[2][0]),()=>ev(n[2][1]));
}
},
bi=(o,a,b)=>{
if(o==='&')return T(a())+T(b());
if('<>=<><=>='.includes(o)){const d=od(a(),b());return{'=':d===0,'<>':d!==0,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0}[o]}
const x=N(a()),y=N(b());
if(o==='/'){if(y===0)throw eD;return fin(x/y)}
if(o==='^'){if(x===0&&y===0)throw eU;if(x===0&&y<0)throw eD;const p=Math.pow(x,y);if(Number.isNaN(p))throw eU;return fin(p)}
return fin(o==='+'?x+y:o==='-'?x-y:x*y);
},
o2=[],
fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v||0);
for(const f of ord){
if(f.s||f.cc)continue;
const s2=[[f,0]];f.s=1;
while(s2.length){
const t=s2[s2.length-1],d=t[0].d;
if(t[1]<d.length){const w=d[t[1]++];if(w.cc||w.s)continue;w.s=1;s2.push([w,0])}
else{o2.push(t[0]);s2.pop()}
}
}
for(const f of o2){try{f.v=ev(f.a)??0}catch(e){f.v=e}}
return ord.map(f=>f.ref+'\t'+fmt(f.v)+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){const p=O+'/'+id;fs.mkdirSync(p,{recursive:true});fs.chmodSync(p,493);fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
