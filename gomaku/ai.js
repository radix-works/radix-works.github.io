// コンピューターの社長と、1か月の進行
var K_=typeof module!=='undefined'?require('./rules.js'):KG;
var AI=(()=>{const G=K_,X=G.X,sum=G.sum;
const learn=p=>{const w={営業:1.1,実務:1.05,財務:.8,組織:1,企画:.95};return G.SK.filter(k=>p.sk[k]<4).sort((a,b)=>(X.必要経験[p.sk[a]]-p.xp[a])/w[a]-(X.必要経験[p.sk[b]]-p.xp[b])/w[b])[0]||'営業'};
// 1か月の日数の使い道を決める。いちばん値打ちのある行動から、1回分ずつ積んでいく
const plan=(S,p,o)=>{const a=plan_(S,p,o);for(const k in a.d)a.d[k]*=G.cost(p,k);return a};
// 準備中に目指す資格：狙う業種に効き、勉強の進んでいる物から
const goalX=p=>X.資格.map((x,i)=>[(x[4][p.biz[1]]||0)+x[5]*.5-Math.max(0,x[2]-p.std[x[1]])/9+(X.前職[p.job0][1]===x[1]?.3:0),i]).filter(z=>!p.lic.includes(z[1])).sort((a,b)=>b[0]-a[0])[0];
// 起業の時の業種：先に入った会社を避けるか、不利を承知で入るか
const pickG=(S,p,b={})=>{const g=p.biz[1];if(b.biz||b.rand)return g;const k=b.k||(p.cpu!=null?G.CPU[p.cpu].k:{fight:.8}),v=x=>{const n=S.dec.filter(d=>d.g===x).length;return Math.max(p.kh[x],x===g?0:Math.floor(p.kh[g]/2))+[1,3,0,-4][G.ph(S,x)]-n*(k.fight>1?1:2.5)+G.rnd(S)};return Object.keys(X.商品).map(x=>[v(x),x]).sort((a,b)=>b[0]-a[0])[0][1]};
// 来期の方針：競争戦略・組織の形・休日の過ごし方・事業転換
const policy=(S,p,b={})=>{if(b.rand)return{sg:Math.floor(G.rnd(S)*6),og:Math.floor(G.rnd(S)*3),hol:Math.floor(G.rnd(S)*4),tn:-1};const k=b.k||(p.cpu!=null?G.CPU[p.cpu].k:{fight:.8}),g=p.biz[1],l=G.peers(S,g,p.i),i=G.ph(S,g),top=l.every(x=>x.sz<=p.sz),jam=sum(p.job.map(j=>j.w))>Math.max(1,G.capa(p,{}).業務);
 let sg=l.length?(top?(l.some(x=>x.sg===4)?5:p.q>=4?0:1):l.length>1?2:k.fight>1?4:l.some(x=>x.kh[g]>p.kh[g]+1)?3:p.q>=4?0:2):p.q>=4||jam?0:1;if(!l.length&&k.fight<.5)sg=p.q>=4?0:5;
 const lv=sum(p.lines.map(x=>x.lv)),tn=i===3?p.lines.findIndex((x,j)=>G.canTurn(S,p,j)&&G.ph(S,x.g)<2):-1;return{sg:b.sg??sg,og:b.og??(lv>=3?1:0),hol:b.hol??(p.life<=2?3:p.life>=5?(p.志==='生活'?2:0):p.志==='生活'?2:1),tn}};
function plan_(S,p,o={}){const k=o.k||(p.cpu!=null?G.CPU[p.cpu].k:{q:1,hire:1,soc:.8,fight:.8}),a={d:{},learn:learn(p),why:{}},n0=S.P.length,U=G.unit(S.t),w=G.W(p.st),left=Math.ceil((12-S.t%12)/U),mo=S.t-X.始[p.st];let N=G.days(p),cash=p.cash;
 const put=(b,m=1)=>{const c=G.cost(p,b);a.d[b]=(a.d[b]||0)+m;N-=c*m};
 if(o.rand){const l=G.list(p).map(x=>x[0]);for(let g=0;N>0&&g<60;g++){const b=l[Math.floor(G.rnd(S)*l.length)];if(G.cost(p,b)<=N)put(b)}a.hire={i:0,add:0};a.deal={k:'出資',to:(p.i+1)%n0};return a}
 if(o.only){for(let i=0;N>0&&i<60;i++){const b=o.only[i%o.only.length];if(G.cost(p,b)<=N)put(b)}a.hire={i:0,add:0};return a}
 const pick=s=>{let b=null,z=-99;for(const x in s){if(G.cost(p,x)>N)continue;const q=s[x]+G.rnd(S)*.8;if(q>z){z=q;b=x}}return[b,z]};
 if(p.st===0){const r=((o.道||[])[0]||[])[0]||'',v={lead:p.lead,cash:p.cash,q:p.q,net:p.net,plan:p.plan,proof:p.proof,life:p.life,eva:p.eva,st:0},gx=goalX(p),sv=r.includes('出資'),pub=p.biz[0]==='官公庁',can=!G.noP(p,'副業で売る');while(N>0){const[b]=pick({本業:!p.emp||v.eva>=6?-9:v.w?-.5:v.eva<G.OKF&&!pub?2.9:1.4,市場調査:v.lead<4?2.6:v.lead<9?.9:-9,モニター調査:!v.lead?-9:v.q<3?2.7:sv&&v.proof<2?3.5:-2,副業で売る:can&&v.lead&&v.proof<9?1.9:-9,人脈づくり:r.includes('引き継ぐ')&&v.net<8?4:sv&&v.net<5?4:v.net<5?1.1:.3,事業計画:r.includes('融資')&&v.plan<5?4:v.plan<5?1.1:.3,学習:gx&&p.std[X.資格[gx[1]][1]]+v.st<X.資格[gx[1]][2]+6&&v.cash>60?(o.noX?.2:2.4):v.cash>X.商品[p.biz[1]].開業+60?1.5:.2,資格試験:!gx||v.ex||o.noX||!G.examOK(p,gx[1])||G.examP(p,gx[1])<60?-9:5,休養:v.life<=2?5:v.life<4?1.5:-2});const m=b==='学習'?Math.min(N,3):1;a.why[b]??={本業:v.eva<G.OKF&&!pub?'評価を'+G.OKF+'にして、副業を認めてもらうため':v.w?'評価を上げるため':'評価を下げないため',市場調査:'見込み客を増やすため',モニター調査:'商品力と実績を上げるため',副業で売る:'実績と貯金を増やすため',人脈づくり:'人脈が必要な起業の方法に近づくため',事業計画:'融資を受けて起業できるようにするため',学習:gx&&p.std[X.資格[gx[1]][1]]<X.資格[gx[1]][2]+6?'「'+X.資格[gx[1]][0]+'」の試験に備えるため':'社長の能力を伸ばすため',資格試験:'合格する見込みが6割以上あるため',休養:'体調が'+v.life+'まで下がっているため'}[b];put(b,m);if(b==='本業'){v.w=1;v.eva++}if(b==='市場調査')v.lead++;if(b==='副業で売る'){v.lead--;v.proof+=.5}if(b==='モニター調査'){v.lead--;v.proof++;v.q+=.67}if(b==='人脈づくり')v.net++;if(b==='事業計画')v.plan++;if(b==='休養')v.life++;if(b==='学習'){v.cash-=2*m;v.st+=m}if(b==='資格試験')v.ex=1}if(gx){a.exam=gx[1];if(p.std[X.資格[gx[1]][1]]<X.資格[gx[1]][2]+6&&!o.noX)a.learn=X.資格[gx[1]][1]}return a}
 const c=G.cu(p),h=G.work(p),r=G.rate(p)/100,q=c.集客,pr=G.price(p),load=p.staff.length;
 // 毎月の配分[集客,営業,業務の日数]を、まとめて決める月数だけ続けた時の売上の見込み。市場は、同じ客を狙う会社で分け合うと考える
 const riv=S.P.filter(x=>x.st&&x.biz[0]===p.biz[0]).length||1,sup=G.supply(S,p.biz[0]),mk0=S.mk[p.biz[0]]/riv,jw=sum(p.job.map(j=>j.w)),T=Math.min(U,3),bonus=G.capa({...p,staff:[]},{}).業務;
 const lab=st=>{const q=Object.create(p);q.staff=st;return{集客:G.dep(q,'集客'),営業:G.dep(q,'営業'),業務:G.dep(q,'業務')}};
 const run=(L,a,b,w,imp)=>{const ca=Math.floor((a+L.集客)*(10+imp)/10/q[0]+1e-9)*q[1],cb=Math.floor((b+L.営業)*(10+imp)/10/c.商談+1e-9),cw=Math.floor((w+L.業務)*(10+imp)/10)+bonus;let ld=p.lead,jb=jw,mk=mk0,dn=0;for(let m=0;m<T;m++){const g=Math.min(ca,mk);mk+=sup/riv-g;ld=Math.min(30,ld+g);const s=Math.min(cb,ld);ld-=s;jb+=s*r*h;const x=Math.max(0,Math.min(cw,jb));jb-=x;dn+=x/h}const ok=Math.min(jb,Math.max(0,cw)*2);return(dn+ok/h*.7+ld*r*.3-Math.max(0,jb-ok)/h*.5)*pr/T};
 const best=(L,n,imp=p.imp)=>{let z=[-1e9,0,0,0];for(let a=0;a<=n;a+=q[0])for(let b=0;a+b<=n;b+=c.商談){const v=run(L,a,b,n-a-b,imp);if(v>z[0]+.01)z=[v,a,b,n-a-b]}return z};
 let L=lab(p.staff);const n00=Math.max(0,N);
 // 社員を1人だけ、いちばん役に立つ部へ動かす
 if(load&&!o.stay){const b0=best(L,n00)[0];let z=[pr*.12,null];p.staff.forEach((s,i)=>G.DEP.forEach(d=>{if(d===s.d)return;const v=best(lab(p.staff.map((x,j)=>j===i?{...x,d}:x)),n00)[0]-b0;if(v>z[0])z=[v,[i,d]]}));if(z[1]){a.move=z[1];L=lab(p.staff.map((x,j)=>j===z[1][0]?{...x,d:z[1][1]}:x))}}
 const out=G.fixed(p)+G.wages(p),inc=(p.ar[0]||0)+p.sub*(p.sub?G.monthly(p):0),safe=cash+inc-out*(U>1?2:1),used={},v={q:p.q,imp:p.imp,life:p.life},u0=pr/(h+c.商談/r+q[0]/q[1]/r);
 // 採用：増える売上が給料を上回る人だけを雇う
 let hv=null;if(!p.keep||G.canHire(p)){if(G.canHire(p)&&safe>30+load*15){const b0=best(L,n00)[0];S.open.forEach((k,i)=>{const m=X.人材[k];(k===5?['業務']:m[3]?[m[3]]:G.DEP).forEach(d=>{const st=[...p.staff,{k,d,pay:m[1],m:3}],x=(k===0&&!G.has(p,'組織',3)?1.35:1)*(best(lab(st),Math.max(0,n00-G.cost(p,'採用')/U))[0]-b0)-m[1]+(k===5&&load>=G.span(p)-1?12:0);if(!hv||x>hv[0])hv=[x,i,d]})})}}
 const free=S.t-(p.dt??-99)>=(p.cpu==null?18:k.fight>1?15:24),val=x=>G.lureP(p,x)+(x.biz[1]===p.biz[1]?8:0)+Math.max(0,x.kh[x.biz[1]]-p.kh[x.biz[1]])*6,y=k.fight>.5&&free?S.P.filter(x=>G.canLure(p,x,S)&&val(x)>=45).sort((a,b)=>val(b)-val(a))[0]:null,tie=free&&p.job.some(j=>!j.p)&&p.job.length>2?S.P.filter(x=>x!==p&&x.st).sort((a,b)=>b.kh[b.biz[1]]-a.kh[a.biz[1]])[0]:null,z_=S.P.filter(x=>x!==p&&x.st&&!p.inv.includes(x.i)).sort((a,b)=>b.pr-a.pr)[0],rich=cash/w,yl=(X.終[p.st]-S.t)/U;
 for(let g=0;N>0&&g<30;g++){const s={};
  s.採用=hv&&!used.採用&&hv[0]>3?(2.8+Math.min(2.2,hv[0]/18))*Math.min(1.2,k.hire):-9;
  s.資金調達=p.loans.length<G.limit(p)&&!used.資金調達?(safe<20?5.5:safe<70&&yl>6?2.6:-2):-9;
  s.商品開発=rich>40&&v.q<6?(v.q<1?3.3:v.q<4?2.8:left===1&&v.q===4?2:.8)*Math.min(1.15,k.q):-3;
  s.業務改善=v.imp<8&&yl>6?1.6+Math.min(2,(best(L,n00,v.imp+2)[0]-best(L,n00,v.imp)[0])*.5/pr*4*Math.min(1,yl/12)):-3;
  s.学習=(rich>60?1.9:.3)+(p.stud||used.学習||!p.st||rich<40||p.kh[p.biz[1]]>5?0:2.4);s.休養=v.life<=1?4.4:v.life<3?2.7:v.life<4&&(p.志==='生活'||left<=2)?2.5:-2;
  s.社会貢献=p.st>1&&p.soc<40&&safe>80*w?(1.7+Math.min(1.8,safe/w/140))*(.55+k.soc*.45)+(p.志==='社会'?.8:0):-5;s.人材育成=load>1&&safe>70*w?2+Math.min(1.4,safe/w/180)+(p.志==='人材'?.6:0)-(p.hr/2.5+sum(G.SK.map(k=>p.sk[k]))/5>=20?6:0):-5;
  if(p.st>1){const ls=p.lines,un=ls.findIndex(l=>!l.t&&l.lv>1&&left<=2),low=ls.findIndex(l=>l.lv<3),wr=G.wear(p.st),M=v.mor??Math.max(0,p.mor-wr),Q=v.qc??Math.max(0,p.qc-wr);v.mor=M;v.qc=Q;v.han=v.han??p.han;v.acc=v.acc??p.acc;
   const c2=['個人','企業','官公庁'].find(x=>x!==p.biz[0]&&!ls.some(l=>l.c===x))||p.biz[0],g2=Object.keys(X.商品).map(g=>[X.業界段階[G.ph(S,g)][5]*10+G.lineP(p,{c:c2,g,lv:0},S)/10+p.kh[g]*.4-G.inG(S,g)*(k.fight>1?0:1)-(ls.some(l=>l.g===g)?3:0)+G.rnd(S),g]).sort((a,b)=>b[0]-a[0])[0][1];
   v.line=un>=0?{i:un}:low>=0?{i:low}:ls.length<3?{i:-1,c:c2,g:g2}:{i:Math.max(0,ls.findIndex(l=>!l.t))};
   s.新規事業=!used.新規事業&&safe>(load>1?100:260)*w&&yl>1&&(un>=0||low>=0||ls.length<3||ls.some(l=>!l.t))?(un>=0?4.8:4.2):-9;s.販路開拓=v.han<G.HAN&&safe>50*w&&yl>.5&&lab(p.staff).営業>0?4-v.han*.35:-9;
   s.トップ営業=v.acc<G.ACCM&&yl>.5?2.4+G.topP(p)/45:-9;s.従業員面談=load?M<=1?6:M<=2?4.6:M<4?3:-9:-9;s.現場巡回=Q<=1?5.8:Q<=2?4.5:Q<4?3:-9}
  s.交渉=used.交渉?-9:y&&safe>60*w?3.6+Math.min(1,k.fight-.5):tie&&k.fight<=1?3.4:z_&&rich>160&&z_.pr>150?2.7:-9;
  const[b,z]=pick(s);if(!b)break;const cs=b==='学習'?Math.min(N,3):G.cost(p,b),lose=(best(L,N)[0]-best(L,N-cs)[0])/cs;if(z<3.1*Math.min(1.35,lose/u0)||z<1)break;
  a.why[b]??={採用:'増える売上が、給料を上回る見込みのため',資金調達:'支払いの後に残る現金が少ないため',商品開発:'商品力が'+v.q+'なので、もっと上げるため',業務改善:'仕事を速くして、この先の売上を増やすため',学習:'社長の能力を伸ばすため',休養:'体調が'+v.life+'まで下がっているため',社会貢献:'現金に余裕があり、社会ポイントを増やせるため',人材育成:'現金に余裕があり、人材ポイントを増やせるため',新規事業:'現金に余裕があり、新しい収入を育てるため',販路開拓:'自分の会社だけに来る見込み客を増やすため',トップ営業:'大きな取引先を増やすため',従業員面談:'士気が'+v.mor+'まで下がっているため',現場巡回:'品質が'+v.qc+'まで下がっているため',交渉:y&&safe>60*w?'引き抜きが成功しやすい相手がいるため':tie&&k.fight<=1?'まだ手を付けていない仕事があり、提携で助けてもらうため':'利益の出ている会社に出資し、配当を受けるため'}[b];put(b,b==='学習'?cs:1);used[b]=1;
  if(b==='新規事業'){a.line=v.line;cash-=40*w}if(b==='販路開拓'){cash-=15*w;v.han++}if(b==='トップ営業')v.acc++;if(b==='従業員面談')v.mor+=2;if(b==='現場巡回')v.qc+=2;if(b==='商品開発'){cash-=10*w;v.q++}if(b==='業務改善')v.imp++;if(b==='休養')v.life++;if(b==='学習')cash-=cs*2*w;if(b==='社会貢献')cash-=30*w;if(b==='人材育成')cash-=20*w;
  if(b==='採用')a.hire={i:hv[1],d:hv[2],add:safe>250&&k.fight>1?5:safe>200?3:0};
  if(b==='交渉')a.deal=y&&safe>60*w?{k:'引き抜き',to:y.i}:tie&&k.fight<=1?{k:'業務提携',to:tie.i}:{k:'出資',to:z_.i}}
 const f=best(L,N);if(f[1])put('集客',f[1]/q[0]);if(f[2])put('営業',f[2]/c.商談);if(f[3])put('業務',f[3]);
 return a}
const V={資産:.05,現金:.05,見込み客:.4,商品力:1.5,知名度:1,信用:1,体調:1.3,人脈:.7,計画:.6,人材:2.4,社会:2.4,会社:2,社員:4};
function worth(p,e){let s=0;for(const k in e){if(V[k])s+=e[k]*V[k]*(k===p.志?2:1)*(k==='現金'&&p.cash+e[k]<40?2:1);if(k==='経験')s+=sum(Object.values(e[k]))*.14;if(k==='次の決算')s+=worth(p,e[k])*.8}return s}
const choose=(S,p,e,o={})=>{const l=e[2].map((x,i)=>i).filter(i=>G.okEv(p,e[2][i]));return o.rand?l[Math.floor(G.rnd(S)*l.length)]:l.sort((a,b)=>worth(p,e[2][b][1])-worth(p,e[2][a][1]))[0]};
const bid=(S,p,o,b={})=>{if(b.rand||b.only)return null;const own=G.capa(p,{}).業務,cap=(Math.max(0,own)+8)*2.4-sum(p.job.map(j=>j.w));if(cap<o[1])return null;const l=S.P.filter(x=>x.st),av=sum(l.map(G.edge))/l.length;return Math.max(Math.round(o[1]*G.price(p)/G.work(p)*.95),Math.round((o[2]*(.82+G.rnd(S)*.24)+(G.edge(p)-av)*G.edgeV(S)*.5)/5)*5)};
const need=(S,p)=>p.st&&!S.fix?X.生活費[p.st]:null,live=(S,p)=>{const L=need(S,p);return!L?0:p.life<=4&&p.fund>=L[2]*4?2:1};
const stash=(S,p)=>{const L=need(S,p),n=L?Math.max(0,Math.min(p.cash,L[1]-p.fund)):0;return Math.max(n,stash0(S,p))},stash0=(S,p)=>{const keep=(G.fixed(p)+G.wages(p))*2+(p.loans.length*G.PAYB+40)*G.W(p.st);if(S.t>=360)return Math.max(0,p.cash);return Math.max(0,Math.floor((p.cash-keep)*(p.志==='資産'?.6:!G.safe(p)?.6:.45)))};
// 来期の投資。資産へ移した後の余りから、段階の残り年数に合わせて出す。仕事が詰まっている会社は、設備に多く回す
const lay=(S,p,b={})=>{if(!G.canInv(S,p)||b.rand)return[0,0,0];const y=((p.st>=3?360:X.終[p.st])-S.t)/12,rest=p.cash-(G.fixed(p)+G.wages(p))*2-(p.loans.length*G.PAYB+40)*G.W(p.st),f=(b.k||(p.cpu!=null?G.CPU[p.cpu].k:{fight:.8})).fight,m=(b.iv??(y>=2?.7:y>=1?.2:0)),v=Math.max(0,rest)*m,own=Math.max(1,G.capa(p,{}).業務),jam=G.sum(p.job.map(j=>j.w))>own*1.5,w=b.ivw||(jam?[.7,.2,.1]:f>1?[.25,.35,.4]:f<.5?[.6,.3,.1]:[.4,.4,.2]);return w.map(x=>Math.floor(v*x))};
// 1か月の進行。plans＝席ごとの計画（無い席はコンピューターが決める）。
// 人が決める所では、人の席の分をまとめて yield で問い合わせ、席ごとの答えを受け取る（答えが無ければコンピューターが決める）
function* steps(S,bot,plans=[]){const P=S.P,M=S.auto?[]:P.filter(p=>p.cpu==null),q=(k,f)=>M.map(p=>({k,i:p.i,...f(p)})),A=v=>i=>S.auto||P[i].cpu!=null||!v?null:v[i];
 // お金が足りない人の席は、どう補うかを1つずつ選ぶ
 function*fix(){for(let g=0;g<40;g++){const l=M.filter(p=>p.st&&p.cash<0);if(!l.length)return;const z=l.filter(p=>G.HELP.some(h=>h[1](p)));l.filter(p=>!z.includes(p)).forEach(p=>G.help(S,p));if(!z.length)continue;const r=A(yield z.map(p=>({k:'資金不足',i:p.i,o:G.HELP.map((h,i)=>h[1](p)?i:-1).filter(i=>i>=0)})));z.forEach(p=>G.help(S,p,r(p.i)));G.snap(S,'資金不足')}}
 const U=G.unit(S.t),a=P.map((p,i)=>(!S.auto&&p.cpu==null&&plans[i])||plan(S,p,bot(p)));
 for(let m=0;m<U;m++){S.mo=[m,U];G.month(S,a,false,m);yield*fix();const s=G.st(S.t);
  if(G.bigM(S)){const y=S.big=(S.big||0)+1,k=S.ords[y%S.ords.length],o=G.big(S,k),r=A(M.length?yield q('入札',()=>({o})):null),b=P.map((p,i)=>{const v=r(i);return v==null?bid(S,p,o,bot(p)):v===0?null:G.int(v,1,9999)});const e=P.map(G.edge);S.lo=S.ord={o,b,e,u:G.edgeV(S),t:S.t,w:G.award(S,o,b,k)};G.snap(S,'大口案件')}}
 const s=G.st(S.t),Y=G.yearEnd(S),L_=G.last(S.t);
 if(Y){P.forEach(p=>{if((p.cpu!=null||S.auto)&&p.st&&p.staff.length>(p.st>1?2:0)&&!bot(p).rand&&G.profit(p)<-60)G.fire(p,p.staff.map((s,i)=>[G.dayS(p,s)/s.pay,i]).sort((a,b)=>a[0]-b[0])[0][1])});P.forEach(p=>G.settle(S,p));P.forEach(p=>G.settle2(S,p));G.yearInd(S);yield*fix();G.snap(S,'決算')}
 // 節目：仕事の出来事と人生の出来事が、交互に起きる
 if(G.node(S)&&!L_){const n=S.fix?1:G.mt(S.t)/(s<2?6:12),life=n%2===0,e0=life?G.EV.life[s][S.lfs[s][n/2-1]]:G.EV[s][S.evs[s][(n-1)/2]],e=s===0&&e0[0]==='昇進の打診'&&P.some(p=>!p.emp)?G.EV[0][S.evs[0][4]]:e0,r=A(M.length?yield q('出来事',()=>({e,life})):null);S.ev={e,c:[],life};P.forEach((p,j)=>{const v=r(j),i=e[2][v]&&G.okEv(p,e[2][v])?v:choose(S,p,e,bot(p)),c=G.caseOf(p,e);S.ev.c.push(i);p.ann.push([S.t,e[0]+'：'+e[2][i][0],life?1:2]);if(c>=0)G.eff(S,p,G.caseE(e[3][c])[1]);G.eff(S,p,e[2][i][1]);if(p.cash<0){if(p.st)G.tight(S,p);else p.cash=0}});yield*fix()}
 if(Y){const m=M.filter(p=>p.st),r=A(m.length?yield m.map(p=>({k:'決算',i:p.i})):null);P.forEach(p=>p.home=null);
  P.forEach((p,j)=>{if(p.st){const d=r(j)||{v:stash(S,p),goal:p.pr},v=G.int(d.v,-p.fund,Math.max(0,p.cash),0);p.cash-=v;p.fund+=v;const c=r(j)?d:policy(S,p,bot(p));p.sg=G.int(c.sg,0,5,p.sg??0);if(p.st>1)p.og=G.int(c.og,0,2,0);p.hol=G.int(c.hol,0,3,1);G.invest(S,p,r(j)?d.iv:lay(S,p,bot(p)));if(G.int(c.tn,-1,2,-1)>=0)G.pivot(S,p,c.tn);G.home(S,p,r(j)?G.int(d.home,0,2,1):live(S,p));p.goal=G.int(d.goal,-9999,99999,0)}p.hist.push({t:S.t,規模:p.sz,詰:G.sum(p.job.map(j=>j.w))/Math.max(1,G.capa(p,p.d||{}).業務),利益:p.pr,売上:p.rep?p.rep.売上:0,資産:p.fund,st:s,現金:p.cash,社員:p.staff.length,能力:sum(G.SK.map(k=>p.sk[k])),点:G.score(S,p).計})});
  P.forEach(p=>G.env(S,p));
  // 投資した人には、結果を見せる
  const v=M.filter(p=>p.st&&p.iv&&p.iv.t===S.t&&p.iv.o.length);if(v.length)yield v.map(p=>({k:'投資の結果',i:p.i}))}
 // 準備中も、1年に1度、休日の過ごし方を決める
 if(Y&&s===0&&!S.fix){const r=A(M.length?yield q('休日',()=>({})):null);P.forEach((p,j)=>{const d=r(j);p.hol=d?G.int(d.hol,0,3,1):policy(S,p,bot(p)).hol})}
 // 起業：準備の成果が高い順に、1人ずつ業種を決める。ここで初めて、みんなの業種が公開される
 if(L_&&s===0&&!S.fix){S.dec=[];S.ord_=G.order(S);for(const i of S.ord_){const p=P[i],r=A(M.includes(p)?yield[{k:'業種',i}]:null)(i);G.declare(S,p,r&&r.g||pickG(S,p,bot(p)));G.snap(S,'業種')}}
 if(L_&&s<4){const L=X.進路[s+1],r=A(M.length?yield q('進路',()=>({L})):null),R=P.map((p,j)=>{const v=r(j);if(L[v]&&G.okRoad(p,L[v]))return L[v];const l=(bot(p).道||[])[s]||[],z=l.map(n=>L.find(x=>x.n===n)).find(r=>r&&G.okRoad(p,r))||L.filter(r=>!r.need.length)[0];return p.fail>(p.f_||0)&&s===1?L.find(x=>x.n.includes('再出発')):z});P.forEach((p,i)=>{G.take(S,p,R[i]);p.f_=p.fail});P.forEach(p=>G.env(S,p));G.snap(S,'進路')}
 if(G.node(S)&&S.t<360){if(S.nd[S.nk+1]!=null&&!S.fix)G.world(S);G.snap(S,'世の中の動き')}}
function turn(S,bot){for(const q of steps(S,bot));}
return{policy,lay,turn,steps,plan,choose,learn,stash,bid}})();
if(typeof module!=='undefined')module.exports=AI;
