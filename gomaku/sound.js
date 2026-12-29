// 音。効果音はその場で合成して鳴らす。曲は 曲 の表にファイル名を書くと、場面に合わせて流れる
var SND=(()=>{let ctx=null,out=null,buf=null,cur=null,key='',mode=0;
// 場面：最初＝最初の画面と起業準備、経営＝創業期から黄金期、終章＝最終章と結果
const 曲={最初:'',経営:'',終章:''},has=()=>Object.values(曲).some(x=>x);
try{mode=+localStorage.getItem('gomaku-oto')||0}catch(e){}
const names=()=>has()?['音楽と効果音','効果音だけ','音なし']:['効果音あり','音なし'],se_=()=>mode<names().length-1,bg_=()=>has()&&mode===0;
const noise=c=>{const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}return b};
// 部品：音程のある音、ざらついた音、鈴や硬貨の響き
const tone=(c,o,t,f,d,v,f2,w='sine')=>{const a=c.createOscillator(),g=c.createGain();a.type=w;a.frequency.setValueAtTime(f,t);if(f2)a.frequency.exponentialRampToValueAtTime(f2,t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(g).connect(o);a.start(t);a.stop(t+d+.02)};
const hiss=(c,o,b,t,f,q,d,v,k='bandpass',at=.002)=>{const n=c.createBufferSource(),g=c.createGain(),l=c.createBiquadFilter();n.buffer=b;l.type=k;l.frequency.value=f;l.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(l).connect(g).connect(o);n.start(t,(f*.0007)%.4);n.stop(t+d+.02)};
const bell=(c,o,t,f,d,v)=>[[1,1],[2.01,.5],[2.76,.36],[5.4,.16]].forEach(([k,a])=>tone(c,o,t,f*k,d/(.6+k*.4),v*a)),wood=(c,o,b,t,f,v)=>{tone(c,o,t,f,.07,v,f*.8);tone(c,o,t,f*2.7,.035,v*.4);hiss(c,o,b,t,f*4,2,.025,v*.8)},drum=(c,o,b,t,v,f=92)=>{tone(c,o,t,f*1.7,.42,v,f*.72);tone(c,o,t,f*2.9,.12,v*.3,f*1.6);hiss(c,o,b,t,420,.8,.07,v*.6)},coin=(c,o,t,v,f=2350)=>{bell(c,o,t,f,.3,v);bell(c,o,t+.045,f*1.33,.42,v*.8)};
const SE={
 置く:(c,o,b,t)=>wood(c,o,b,t,520,.34),
 外す:(c,o,b,t)=>wood(c,o,b,t,330,.26),
 選ぶ:(c,o,b,t)=>hiss(c,o,b,t,2600,1.6,.05,.2),
 めくる:(c,o,b,t)=>{hiss(c,o,b,t,1700,.7,.13,.2,'bandpass',.04);hiss(c,o,b,t+.08,3400,1,.06,.12)},
 決定:(c,o,b,t)=>{drum(c,o,b,t,.5,110);wood(c,o,b,t+.012,240,.3)},
 入金:(c,o,b,t)=>[0,.09,.17].forEach((d,i)=>coin(c,o,t+d,.1-.015*i,2200+i*260)),
 出金:(c,o,b,t)=>{coin(c,o,t,.07,1500);tone(c,o,t+.12,294,.24,.16,247,'triangle');tone(c,o,t+.28,233,.36,.16,196,'triangle')},
 契約:(c,o,b,t)=>{drum(c,o,b,t,.34,130);[523,659,784].forEach((f,i)=>bell(c,o,t+.06+i*.07,f,.55,.11))},
 月:(c,o,b,t)=>{drum(c,o,b,t,.44,78);bell(c,o,t+.05,880,.9,.07)},
 幕:(c,o,b,t)=>{for(let i=0;i<9;i++)drum(c,o,b,t+i*(.17-i*.009),.12+i*.035,80);drum(c,o,b,t+1.28,.6,64);bell(c,o,t+1.28,392,1.6,.1)},
 知らせ:(c,o,b,t)=>{bell(c,o,t,587,.8,.12);bell(c,o,t+.16,784,1,.1)},
 成長:(c,o,b,t)=>[392,494,587,784,988].forEach((f,i)=>bell(c,o,t+i*.085,f,.6+i*.12,.1)),
 注意:(c,o,b,t)=>[0,.2].forEach(d=>{tone(c,o,t+d,220,.18,.2,208,'triangle');drum(c,o,b,t+d,.24,70)}),
 快挙:(c,o,b,t)=>{drum(c,o,b,t,.5,82);[[0,523],[.12,659],[.24,784],[.4,1047]].forEach(([d,f])=>{bell(c,o,t+d,f,d>.3?1.5:.4,.12);tone(c,o,t+d,f/2,d>.3?.9:.2,.09,0,'triangle')});drum(c,o,b,t+.4,.5,70)},
 優勝:(c,o,b,t)=>{[[0,392],[.16,392],[.32,392],[.48,523],[.8,466],[1.04,523],[1.04,659],[1.04,784]].forEach(([d,f])=>{bell(c,o,t+d,f,d>1?2:.5,.12);tone(c,o,t+d,f/2,d>1?1.4:.3,.1,0,'triangle')});[0,.48,1.04].forEach(d=>drum(c,o,b,t+d,.45,75))}};
const wake=()=>{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();const l=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.7;out.connect(l).connect(ctx.destination);buf=noise(ctx)}if(ctx.state==='suspended')ctx.resume().catch(()=>{})};
const se=(n,d=0)=>{if(!ctx||!se_()||!SE[n]||document.hidden)return;try{SE[n](ctx,out,buf,ctx.currentTime+.01+d)}catch(e){}};
// 曲：場面が変わったら、前の曲を小さくしながら入れ替える
const fade=(a,to,end)=>{clearInterval(a.f_);a.f_=setInterval(()=>{const v=a.volume+(to>a.volume?.02:-.02);if(Math.abs(to-a.volume)<=.021){a.volume=to;clearInterval(a.f_);if(end)end()}else a.volume=Math.max(0,Math.min(1,v))},50)};
const bgm=k=>{if(k)key=k;const f=bg_()&&ctx?曲[key]:'';if(cur&&cur.n===f)return;if(cur){const a=cur.a;fade(a,0,()=>a.pause());cur=null}if(!f)return;const a=new Audio(f);a.loop=true;a.volume=0;cur={n:f,a};a.play().then(()=>fade(a,.32),()=>{cur=null})};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(!cur)return;document.hidden?cur.a.pause():cur.a.play().catch(()=>{})});
return{曲,SE,noise,wake,se,bgm,on:()=>se_(),label:()=>names()[Math.min(mode,names().length-1)],next(){mode=(Math.min(mode,names().length-1)+1)%names().length;try{localStorage.setItem('gomaku-oto',mode)}catch(e){}wake();bgm();se('知らせ')}}})();
