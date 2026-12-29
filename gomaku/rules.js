// Thirtieth：盤の上の手順をそのまま計算にした物。1ターン＝1か月で、全部で360か月（35〜65歳）。使い道は幕ごとに1・2・3・6か月分をまとめて決める。
// 日の駒は1か月分の配分を表し、まとめて決めた月数だけくり返す。お金は1万円単位（創業期の金額）
var X_=typeof module!=='undefined'?require('./parts.js'):PARTS,E_=typeof module!=='undefined'?require('./events.js'):EVENTS;
var KG=(()=>{const X=X_,EV=E_,SK=Object.keys(X.能力),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),up=Math.ceil,fl=Math.floor,sum=a=>a.reduce((x,y)=>x+y,0),int=(v,a,b,d=a)=>Number.isFinite(+v)&&v!=null?clamp(Math.round(+v),a,b):d;
function rnd(S){S.seed=(S.seed+0x6D2B79F5)|0;let t=S.seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const shuf=(S,a)=>{a=a.slice();for(let i=a.length;i>1;){const j=fl(rnd(S)*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const st=t=>{const i=X.終.findIndex(e=>t<=e);return i<0?4:i},unit=t=>X.単位[st(t+1)],W=s=>X.まとめ[s]||1,mt=t=>t-X.始[st(t)],age=t=>35+fl(t/12),
// 節目＝出来事と世の中の動き。年末＝決算。練習だけは4か月で決算にする
yearEnd=(S,t=S.t)=>S.fix?mt(t)%4===0:t%12===0,node=(S,t=S.t)=>S.fix?yearEnd(S,t):mt(t)%(st(t)<2?6:12)===0,last=t=>X.終.includes(t),bigM=(S,t=S.t)=>{const s=st(t),m=mt(t);return s===1?(S.fix?m===2:m%6===3):s>1&&m%12===6},DEP=['集客','営業','業務'],has=(p,f,n)=>p.sk[f]>=n,ADD=[0,3,5,10];
// ---- お金の見せ方。内部の1＝創業期の1万円。段階が進むと事業規模に合わせて、同じ駒が大きな金額を表す
const yen=(n,s=1)=>{let v=Math.round(n*X.倍[s]),m=v<0?'−':'';v=Math.abs(v);const o=fl(v/10000),r=v%10000;return m+(o?o+'億'+(r?r.toLocaleString('en-US')+'万円':'円'):v?r.toLocaleString('en-US')+'万円':'0円')},yk=(n,s=1)=>{const v=Math.round(n*X.倍[s]),a=Math.abs(v);return a>=10000?(v<0?'−':'')+(Math.round(a/100)/100)+'億':(v<0?'−':'')+(a?a.toLocaleString('en-US')+'万':'0')},fmt=(h,s=1)=>h.replace(/¥(w?)(-?\d+)/g,(_,w,n)=>yen(n*(w?W(s):1),s));
const CPU=[{name:'月見堂',job:1,志:'会社',biz:['個人','物販','都度課金'],道:[['融資を受けて起業する'],['少数精鋭を貫く'],['地域に根ざした会社になる'],['後継者に引き継ぐ','生涯現役を貫く']],k:{q:1.4,hire:1,soc:.5,fight:.3}},{name:'ヤマネコ商事',job:0,志:'資産',biz:['企業','技術サービス','成果報酬'],道:[['自己資金で起業する'],['一気に拡大する'],['株式を上場する','同業の会社を買収する'],['会社を売却して引退する','生涯現役を貫く']],k:{q:1,hire:1.1,soc:.6,fight:1.5}},{name:'トビウオ製作所',job:4,志:'社会',biz:['企業','アプリ','月額課金'],道:[['出資を受けて起業する','融資を受けて起業する'],['出資を受けて急成長する','一気に拡大する'],['同業の会社を買収する'],['国や地域のために働く','生涯現役を貫く']],k:{q:1,hire:1.1,soc:1.6,fight:.7}}];
const okBiz=b=>Array.isArray(b)&&X.顧客[b[0]]&&X.商品[b[1]]&&X.収益[b[2]]?b.slice(0,3):null;
function person(i,o){return{i,cpu:null,...o,job0:o.job,st:0,emp:true,cash:150,fund:0,carry:0,money:0,lead:0,job:[],ar:[0,0,0,0],sub:0,loans:[],staff:[],q:0,fame:0,trust:2,eva:2,life:4,imp:0,xp:Object.fromEntries(SK.map(k=>[k,0])),sk:Object.fromEntries(SK.map(k=>[k,k===X.前職[o.job][1]?1:0])),net:0,plan:0,proof:0,hr:0,soc:0,co:0,liv:0,fail:0,keep:{},roads:[],inv:[],goal:null,sales:0,cost:0,pr:0,later:null,news:[],led:[],pl:{},got:[],d:{},hist:[],ann:[],rep:null,lines:[],han:0,acc:0,mor:4,qc:4,tri2:0,ex:[],won:0,done:0,deal:0,late:0,sz:1,ld:0,vt:[],rc:{d:{},meet:0,deal:0,done:0,late:0,won:0,max:0}}}
// h＝人が座る席の情報（3〜4席の並び。人でない席はnull）
function create(seed,h,n=4){const S={seed:seed|0,t:0,P:[],nk:-1,nd:[],ev:null,ord:null,mk:{},no:0};let c=0;for(let i=0;i<n;i++)S.P.push(h[i]?person(i,{name:h[i].name,job:h[i].job,志:h[i].志,biz:okBiz(h[i].biz)||['企業','技術サービス','都度課金']}):{...person(i,{...CPU[c],biz:CPU[c].biz.slice()}),cpu:c++});S.P.forEach(p=>{delete p.道;delete p.k;p.job=[];env(S,p)});S.evs=EV.map(l=>shuf(S,l.map((_,i)=>i)));S.lfs=EV.life.map(l=>shuf(S,l.map((_,i)=>i)));S.ords=shuf(S,X.案件.map((_,i)=>i)).concat(shuf(S,X.案件.map((_,i)=>i)));S.deck=deck(S);S.open=[];S.nm=[];S.no=fl(rnd(S)*30);fill(S);const w=X.世情.map((_,i)=>i);S.nd=shuf(S,w).concat(shuf(S,w),shuf(S,w));world(S);for(const k in X.顧客)S.mk[k]=supply(S,k);return S}
// ---- 世の中の動き。S.nk枚目が今のカード。e＝その会社への影響をまとめた物
const world=S=>{S.nk++;S.P.forEach(p=>env(S,p))},now=S=>X.世情[S.nd[S.nk]],soon=S=>X.世情[S.nd[S.nk+1]];
function env(S,p){const w=S.nk<0?{}:now(S)[2],r=w.率||{};p.e={率:(r.全||0)+(r[p.biz[0]]||0)+(r[p.biz[1]]||0),仕入:w.仕入||0,固定:w.固定||0,採用:w.採用||0,返済:w.返済||0}}
// 成約率（％）：商品の基本＋商品力×3＋知名度×1＋提案力＋世の中の動き
// 印がたまると会社に効く：人材8つごとに社員の働き+1日、社会6つごとに成約率+1%と入札の評価+1（どちらも3まで）
const hrB=p=>p.st?Math.min(3,fl(p.hr/8)):0,socB=p=>p.st?Math.min(3,fl(p.soc/6)):0;
const rate=p=>clamp(go(p).率+p.q*3+p.fame+(has(p,'営業',1)?10:0)+(p.st>2?p.trust:0)+p.e.率,8,80)+(p.st>1?p.qc>=5?5:p.qc<=1?-6:0:0)+socB(p);
// 見込み客の駒と契約を、人数や社数で言う
const heads=(p,n,k='人')=>num(Math.round(n*cu(p)[k]*mul(p)))+cu(p).単位,num=v=>(v=Math.round(v))>=10000?Math.round(v/1000)/10+'万':v.toLocaleString('en-US');
const d6=S=>fl(rnd(S)*6);
// n回の商談で何件決まるか。会社が小さいうちは1つずつ運で決まり、大きくなるほど平均に近づく
function close(S,p,n,dry){const r=rate(p)/100;if(dry)return Math.round(n*r);if(S.fix)return Math.min(n,p.i===0&&S.fix.length?S.fix.shift():Math.round(n*r));const m=p.st<=1?n:p.st===2?up(n/2):0;let k=0;for(let i=0;i<m;i++)if(rnd(S)<r)k++;const e=(n-m)*r;return k+fl(e)+(rnd(S)<e%1?1:0)}
// 契約の件数の幅（だいたいこの間に収まる）
const span2=(p,n)=>{const r=rate(p)/100,e=n*r,m=p.st<=1?n:p.st===2?n/2:.5,v=1.3*Math.sqrt(m*r*(1-r));return[Math.max(0,Math.round(e-v)),Math.min(n,Math.round(e+v)),e]};
const deck=S=>shuf(S,X.人材.flatMap((m,i)=>Array(m[4]).fill(i)));
function fill(S){while(S.open.length<3){if(!S.deck.length)S.deck=deck(S);S.open.push(S.deck.pop());S.nm.push(S.no++)}}
const nm=no=>X.姓[no%X.姓.length],who=s=>X.人材[s.k][0]+'の'+nm(s.no||0),jobN=(p,j)=>j.o?X.案件[j.o-1][0]:X.客名[p.biz[0]][(j.no||0)%X.客名[p.biz[0]].length]+'の'+X.仕事名[p.biz[1]][(j.no||0)%X.仕事名[p.biz[1]].length].replace(/^/,'「')+'」';
// ---- 事業規模。最初は1倍。決算での投資で大きくなり、放っておくと1年に5%ずつ小さくなる
// mul＝駒1つが表す人数の倍率。szV＝お金に規模を掛ける。work＝1件にかかる日数（地域や商品を広げた会社ほど、仕事が込み入って長くかかる）
const mul=p=>X.倍[p.st]*(p.st?p.sz:1),szV=(p,v)=>Math.round(v*(p.st?p.sz:1)),work=p=>Math.max(1,Math.round(go(p).手間*X.手間段[p.st]*(1+X.手間増*(p.ld||0)))),join=p=>szV(p,JOIN),accV=p=>szV(p,ACC),buy=p=>go(p).仕入?szV(p,go(p).仕入+p.e.仕入):0;
// 決算で決める来期の投資。iv＝投資先ごとの額。サイコロで効き目が決まり、効いた分だけ規模が大きくなる
const canInv=(S,p)=>p.st>0&&!S.fix&&S.t<360,upK=(p,v)=>v/(X.投資額[p.st]*p.sz);
function invest(S,p,iv){if(!canInv(S,p))return;let left=Math.max(0,p.cash);const b=p.sz,l=X.投資.map((x,i)=>{const v=int((iv||[])[i],0,left,0);left-=v;return v}),k=Math.max(1,p.sz*X.目減り);p.ld=p.sz>1?p.ld*(k-1)/(p.sz-1):0;const o=[];let s=k,d=p.ld;l.forEach((v,i)=>{if(!v)return;const x=X.投資[i],m=x[2][d6(S)],g=upK(p,v)*m;inn(p,-v,'来期の投資（'+x[0]+'）');s+=g;d+=g*x[4];o.push([i,v,m,Math.round(g*100)/100])});p.sz=Math.round(Math.min(X.規模上限,b*2,s)*100)/100;p.ld=Math.min(p.sz-1,d);p.iv={t:S.t,b,k,a:p.sz,o};p.vt.push(p.iv);
 o.forEach(([i,v,m])=>{if(m>=2*sum(X.投資[i][2])/6)p.ann.push([S.t,'「'+X.投資[i][0]+'」への投資が大当たりした'])});if(o.length&&o.every(x=>!x[2]))p.ann.push([S.t,'来期の投資が、すべて実を結ばなかった'])}
// ---- 会社の数字
const cu=p=>X.顧客[p.biz[0]],go=p=>p.練習?{...X.商品[p.biz[1]],代金:55-X.顧客.企業.代金,手間:5}:X.商品[p.biz[1]],ea=p=>X.収益[p.biz[2]];
const price=p=>szV(p,Math.max(10,cu(p).代金+go(p).代金+ea(p).代金+(has(p,'営業',2)?10:0)+(p.q>=4?10:p.q<0?-10:0)));
const monthly=p=>up(price(p)*.3),delay=p=>Math.max(0,cu(p).入金+ea(p).入金-(has(p,'財務',4)?1:0));
const wages=p=>szV(p,Math.max(0,sum(p.staff.map(s=>s.pay))-(has(p,'組織',4)&&p.staff.length?20:0))),fixed=p=>szV(p,Math.max(0,X.固定[p.st]+go(p).家賃+(p.keep.固定費||0)+p.e.固定-(has(p,'財務',3)?20:0)));
const span=p=>3+4*p.staff.filter(s=>s.k===5).length+(has(p,'組織',2)?2:0),over=p=>Math.max(0,p.staff.length-span(p));
// 社員1人の1か月の働き（日分）と、部ごとの合計
const dayS=(p,s)=>{const m=X.人材[s.k];return(s.k===0&&(has(p,'組織',3)||s.m>=6)?12:m[2])+(m[3]===s.d?6:0)+(p.keep.社員日||0)+hrB(p)+(p.st>1?p.mor>=5?1:p.mor<=1?-2:0:0)};
const dep=(p,d)=>Math.max(0,sum(p.staff.filter(s=>s.d===d).map(s=>dayS(p,s)))-(d==='業務'?over(p)*6:0));
// 社長の1か月の日数と、行動1回にかかる日数
const days=p=>p.st===0?(p.emp?10:20):Math.max(6,20+(p.keep.日||0)+(has(p,'企画',4)?6:0)-(p.life<=0?6:0)-(p.st===4?2:0));
// 新しい事業：毎月の収入、うまくいく確率。トップ営業の確率
const lineInc=(S,p,l)=>{const m=l.c==='官公庁'||S.nk<0?1:((now(S)[2].市||{}).全||1)*((now(S)[2].市||{})[l.c]||1);return Math.round(l.lv*X.事業収入[l.c]*X.事業型[X.商品[l.g].型][1]*m*p.sz)};
const lineP=(p,l)=>clamp(40+p.sk.企画*8+X.事業型[X.商品[l.g].型][0]+(l.g===p.biz[1]?10:0)+p.tri2*15,15,90),topP=p=>clamp(25+p.trust*4+p.sk.営業*6+p.fame*2,10,85),ACC=20,LV=3,LINES=3,HAN=5,ACCM=4,hanN=p=>p.biz[0]==='個人'?2*p.han:p.han,wear=s=>s>2?2:1;
const lineOf=(p,o)=>{o=o||{};const n=p.lines.length,i=int(o.i,-1,LINES-1,n?0:-1);return i>=0&&i<n?{i}:n<LINES?{i:-1,c:X.顧客[o.c]?o.c:'個人',g:X.商品[o.g]?o.g:'物販'}:{i:0}};
// 社長が決める5つ。士気と品質は、その期間の始めに下がってから、社長が手を打った分だけ上がる
function lead2(S,p,a,dry){if(p.st<2)return;const N=k=>a.n[k]||0,w=W(p.st),ex=(k,ok,t,v)=>p.ex.push([k,ok,t,v]),roll=q=>dry?false:rnd(S)*100<q;p.ex=[];
 p.mor=Math.max(0,p.mor-wear(p.st)-(over(p)?1:0));p.qc=Math.max(0,p.qc-wear(p.st));
 if(N('従業員面談')){p.mor=Math.min(6,p.mor+2*N('従業員面談'));ex('従業員面談',1,'社員の声を聞き、働き方を直しました。','士気 '+p.mor)}
 if(N('現場巡回')){p.qc=Math.min(6,p.qc+2*N('現場巡回'));ex('現場巡回',1,'仕事のやり方を確かめ、直しました。','品質 '+p.qc)}
 if(p.mor===0&&p.staff.length>2&&!dry&&rnd(S)<.5){const s=p.staff.splice(fl(rnd(S)*p.staff.length),1)[0];ex('士気',0,who(s)+'が、会社への不満から辞めました。','士気 0')}
 if(p.qc===0&&p.acc&&!dry){p.acc--;ex('品質',0,'品質に不満を持ち、取引先が1社離れました。','取引先 −1')}
 for(let j=N('販路開拓');j--;)if(p.cash>=15*w&&p.han<HAN){pay(p,15*w,'販路開拓');p.han++;ex('販路開拓',1,'自分の会社だけに来る見込み客が増えます。','販路 '+p.han)}
 for(let j=N('トップ営業');j--;){if(p.acc>=ACCM)break;const q=topP(p),ok=roll(q);if(ok)p.acc++;if(!dry)ex('トップ営業',ok?1:0,ok?'取引が決まりました。毎月¥'+accV(p)+'が入ります。':'今回は契約に届きませんでした（成功率'+q+'%）。',ok?'取引先 '+p.acc+'社':'不成立')}
 if(N('新規事業')&&p.cash>=40*w){const o=lineOf(p,a.line);let l=p.lines[o.i];pay(p,40*w,'新規事業商品開発費');const nw=!l;if(nw)l={c:o.c,g:o.g,lv:0,t:1};l.t=1;const q=lineP(p,l),full=l.lv>=LV,ok=!full&&roll(q),nm=l.c+'向けの'+l.g;if(ok){l.lv++;p.tri2=0;if(nw)p.lines.push(l)}else if(!full&&!dry)p.tri2=Math.min(3,p.tri2+1);if(!dry)ex('新規事業',ok||full?1:0,full?nm+'に投資し、今の規模を保ちました。':ok?nm+(nw?'を始めました。':'が大きくなりました。')+'毎月¥'+lineInc(S,p,l)+'が入ります。':nm+'は、うまくいきませんでした。この経験を生かし、次の成功率は15%上がります。',full?'維持':ok?l.lv+'段階目':'失敗')}}
// 決算の時：手を入れなかった事業は1段階下がり、販路と取引先も減る
function fade(S,p){if(p.st<2)return;p.lines=p.lines.filter(l=>{if(!l.t){l.lv--;p.news.push(l.c+'向けの'+l.g+'は、1年間投資しなかったため、'+(l.lv?'1段階下がりました':'終わりました'))}l.t=0;return l.lv>0});if(p.han){p.han--;p.news.push('競争相手が増え、販路が1つ減りました')}if(p.acc&&p.qc<4){p.acc--;p.news.push('品質が4より低く、取引先が1社離れました')}}
const list=p=>p.st>1?X.経営行動.concat(X.行動):p.st?X.行動:X.準備行動,cost=(p,n)=>n==='集客'?cu(p).集客[0]:n==='営業'?cu(p).商談:(list(p).find(a=>a[0]===n)||[0,0,0,99])[3];
const limit=p=>Math.min(5,1+fl(p.trust/2)+(has(p,'財務',1)?1:0)+back(p)),back=p=>Math.min(2,fl(p.fund/150/W(p.st))),safe=p=>p.st>0&&p.fund>=SAFE*W(p.st),SAFE=100,PAYB=36,PAYN=3;
// 1か月にこなせる量：見込み客の駒の数、商談の数、業務の日数（社長の日数＋社員）
const capa=(p,d)=>{const c=cu(p),q=c.集客;const f=p.fr||[0,0],r=[((d.集客||0)+dep(p,'集客'))*(10+p.imp)/10/q[0]*q[1]+f[0],((d.営業||0)+dep(p,'営業'))*(10+p.imp)/10/c.商談+f[1]];return{r:r.map(x=>Math.max(0,Math.round((x-fl(x+1e-6))*1e4)/1e4)),集客:fl(r[0]+1e-6)+(d.集客&&has(p,'企画',1)?2:0),営業:fl(r[1]+1e-6),業務:fl(((d.業務||0)+dep(p,'業務'))*(10+p.imp)/10)+(d.業務&&has(p,'実務',1)?3:0)+(has(p,'実務',3)?6:0)-fl(p.sub/2)}};
const profit=p=>p.sales-p.cost,value=p=>Math.max(0,Math.max(0,p.pr)*2+p.cash+sum(p.ar)-sum(p.loans)*PAYB*W(p.st));
// 大口案件：カードの日数と目安に、段階の倍率を掛ける。3割は受注した時に前金で受け取る
const big=(S,k)=>{const o=X.案件[k],b=X.案件倍[st(S.t)];return[o[0],o[1]*b,o[2]*b,o[3]]},edgeV=S=>10*X.案件倍[st(S.t)],fore=v=>up(v*.3);
// 決算の後に、個人資産から1年分の生活費を払う。選んだ暮らしに足りなければ、払える暮らしに下げる
const home=(S,p,i)=>{if(!p.st||S.fix)return;const L=X.生活費[p.st];while(i>=0&&p.fund<L[i])i--;const v=i<0?p.fund:L[i];p.fund-=v;p.home=[i,v];eff(S,p,i<0?{体調:-2}:X.暮らし[i][1]);p.news.push(i<0?'個人資産が足りず、生活が苦しくなりました（体調−2）':'1年分の生活費¥'+v+'を、個人資産から払いました')};
const edge=p=>p.fame+p.q+p.trust+socB(p)+Math.min(3,fl(p.co/2))+(has(p,'営業',4)?3:0);
function gain(p,f,n){if(!f||!n)return;p.xp[f]+=n;while(p.sk[f]<4&&p.xp[f]>=X.必要経験[p.sk[f]]){p.xp[f]-=X.必要経験[p.sk[f]];p.sk[f]++;p.got.push([f,p.sk[f]]);p.news.push('能力「'+X.能力[f][p.sk[f]-1][0]+'」を身につけました')}}
// お金の出入り。led＝今月の現金の動き、pl＝今期の売上と費用の内訳
const note=(p,k,n)=>{const l=p.led.find(x=>x[0]===k);l?l[1]+=n:p.led.push([k,n])},pay=(p,n,k='その他')=>{if(!n)return;p.cash-=n;p.cost+=n;p.pl[k]=(p.pl[k]||0)+n;note(p,k,-n)},inn=(p,n,k)=>{if(!n)return;p.cash+=n;note(p,k,n)};
// 盤の上で駒が動く区切りごとに知らせる（画面で順番に見せるため）
const snap=(S,n)=>{if(S.on)S.on(n)};
// 起業準備で、いまはできない行動とその理由。勤めている間に売るには、勤め先に副業を認めてもらう（評価4以上）
const OKF=4,noP=(p,n)=>p.st?'':n==='本業'&&!p.emp?'会社を辞めたので、できません':n==='副業で売る'?(p.biz[0]==='官公庁'?'官公庁の仕事は、起業してからでないと受けられません':p.emp&&p.eva<OKF?'副業を認めてもらうには、勤め先の評価が'+OKF+'以上必要です。今は'+p.eva+'です。「本業」で上げましょう':''):'';
// 学習の日数を、どの能力に何日使うか。{営業:3,財務:2}。能力の名前だけなら、全部をその能力に使う
const learnOf=(l,n)=>{const o={};let r=n;if(l&&typeof l==='object')for(const k of SK){const v=Math.min(r,int(l[k],0,30,0));if(v>0){o[k]=v;r-=v}}if(r>0){const k=typeof l==='string'&&SK.includes(l)?l:Object.keys(o)[0]||SK[0];o[k]=(o[k]||0)+r}return o};
// 行動は1日ずつ進められる。cost日たまるごとに1回分の成果が出て、途中の日数は p.wk に残る。DAY＝日数をそのまま使う行動、ONCE＝1回の計画で1回までの行動
const JOIN=20,JOBS=15,DAY=['集客','営業','業務','学習'],ONCE=['採用','資金調達','交渉','新規事業'];
// 計画を、ルールの範囲に整える。{d:{行動:日数},hire:{i,add},deal:{k,to},learn:能力,move:[社員番号,部門],fire:[社員番号],biz:[顧客,商品,収益],quit:1}
function norm(S,p,a){a=a&&typeof a==='object'?a:{};const o={n:{},d:{},w:{}},A=a.d||{},wk=p.wk||{},q0=p.st?p:{...p,biz:okBiz(a.biz)||p.biz,emp:p.emp&&a.quit!==1};let left=p.st===0&&a.quit===1?20:days(p);for(const x of list(p)){const n=x[0],c=cost(p,n),b=DAY.includes(n),z=b?0:wk[n]||0;let D=Math.min(int(A[n],0,60,0),left);if(ONCE.includes(n))D=Math.min(D,c-z);if(D>0&&!noP(q0,n)){const k=b?D:fl((z+D)/c);if(k)o.n[n]=k;o.d[n]=D;if(!b)o.w[n]=z+D-k*c;left-=D}}
 const h=a.hire||{},q=a.deal||{},m=a.move;o.hire={i:int(h.i,0,2),add:ADD.includes(h.add)?h.add:0,d:DEP.includes(h.d)?h.d:'業務'};o.deal={k:['引き抜き','業務提携','出資'].includes(q.k)?q.k:'業務提携',to:int(q.to,0,S.P.length-1)};o.line=a.line&&typeof a.line==='object'?a.line:null;o.learn=learnOf(a.learn,o.n.学習||0);o.move=Array.isArray(m)&&p.staff[m[0]]&&DEP.includes(m[1])?[m[0],m[1]]:null;o.fire=Array.isArray(a.fire)?[...new Set(a.fire)].filter(i=>p.staff[i]).sort((x,y)=>y-x):[];o.biz=p.st===0?okBiz(a.biz):null;o.quit=p.st===0&&p.emp&&a.quit===1;return o}
// ---- 1か月。plans＝全員の計画。dry＝見通しを計算するだけの時（お金が足りなくても倒産させない）
function month(S,plans,dry,m0=0){const P=S.P,a=P.map((p,i)=>{const o=norm(S,p,plans[i]);if(m0){for(const k in o.n)if(!['集客','営業','業務'].includes(k))delete o.n[k];o.move=o.biz=null;o.fire=[];o.quit=false}return o}),N=(p,x)=>a[p.i].n[x]||0;S.t++;S.ev=null;S.ord=null;
 P.forEach((p,i)=>{if(!m0){p.news=[];p.led=[];p.got=[];p.deal=0;p.done=0;p.late=0;p.sell=null;p.hit=null;p.tri=null;p.stu=null}p.d=a[i].d;if(!m0){p.nn={...a[i].n};p.wk={...p.wk,...a[i].w}}if(!dry)for(const k in p.d)p.rc.d[k]=(p.rc.d[k]||0)+p.d[k];if(p.st){if(!dry&&!S.fix&&p.ar[0]&&p.biz[0]==='企業'&&!has(p,'財務',4)&&rnd(S)<1/12){p.news.push('取引先の都合で、代金¥'+p.ar[0]+'の入金が1か月遅れました');p.ar[1]+=p.ar[0];p.ar[0]=0}inn(p,p.ar[0],'売掛金の回収');p.ar=[...p.ar.slice(1),0];const r=p.sub*monthly(p);inn(p,r,'月額料金');if(p.st>1){let v=0;p.lines.forEach(l=>{const x=lineInc(S,p,l);v+=x;inn(p,x,'新しい事業（'+l.c+'×'+l.g+'）')});inn(p,p.acc*accV(p),'大きな取引先');p.sales+=v+p.acc*accV(p);p.lead=Math.min(MAX,p.lead+hanN(p))}inn(p,p.keep.給料||0,'社長への給料');p.sales+=r+(p.keep.給料||0)}});
 snap(S,'入金と時間');
 P.forEach((p,i)=>{if(a[i].biz){p.biz=a[i].biz;env(S,p)}if(a[i].quit)p.emp=false;if(p.st===0){prep(S,p,a[i],dry,m0);return}const m=a[i].move;if(m)p.staff[m[0]].d=m[1];a[i].fire.forEach(j=>fire(p,j))});
 // 採用：同じ人を選んだら、給料の上乗せが多い会社へ。同じなら知名度の高い会社へ
 const want=P.filter(p=>p.st&&N(p,'採用')&&canHire(p)),taken=[];S.open.forEach((k,j)=>{const w=want.filter(p=>a[p.i].hire.i===j).sort((x,y)=>a[y.i].hire.add-a[x.i].hire.add||y.fame-x.fame);if(!w.length)return;const p=w[0];if(!has(p,'組織',1))pay(p,20+p.e.採用,'採用費');const s={k,no:S.nm[j],pay:X.人材[k][1]+a[p.i].hire.add,d:X.人材[k][3]&&k!==5?X.人材[k][3]:a[p.i].hire.d,m:0};if(!dry&&!p.hired){p.hired=1;p.ann.push([S.t,'初めての社員を雇った'])}p.staff.push(s);taken.push(j);p.news.push(who(s)+'を採用した');w.slice(1).forEach(x=>x.news.push('採用で'+p.name+'に負けた'))});S.open=S.open.filter((_,j)=>!taken.includes(j));S.nm=S.nm.filter((_,j)=>!taken.includes(j));fill(S);snap(S,'採用');
 if(!m0)P.forEach((p,i)=>{if(p.st)lead2(S,p,a[i],dry)});snap(S,'社長の仕事');
 P.forEach(p=>{if(p.st&&N(p,'資金調達')&&p.loans.length<limit(p)){p.loans.push(PAYN);inn(p,100*W(p.st),'借入金の入金');p.news.push('¥w100の融資を受けた')}});
 P.forEach(p=>{if(p.st&&N(p,'交渉'))deal(S,p,a[p.i].deal)});snap(S,'資金と交渉');
 // 集客：市場の見込み客は限られている。足りなければ、知名度の高い順に1件ずつ取る
 const C=P.map((p,i)=>p.st?capa(p,p.d):null);P.forEach((p,i)=>{if(C[i])p.fr=C[i].r});
 for(const k in X.顧客){const l=P.filter(p=>p.st&&p.biz[0]===k).sort((x,y)=>y.fame-x.fame||x.lead-y.lead),w=l.map(p=>{let c=C[p.i].集客;if(c&&!dry&&!S.fix){const x=[.5,.75,1,1,1.25,1.5][d6(S)],z=1+(x-1)*[1,1,.7,.4,.4][p.st];c=Math.round(c*z);if(p.st<3&&x!==1)p.hit=x;}return Math.min(MAX-p.lead,c)});for(let g=1;g&&S.mk[k]>0;){g=0;l.forEach((p,j)=>{if(w[j]>0&&S.mk[k]>0){w[j]--;S.mk[k]--;p.lead++;g=1}})}l.forEach((p,j)=>{if(w[j]>0&&p.lead<MAX)p.news.push('市場に、見込み客が残っていませんでした')})}snap(S,'集客');
 P.forEach(p=>{if(!p.st)return;const n=Math.min(C[p.i].営業,p.lead),r=rate(p),g=go(p);if(!n)return;let c=close(S,p,n,dry);p.lead-=n;p.sell=p.sell?[p.sell[0]+n,r,p.sell[2]+c]:[n,r,c];const d0=p.deal;while(c-->0&&p.cash>=buy(p)&&p.job.length<JOBS){if(g.仕入)pay(p,buy(p),'仕入原価');p.job.push({w:Math.max(1,Math.round(work(p)*(dry||S.fix?1:X.手間幅[d6(S)]))),p:0,a:0,no:S.no++});p.deal++}if(!dry){p.rc.meet+=n*mul(p);p.rc.deal+=(p.deal-d0)*mul(p)}if(p.deal>d0&&p.biz[1]==='アプリ'&&!dry&&!S.fix&&rnd(S)<1/3){p.lead=Math.min(MAX,p.lead+4);p.news.push('使った人の口コミで、見込み客が増えました')}});snap(S,'営業');
 P.forEach(p=>{if(!p.st)return;let w=C[p.i].業務,d=0;p.busy=w<0;w=Math.max(0,w);p.job.sort((x,y)=>y.a-x.a||x.w-y.w);while(w>0&&p.job.length){const j=p.job[0],u=Math.min(w,j.w);j.w-=u;w-=u;if(j.w<=0){p.job.shift();d++;if(j.p){p.ar[0]+=j.p;p.sales+=j.p+(j.f||0);p.big=(p.big||0)+1;p.bn=[j.o-1,1,j.p,S.t];p.trust=Math.min(6,p.trust+1);eff(S,p,X.案件[j.o-1][3]);if(!dry){p.rc.won++;p.ann.push([S.t,'大口案件「'+X.案件[j.o-1][0]+'」をやり切った'])}p.news.push('大口案件「'+X.案件[j.o-1][0]+'」をやり切りました。残りの代金¥'+j.p+'は、翌月に入ります')}else if(p.biz[2]==='月額課金'){p.sub=Math.min(24,p.sub+1);inn(p,join(p),'初期費用');p.sales+=join(p)}else if(p.biz[2]==='成果報酬'&&!dry&&!S.fix&&rnd(S)<.2){p.news.push('成果が出ず、1件分の代金をもらえませんでした')}else{const v=price(p),q=delay(p);if(q)p.ar[q-1]+=v;else inn(p,v,'当月の入金');p.sales+=v}}}p.idle=w;if(d&&has(p,'営業',3))p.lead=Math.min(MAX,p.lead+1);p.done+=d;if(!dry)p.rc.done+=d*mul(p)});snap(S,'業務');
 if(!m0)P.forEach(p=>{if(!p.st)return;const D=p.d,w=W(p.st);
  for(let j=N(p,'商品開発');j--;)if(p.cash>0){pay(p,10*w,'商品開発費');p.q=Math.min(6,p.q+(has(p,'実務',4)?2:1))}p.imp=Math.min(8,p.imp+N(p,'業務改善'));study(p,a[p.i]);p.life=clamp(p.life+N(p,'休養'),0,6);
  for(let j=N(p,'社会貢献');j--;)if(p.cash>=30*w&&p.st>1){pay(p,30*w,'社会貢献');p.soc+=p.keep.社会倍?2:1}for(let j=N(p,'人材育成');j--;)if(p.cash>=20*w&&p.staff.length>1){pay(p,20*w,'人材育成');p.hr++}
  for(const x in D)gain(p,(list(p).find(y=>y[0]===x)||[])[1],D[x])});snap(S,'開発・学習など');
 // 小さな出来事：6回に1回
 if(!m0&&!dry&&!S.fix){P.forEach(p=>{if(d6(S))return;const[t,e]=X.小事[fl(rnd(S)*X.小事.length)];p.news.push(t+'（'+Object.entries(e).map(([k,v])=>k==='現金'?(v>0?'+':'−')+'¥w'+Math.abs(v):k+(v>0?'+':'−')+(k==='見込み客'?heads(p,Math.abs(v)):Math.abs(v))).join('、')+'）');eff(S,p,e);if(p.st===0&&p.cash<0)p.cash=0});snap(S,'小さな出来事')}
 // 月末：支払い→期限
 P.forEach(p=>{if(!p.st)return;pay(p,wages(p),'人件費');pay(p,fixed(p),'固定費');p.staff.forEach(s=>s.m++);const late=p.job.filter(j=>j.a>=2);if(late.length||p.busy){p.trust=Math.max(0,p.trust-1);p.news.push(late.length?'納期に遅れ、仕事を'+late.length+'件失いました':'月額課金の客への対応が追いつきませんでした')}late.filter(j=>j.p).forEach(j=>{p.bn=[j.o-1,0,j.f,S.t];inn(p,-j.f,'前金の返金');p.trust=Math.max(0,p.trust-1);p.news.push('大口案件「'+X.案件[j.o-1][0]+'」が間に合わず、前金¥'+j.f+'を返しました')});p.job=p.job.filter(j=>j.a<2);p.job.forEach(j=>j.a++);p.late+=late.length;if(!dry){p.rc.late+=late.length*mul(p);p.rc.max=Math.max(p.rc.max,p.staff.length*mul(p))}if(p.cash<0&&!dry)tight(S,p)});
 for(const k in X.顧客){const v=supply(S,k);S.mk[k]=Math.min(v*2,S.mk[k]+v)}P.forEach(p=>p.news=[...new Set(p.news)]);snap(S,'支払いと納期')}
const study=(p,a)=>{let n=a.n.学習||0;const w=W(p.st);n=Math.min(n,fl(p.cash/2/w));if(n>0){if(p.st)pay(p,n*2*w,'研修費');else inn(p,-n*2,'研修費');p.stu={};let r=n;for(const k in a.learn){const v=Math.min(r,a.learn[k]);if(v>0){gain(p,k,v*2);p.stu[k]=v*2;r-=v}}}};
const supply=(S,k)=>Math.max(2,Math.round(X.顧客[k].市場*X.市場倍率[st(S.t+1)]*(S.P.length<4?.8:1)*(S.nk<0?1:((now(S)[2].市||{}).全||1)*((now(S)[2].市||{})[k]||1))));const MAX=30;
const canHire=p=>p.staff.length<Math.min(9,p.keep.上限||9)&&p.cash>=20+p.e.採用;
const canLure=(p,x)=>x!==p&&x.st&&canHire(p)&&p.cash>=50*W(p.st)&&!has(x,'組織',4)&&x.staff.some(s=>s.k>0);
function deal(S,p,d){const x=S.P[d.to];if(!x||x===p||!x.st)return;if(d.k==='引き抜き'&&canLure(p,x)){const j=x.staff.map((s,i)=>[s.k,i]).filter(z=>z[0]>0).sort((a,b)=>X.人材[b[0]][1]-X.人材[a[0]][1])[0][1],s=x.staff[j];if(x.cash>=80*W(x.st)){pay(x,30,'引き止め');x.news.push(p.name+'の引き抜きを、¥30を払って防ぎました');p.news.push(x.name+'に、引き抜きを防がれました')}else{x.staff.splice(j,1);pay(p,30,'採用費');p.staff.push({...s,pay:s.pay+10});p.news.push(x.name+'から'+who(s)+'を引き抜きました');x.news.push(p.name+'に'+who(s)+'を引き抜かれました')}}
 if(d.k==='業務提携'&&p.job.some(j=>!j.p)){const j=p.job.findIndex(j=>!j.p),v=price(p),h=up(v/2);p.job.splice(j,1);inn(p,h,'業務提携');p.sales+=h;inn(x,v-h,'業務提携');x.sales+=v-h;p.news.push(x.name+'に仕事を1件任せ、代金を分けました');x.news.push(p.name+'の仕事を1件引き受けました')}
 if(d.k==='出資'&&p.cash>=80*W(p.st)&&!p.inv.includes(x.i)){inn(p,-80*W(p.st),'出資した');inn(x,80*W(p.st),'出資を受けた');p.inv.push(x.i);p.news.push(x.name+'に¥w80を出資しました');x.news.push(p.name+'から¥w80の出資を受けました')}}
function prep(S,p,a,dry,m0){const N=x=>a.n[x]||0,end=()=>{if(p.cash<0){p.cash=0;p.emp=true;p.life=Math.max(0,p.life-1);p.news.push('貯金が尽き、会社勤めに戻りました')}};inn(p,p.emp?7:-15,p.emp?'給料から貯金':'生活費');if(p.emp&&S.t%12===0)inn(p,p.eva*5,'勤め先の賞与');if(m0)return end();const J=X.前職[p.job0][1],ok=!noP(p,'副業で売る'),go_=go(p);if(p.emp){const w=N('本業');gain(p,J,3+(a.d.本業||0)*2);p.eva=clamp(p.eva+(w||(a.d.本業?0:-1)),0,6);if(w&&!ok&&p.biz[0]!=='官公庁'&&p.eva>=OKF)p.news.push('勤め先に、副業を認めてもらいました')}p.lead=Math.min(10,p.lead+N('市場調査')*(p.biz[0]==='個人'?2:1));const t=Math.min(p.lead,N('モニター調査'));if(t){let g=dry?Math.round(t*2/3):0;if(!dry)for(let j=t;j--;)if(rnd(S)<2/3)g++;p.lead-=t;p.proof=Math.min(9,p.proof+t);p.q=Math.max(p.q,Math.min(3,p.q+g));p.tri=[t,g]}const n=ok?Math.min(p.lead,N('副業で売る')):0,s=n?close(S,p,n,dry):0;if(n){p.sell=[n,rate(p),s];p.lead-=n;inn(p,-n*go_.副費,'副業の費用');inn(p,s*go_.副代,'副業の売上')}p.proof=Math.min(9,p.proof+s);p.net=Math.min(9,p.net+N('人脈づくり'));p.plan=Math.min(9,p.plan+N('事業計画'));study(p,a);p.life=Math.min(6,p.life+N('休養'));for(const x in a.d)gain(p,(X.準備行動.find(y=>y[0]===x)||[])[1],a.d[x]);end()}
// ---- お金が足りない時
const HELP=[['個人資産から出す',p=>p.fund>0,p=>{const v=Math.min(p.fund,-p.cash);p.fund-=v;inn(p,v,'役員借入金（個人資産から）');return'社長が個人資産から¥'+v+'を会社に入れました'}],['銀行の融資を受ける',p=>p.loans.length<limit(p),p=>{p.loans.push(PAYN);inn(p,100*W(p.st),'借入金の入金');return'¥w100の融資を受けました'}],['売掛金をファクタリングで現金化する',p=>sum(p.ar)>1,p=>{const v=sum(p.ar),c=up(v/5);inn(p,v,'ファクタリングの入金');pay(p,c,'手数料');p.ar=[0,0,0,0];return'売掛金¥'+v+'を、手数料¥'+c+'で現金化しました'}],['人員を削減する',p=>p.staff.length>0,p=>{const j=p.staff.map((s,i)=>[s.pay,i]).sort((a,b)=>b[0]-a[0])[0],s=p.staff.splice(j[1],1)[0];const v=szV(p,j[0]);p.cash+=v;p.cost-=v;p.pl.人件費=(p.pl.人件費||0)-v;note(p,'人件費',v);p.hr=Math.max(0,p.hr-1);p.trust=Math.max(0,p.trust-1);return who(s)+'に辞めてもらいました'}]];
// 人が遊ぶ席は、どう補うかを自分で選ぶ（ai.jsのstepsが問い合わせる）
const tight=(S,p)=>{if(p.cpu!=null||S.auto||S.fix)rescue(S,p)},help=(S,p,i)=>{const h=HELP[i]&&HELP[i][1](p)?HELP[i]:HELP.find(x=>x[1](p));p.tt=(p.tt||0)+1;if(h)p.news.push('お金が足りず、'+h[2](p));else broke(S,p)};
function rescue(S,p){let g=0;while(p.cash<0&&g++<20){const h=HELP.find(x=>x[1](p));if(!h)break;p.tt=(p.tt||0)+(g===1);p.news.push('お金が足りず、'+h[2](p))}if(p.cash<0)broke(S,p)}
function broke(S,p){p.fail++;p.ann.push([S.t,'会社が倒産し、働きながら出直す']);Object.assign(p,{cash:80*W(p.st),lead:2,job:[],ar:[0,0,0,0],sub:0,loans:[],staff:[],sz:1,ld:0,lines:[],han:0,acc:0,mor:4,qc:4,tri2:0,trust:0,keep:{給料:20},inv:[],goal:null,sales:0,cost:0,pl:{}});p.life=Math.max(1,p.life-1);SK.forEach(f=>gain(p,f,10));p.news.push('倒産しました。働きながら出直します。すべての能力に、10日分の経験がたまりました');S.P.forEach(x=>x.inv=x.inv.filter(i=>i!==p.i))}
// ---- 決算（年に1回）
function settle(S,p){if(p.st===0){p.life=Math.max(0,p.life-1);if(p.life>=3)p.liv++;p.rep=null;late(S,p);return}const r={利益:profit(p),売上:p.sales,費用:p.cost,内訳:p.pl};p.pr=r.利益;r.税=fl(Math.max(0,r.利益)/5/(has(p,'財務',2)?2:1));const w=W(p.st);r.返済=p.loans.length*(PAYB+p.e.返済)*w;p.loans=p.loans.map(x=>x-1).filter(x=>x>0);r.配当=r.利益>0?(p.keep.配当||0)*w:0;r.受取=sum(p.inv.map(i=>S.P[i].st&&profit(S.P[i])>0?(p.keep.出資倍?60:30)*w:0));p._=r}
function settle2(S,p){if(p.st===0)return;const r=p._;inn(p,r.受取,'受取配当金');inn(p,-r.税,'法人税等');inn(p,-r.返済,'借入金の返済（利息込み）');inn(p,-r.配当,'投資家への配当');r.解約=p.keep.解約なし?0:up(p.sub/3);p.sub-=r.解約;if(!has(p,'実務',2))p.q=Math.max(-2,p.q-(p.st===1&&!S.fix?2:1));if(has(p,'企画',2))p.fame=Math.min(8,p.fame+1);p.fame=clamp(p.fame+(p.q>=4?1:p.q<=1?-1:0),0,8);r.安心=safe(p)&&p.st<3;p.life=clamp(p.life-(r.安心?0:1)-(p.st===1&&!S.fix?1:0)-(over(p)?1:0)+(p.keep.休み||0),0,6);if(p.life>=3)p.liv++;if(p.goal!=null){r.計画=p.goal;r.一致=Math.abs(p.goal-r.利益)<=Math.max(30,Math.abs(r.利益)*.2);p.trust=clamp(p.trust+(r.一致?1:0),0,6)}p.goal=null;fade(S,p);p.sales=p.cost=0;p.pl={};r.現金=p.cash;p.rep=r;late(S,p);if(p.cash<0)tight(S,p)}
function late(S,p){if(p.later){const e=p.later;p.later=null;eff(S,p,e)}}
function eff(S,p,e){const M={見込み客:['lead',0,MAX],商品力:['q',-2,6],知名度:['fame',0,8],信用:['trust',0,6],体調:['life',0,6],人脈:['net',0,9],勤め先の評価:['eva',0,6],計画:['plan',0,9],人材:['hr',0,40],社会:['soc',0,40],会社:['co',0,20]};for(const k in e){if(M[k]){const[f,a,b]=M[k];p[f]=clamp(p[f]+e[k],a,b)}if(k==='現金'){const v=e[k]*W(p.st);if(p.st&&v<0)pay(p,-v,'出来事');else{inn(p,v,'出来事');if(p.st)p.sales+=v}}if(k==='資産'){const v=e[k]*W(p.st),f=Math.max(-p.fund,v);p.fund+=f;if(v<f)inn(p,v-f,'社長の家のお金')}if(k==='社員'&&p.staff.length)p.staff.pop();if(k==='経験')for(const f in e[k])gain(p,f,e[k][f]);if(k==='次の決算')p.later=e[k]}}
const okEv=(p,o)=>!o[2]||has(p,o[2][0],o[2][1])||has(p,'企画',3);
// ---- 大口案件：値段から提案力の分（1につき10万円）を引き、いちばん小さい会社が受ける
function award(S,o,b,k){let w=-1,z=1e9;S.P.forEach((p,i)=>{if(b[i]==null||!p.st)return;const v=b[i]-edge(p)*edgeV(S);if(v<z||v===z&&edge(p)>edge(S.P[w])){z=v;w=i}});if(w>=0){const p=S.P[w];const f=fore(b[w]);p.job.push({w:o[1],p:b[w]-f,f,a:0,o:k+1});inn(p,f,'大口案件の前金');p.won++;p.news.push('大口案件「'+o[0]+'」を¥'+b[w]+'で受注し、前金¥'+f+'を受け取りました')}return w}
// ---- 進路と、次の段階への移動
const pts=p=>Math.max(0,p.fund-p.carry)/X.財[p.st];
// 人生の出来事で、いまの自分に当てはまる場合の番号
const caseOf=(p,e)=>e[3]?Math.max(0,e[3].findIndex(c=>typeof c[1]!=='number'||(val(p,c[0])||0)>=c[1])):-1,caseE=c=>c.length>2?[c[2],c[3]]:c;
const val=(p,k)=>({勤め先の評価:p.emp&&!p.st?p.eva:0,計画:p.plan,人脈:p.net,実績:p.proof,利益:p.pr,商品力:p.q,知名度:p.fame,組織:p.sk.組織,倒産:p.fail,現金:p.cash/W(p.st),貯金:p.cash,体調:p.life,信用:p.trust,備え:safe(p)?1:0,能力:sum(SK.map(k=>p.sk[k])),管理職:p.staff.filter(s=>s.k===5).length,人材:p.hr,社会:p.soc,資産:fl(p.money+pts(p))}[k]);
const okRoad=(p,r)=>r.need.every(([k,n])=>val(p,k)>=n);
function take(S,p,r){const s=p.st,n=r.now,w=W(s+1);p.v_=value(p);if(s===0)p.cash=Math.max(n.現金||n.借入?0:40,p.cash-go(p).開業);else{if(n.売却){const v=fl(p.v_*n.売却);p.fund+=v;p.sold=Math.max(p.sold||0,fl(v/X.売点));Object.assign(p,{sz:1,ld:0,lines:[],han:0,acc:0,cash:0,staff:[],loans:[],inv:[],sub:0,job:[],ar:[0,0,0,0],trust:Math.max(2,p.trust)})}
 // 駒1つの大きさが変わる時だけ、駒の数を直す。社員は辞めないので、そのまま残る。最終章へは、すべてそのまま引き継ぐ
 if(X.倍[s+1]>X.倍[s]){p.cash=up(p.cash/2);p.ar=p.ar.map(v=>up(v/2));p.sub=up(p.sub/2);p.job=p.job.filter((_,i)=>i%2===0);p.sz=Math.round((1+(p.sz-1)/3)*100)/100;p.ld/=3;p.lead=Math.min(p.lead,6);p.fame=fl(p.fame/2);p.q=Math.max(0,p.q-2);p.imp=fl(p.imp/2);p.lines.forEach(l=>l.lv=up(l.lv/2));p.acc=fl(p.acc/2);p.han=fl(p.han/2);p.mor=Math.max(4,p.mor);p.qc=Math.max(4,p.qc)}}
 // 個人資産は、実際の金額のまま持ち越す（事業規模が大きくなる分、駒の数は減る）。点は先に数えておく
 p.money+=fl(pts(p));p.fund=p.carry=fl(p.fund*X.倍[s]/X.倍[s+1]);
 p.st=s+1;p.emp=false;p.keep=r.keep;p.roads.push(r.n);p.ann.push([S.t,r.n]);p.goal=null;p.sales=p.cost=0;p.pl={};p.pr=0;if(n.現金)p.cash=Math.max(0,p.cash+n.現金*w);if(n.借入)for(let i=0;i<n.借入;i++){p.loans.push(PAYN);if(!n.借入金なし)p.cash+=100*w}for(let i=0;i<(n.経験者||0);i++)p.staff.push({k:1,pay:30,d:DEP[(i+2)%3],m:6,no:S.no++});if(p.keep.上限)p.staff=p.staff.slice(0,p.keep.上限);for(let i=0;i<(n.受注||0);i++)p.job.push({w:work(p),p:0,a:0,no:S.no++});eff(S,p,Object.fromEntries(['体調','信用','商品力','人材','社会','会社'].filter(k=>n[k]).map(k=>[k,n[k]])));if(n.経験)gain(p,SK.filter(k=>p.sk[k]<4).sort((a,b)=>p.sk[a]-p.sk[b])[0]||'営業',n.経験);p.sales=p.cost=0;env(S,p)}
function score(S,p){const f=x=>fl(clamp(x,0,20)),o={資産:f(p.money+pts(p)),会社:f(Math.max(p.st?p.pr/X.利点:0,p.sold||0)+p.co),人材:f(p.hr/2.5+sum(SK.map(k=>p.sk[k]))/5),社会:f(p.soc/2),生活:f(p.liv*2/3)};o.計=sum(Object.values(o))+o[p.志];return o}
const fire=(p,j)=>{const s=p.staff.splice(j,1)[0];pay(p,szV(p,s.pay),'退職金');p.hr=Math.max(0,p.hr-1);p.news.push(who(s)+'に、解雇予告手当（給料1か月分）を払い、人員を減らしました')};
return{mul,szV,work,join,accV,buy,canInv,upK,invest,JOBS,JOIN,DAY,ONCE,hrB,socB,lineInc,lineP,topP,lineOf,hanN,wear,ACC,LV,LINES,HAN,ACCM,big,edgeV,fore,home,noP,OKF,unit,W,mt,age,yearEnd,node,last,bigM,safe,PAYN,HELP,help,tight,caseOf,caseE,num,world,now,soon,env,rate,heads,span2,MAX,snap,rescue,fire,supply,norm,capa,days,cost,list,dayS,back,SAFE,PAYB,ADD,yen,yk,fmt,nm,who,jobN,int,okBiz,X,EV,SK,DEP,CPU,st,rnd,create,month,settle,settle2,eff,okEv,award,edge,val,okRoad,take,score,price,monthly,delay,wages,fixed,span,over,dep,limit,profit,value,has,cu,go,canHire,canLure,sum,clamp}})();
if(typeof module!=='undefined')module.exports=KG;
