import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),Er=v=>v&&v.e,cr=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const V=E('#VALUE!'),D=E('#DIV/0!'),R=E('#REF!'),A=E('#N/A'),U=E('#NUM!'),M=E('#NAME?'),C=E('#CIRC!');
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]&&ts[i][5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(cr);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q];}
if(t[4]){const w=t[4].toUpperCase();
if(op('(')){i++;const a=[];for(;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['n',w];}
const e=cmp();i++;return e;};
const un=()=>op('-')||op('+')?['u',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();while(op('%')){i++;a=['p',a];}return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function workbook(text){
const cells=new Map(),refs=[];
for(const line of text.split('\n')){const[ref,s]=line.split('\t');if(s===undefined)continue;const[c,r]=cr(ref),x={c,r};
if(s[0]==='='){x.ast=parse(s.slice(1));refs.push([c,r,ref]);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);}
const fs=[...cells.values()].filter(x=>x.ast);
const walk=(n,o)=>{if(!Array.isArray(n))return;if(n[0]==='g'){if(n[2]){const g=cells.get(n[1][1]*32+n[1][0]);if(g&&g.ast)o.add(g);}else{const q=n[1];for(const g of fs)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])o.add(g);}return;}for(const x of n)walk(x,o);};
for(const f of fs){const o=new Set();walk(f.ast,o);f.dp=[...o];}
const circ=new Set();
for(const f of fs){const s=new Set([f]),q=[...f.dp];let h=0;
while(q.length){const w=q.pop();if(w===f){h=1;break;}if(s.has(w))continue;s.add(w);q.push(...w.dp);}
if(h)circ.add(f);}
const fin=x=>Number.isFinite(x)?x:U;
const get=(c,r)=>{const x=cells.get(r*32+c);
if(!x||!x.ast)return x?x.v:null;
if(circ.has(x))return C;
if(x.v===undefined)x.v=ev(x.ast)??0;
return x.v;};
const N=v=>{
if(typeof v==='number')return v;
if(v===null)return 0;
if(Er(v))return v;
if(typeof v==='boolean')return v?1:0;
const m=NT.exec(v);
return m?m[2]?+m[1]/100:+m[1]:V;};
const T=v=>{
if(typeof v==='string')return v;
if(v===null)return'';
if(Er(v))return v;
if(typeof v==='boolean')return v?'TRUE':'FALSE';
return String(+v.toPrecision(15));};
const B=v=>{
if(typeof v==='boolean')return v;
if(Er(v))return v;
if(v===null)return false;
if(typeof v==='number')return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:V;};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{
if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;
if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0;}
const p=+a,q=+b;
return p<q?-1:p>q?1:0;};
const rc=n=>n[0]==='g'?n[1]:null;
const al=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const nums=a=>{const o=[];
for(const x of a){const q=rc(x);
if(q){for(const v of al(q)){if(Er(v))return v;if(typeof v==='number')o.push(v);}}
else{const v=N(ev(x));if(Er(v))return v;o.push(v);}}
return o;};
const lk=(v,l,t)=>{let f=-1;
for(let k=0;k<l.length;k++){const x=l[k];
if(x===null||v===null||Er(x)||Er(v)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;}
return f;};
const wh=v=>Er(v)?v:Math.trunc(v);
const cg=(a,l,h)=>a.length>=l&&a.length<=h;
const ag=(a,f)=>{const x=nums(a);return Er(x)?x:f(x);};
const F={
SUM:a=>ag(a,x=>fin(x.reduce((p,v)=>p+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((p,v)=>p+v,0)/x.length):D),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of al(q))n+=typeof v==='number';continue;}const v=ev(x);n+=typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!Er(N(v)));}return n;},
IF:a=>{if(!cg(a,2,3))return V;const c=B(ev(a[0]));if(Er(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cg(a,3,4))return V;
const v=ev(a[0]);if(Er(v))return v;if(v===null)return A;
const q=rc(a[1]);if(!q)return V;
const c=wh(N(ev(a[2])));if(Er(c))return c;
const p=a.length===4?B(ev(a[3])):true;if(Er(p))return p;
if(c<1||c>q[2]-q[0]+1)return c<1?V:R;
const k=lk(v,al([q[0],q[1],q[0],q[3]]),p?1:0);
return k<0?A:get(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(!cg(a,2,3))return V;
const q=rc(a[0]);if(!q)return V;
let r=wh(N(ev(a[1])));if(Er(r))return r;
let c=1;
if(a.length===3){c=wh(N(ev(a[2])));if(Er(c))return c;}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;
return get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(!cg(a,2,3))return V;
const v=ev(a[0]);if(Er(v))return v;if(v===null)return A;
const q=rc(a[1]);if(!q)return V;
let t=1;
if(a.length===3){t=wh(N(ev(a[2])));if(Er(t))return t;t=Math.sign(t);}
if(q[1]!==q[3]&&q[0]!==q[2])return A;
const k=lk(v,al(q),t);
return k<0?A:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?al(q):[ev(x)]){const t=T(v);if(Er(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cg(a,1,1))return V;const t=T(ev(a[0]));return Er(t)?t:t.length;},
DATE:a=>{if(!cg(a,3,3))return V;
const p=a.map(x=>wh(N(ev(x))));for(const v of p)if(Er(v))return v;
const[y,m,d]=p;
if(y<1900||y>9999)return U;
const s=Date.UTC(y,m-1,d)/864e5+25569;
return s>=61&&s<=2958465?s:U;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),};
function side(a,l){if(!cg(a,1,2))return V;
const t=T(ev(a[0]));if(Er(t))return t;
const n=a.length===2?wh(N(ev(a[1]))):1;
if(Er(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);}
function part(a,k){if(!cg(a,1,1))return V;
let n=N(ev(a[0]));if(Er(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
function ev(n){const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
if(k==='n')return M;
if(k==='u'){const v=ev(n[2]);
if(n[1]==='+')return v;
const x=N(v);
return Er(x)?x:-x||0;}
if(k==='p'){const x=N(ev(n[1]));return Er(x)?x:x/100;}
if(k==='f')return Object.hasOwn(F,n[1])?F[n[1]](n[2]):M;
return bn(n[1],ev(n[2]),ev(n[3]));}
function bn(op,a,b){
if(Er(a))return a;if(Er(b))return b;
if(op==='&')return T(a)+T(b);
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;}
const x=N(a);if(Er(x))return x;
const y=N(b);if(Er(y))return y;
if(op==='/')return y===0?D:fin(x/y);
if(op==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p);}
return fin(op==='+'?x+y:op==='-'?x-y:x*y);}
const fmt=v=>Er(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v||0);
return refs.map(x=>x[2]+'\t'+fmt(get(x[0],x[1]))+'\n').join('');}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
