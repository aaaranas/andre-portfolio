const Y='#ffd200',R='#e2301b',B='#1746a8',D='#0b2357',K='#141414',W='#fff6e0',O='#ff8a1c',P='#f7a8a0';
let sd=7;const rnd=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+r*(b-a)};
let defs='',gid=0;const F={};
// screenprint grain: a gradient turned into spatter of one ink
const ink=c=>{if(!F[c]){const id='g'+gid++;F[c]=id;defs+=`<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${gid}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.4 0 0 0 -1.2" result="m"/><feComposite in="SourceAlpha" in2="m" operator="arithmetic" k2="1" k3="1" k4="-1" result="a"/><feComponentTransfer in="a" result="b"><feFuncA type="linear" slope="7"/></feComponentTransfer><feFlood flood-color="${c}"/><feComposite in2="b" operator="in"/><feComposite in2="SourceAlpha" operator="in"/></filter>`}defs=defs.includes(`id="s${F[c].slice(1)}"`)?defs:defs+defs.match(new RegExp(`<filter id="${F[c]}".*?</filter>`))[0].replace(`id="${F[c]}"`,`id="s${F[c].slice(1)}"`).replace('k2="1"','k2="1.5"');return F[c]};
const grad=(x1,y1,x2,y2,a,b,mid)=>{const id='l'+gid++;defs+=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-opacity="${a}"/>${mid?`<stop offset="${mid[0]}" stop-opacity="${mid[1]}"/>`:''}<stop offset="1" stop-opacity="${b}"/></linearGradient>`;return id};
const shade=(d,c,g)=>`<g filter="url(#${ink(c)})"><path d="${d}" fill="url(#${grad(...g)})"/></g>`;
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const poly=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z',rect=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function ridge(x0,x1,base,amp,step,peaks=[]){const p=[];for(let x=x0;x<=x1;x+=step){let y=base-amp*(.45+.3*Math.sin(x/430+amp)+.18*Math.sin(x/171+2*amp)+.09*Math.sin(x/61));for(const[c,h,w]of peaks)y-=h*Math.exp(-(((x-c)/w)**2));p.push([x,y+rnd(-3,3)])}return p}
const hill=(p,b,c,s,o=.8)=>{const d=poly([...p,[p.at(-1)[0],b],[p[0][0],b]]),t=Math.min(...p.map(q=>q[1]));return fill(d,c)+shade(d,s,[0,t,0,b,0,o])};
// facets: light falls from the left, so right slopes take the dark ink
function facets(p,b,c){let s='';for(let i=2;i<p.length-3;i++){if(p[i][1]<p[i-1][1]&&p[i][1]<=p[i+1][1]){let j=i;while(j<p.length-1&&p[j+1][1]>=p[j][1]&&j-i<14)j++;const e=p[j],m=[(p[i][0]+e[0])/2-rnd(10,50),e[1]+(b-e[1])*rnd(.3,.75)];if(j-i>1)s+=fill(poly([...p.slice(i,j+1),m]),c)}}return s}
function frond(x,y,a,L,dr,c){const n=15,t=[],u=[];for(let i=0;i<=n;i++){const k=i/n;t.push([x+Math.cos(a)*L*k,y+Math.sin(a)*L*k+dr*L*k*k])}for(let i=n;i>0;i--){const k=i/n,q=t[i],z=t[i-1],l=L*.3*Math.sin(Math.PI*Math.min(1,k*.86+.1))+4,dx=Math.cos(a)>0?1:-1;u.push([q[0]+dx*l*.25+rnd(-2,2),q[1]+l*rnd(.82,1.1)],[(q[0]+z[0])/2,(q[1]+z[1])/2+L*.035])}return fill(poly([...t,...u]),c)}
function palm(x,y,h,lean,c=K,hi){const tx=x+lean,ty=y-h,w=h*.026;let s=fill(`M${x-w*1.7} ${y}Q${x+lean*.15-w} ${y-h*.55} ${tx-w*.7} ${ty}L${tx+w*.7} ${ty}Q${x+lean*.15+w*1.3} ${y-h*.5} ${x+w*1.9} ${y}Z`,c);const A=[-3.0,-2.55,-2.1,-1.6,-1.1,-.65,-.2,.25,-3.45];A.forEach((a,i)=>s+=frond(tx,ty,a+rnd(-.12,.12),h*rnd(.4,.52),rnd(.45,.75),hi&&i%3==1?hi:c));for(let i=0;i<4;i++)s+=`<circle cx="${tx-10+i*7}" cy="${ty+8+rnd(6)}" r="${h*.017}" fill="${hi||c}"/>`;return s}
function banca(x,y,k,sail,c=K){const q=(a,b)=>`${(x+a*k).toFixed(1)} ${(y+b*k).toFixed(1)}`;return fill(`M${q(4,-8)}L${q(4,-168)}Q${q(70,-90)} ${q(92,-22)}Z`,sail)+shade(`M${q(4,-8)}L${q(4,-168)}Q${q(70,-90)} ${q(92,-22)}Z`,R,[x+10*k,y,x+95*k,y,0,.9])+fill(`M${q(-6,-18)}L${q(-6,-140)}Q${q(-44,-70)} ${q(-58,-20)}Z`,W)+line(`M${q(0,0)}L${q(0,-178)}`,c,4*k)+line(`M${q(-60,-6)}Q${q(-85,-34)} ${q(-116,8)}M${q(50,-6)}Q${q(90,-34)} ${q(122,8)}`,c,4*k)+line(`M${q(-150,9)}L${q(-70,9)}M${q(80,9)}L${q(160,9)}`,W,5*k)+fill(`M${q(-128,-20)}Q${q(0,14)} ${q(136,-26)}Q${q(96,22)} ${q(0,20)}Q${q(-94,22)} ${q(-128,-20)}Z`,c)+line(`M${q(-104,-6)}Q${q(0,18)} ${q(108,-9)}`,R,4*k)}
function waves(x0,x1,y0,y1,c,n,lo=30,hi=170){let s='';for(let i=0;i<n;i++){const k=rnd()**1.5,y=y0+(y1-y0)*k,l=rnd(lo,hi)*(.4+k),x=rnd(x0,x1),t=2+k*9;s+=`M${x} ${y}q${l/2} ${-t} ${l} 0q${-l/2} ${-t*.2} ${-l} 0Z`}return fill(s,c)}
function block(x,y,w,h,c,s,win,o={}){let r=fill(rect(x,y,w,h),c)+fill(rect(x+w*.68,y,w*.32,h),s)+shade(rect(x,y,w*.68,h),s,[0,y,0,y+h,0,.75]);const n=Math.max(2,Math.floor(w/34)),st=o.st||38;for(let j=y+20;j<y+h-20;j+=st)for(let i=0;i<n;i++){if(rnd()<(o.skip||.18))continue;r+=fill(rect(x+11+i*(w-14)/n,j,(w-14)/n-11,st*.5),i/n>.62?(o.w2||win):win)}if(o.tank)r+=fill(rect(x+w*.2,y-34,w*.26,26)+rect(x+w*.22,y-8,5,8)+rect(x+w*.42,y-8,5,8),K);if(o.mast)r+=line(`M${x+w*.6} ${y}v-90M${x+w*.6-16} ${y-60}h32M${x+w*.6-10} ${y-78}h20`,K,4);return r}

// The first 27400 units were drawn before the rest. keep() lets a later part roll its own dice, so what came first never changes.
const OT=27400,OF=26200,TW=41400,FW=38400;const L={};
const keep=(seed,f)=>{const was=sd;sd=seed;const r=f();sd=was;return r};
const long=(x1,x2,base,amp,step,a,b=[])=>[...a,...keep(99,()=>ridge(a.at(-1)[0]+step,x2,base,amp,step,b))];
const text=(x,y,size,c,t,o='')=>`<text x="${x}" y="${y}" font-family="O" font-weight="900" font-size="${size}" fill="${c}" ${o}>${t}</text>`;
const wall=(x,y,w,h,c,sh,c2)=>fill(rect(x,y,w,h),c)+shade(rect(x,y,w,h),sh,[0,y,0,y+h,0,.85])+(c2?fill(rect(x+w-46,y,46,h),c2):'');
const cloud=(x,y,k,c,c2)=>{const d=`M${x-260*k} ${y+40*k}q${30*k}-${44*k} ${100*k}-${34*k}q${40*k}-${70*k} ${130*k}-${40*k}q${70*k}-${50*k} ${120*k} ${14*k}q${80*k}-${8*k} ${130*k} ${50*k}q${40*k} ${2*k} ${60*k} ${10*k}Z`;return fill(d,c)+shade(d,c2,[0,y-50*k,0,y+44*k,0,1])};
L.far=()=>{let s=fill(rect(0,0,9200,1000),Y);
 const T=[[9200,11800,Y,O],[11800,14600,O,P],[14600,18200,P,B],[18200,20800,B,D]];for(const[a,b,c,n]of T)s+=fill(rect(a-2,0,b-a+4,1000),c)+shade(rect(a-2,0,b-a+4,1000),n,[a,0,b-120,0,0,1]).replace(/url\(#g(\d+)\)/,'url(#s$1)');s+=fill(rect(20800,0,30000-20800,1000),D);
 for(const[a,b,c,n]of [[30000,31500,D,B],[31500,33000,B,P],[33000,34500,P,O],[34500,36000,O,Y]])s+=fill(rect(a-2,0,b-a+4,1000),c)+shade(rect(a-2,0,b-a+4,1000),n,[a,0,b-120,0,0,1]).replace(/url\(#g(\d+)\)/,'url(#s$1)');s+=fill(rect(36000,0,FW-36000,1000),Y);
 const G=(a,b,c,o)=>shade(rect(a,0,b-a,790),c,[0,180,0,745,0,o]);s+=G(0,9200,O,.95);
 // each hour hands its glow to the next one along the horizon
 for(let x=9200;x<FW;x+=0){const w=400,k=x>30000?[x<34500?R:O,x<34500?.1+.5*(x-30000)/4500:.95]:x<11800?[R,.35+.2*(x-9200)/2600]:x<17000?[R,.62]:x<21000?[R,.62-.42*(x-17000)/4000]:[B,.75];s+=G(x,Math.min(FW,x+w+1),k[0],k[1]);x+=w}
 s+=`<circle cx="1330" cy="430" r="330" fill="${R}"/>`+shade('M1000 430a330 330 0 0 0 660 0Z',Y,[0,470,0,760,0,.8]);
 for(const[x,y,k]of[[420,210,1],[2900,150,1.5],[4700,250,1.1],[6500,130,1.6],[8300,230,1.2]])s+=cloud(x,y,k,W,P);
 s+=cloud(10100,190,1.5,W,O)+cloud(12300,120,1.3,W,P)+cloud(13900,260,1.1,Y,O)+cloud(15600,130,1.7,O,R)+cloud(17600,230,1.2,P,B)+cloud(19300,150,1.2,D,B);
 let st='';for(let i=0;i<260;i++){const x=18400+(OF-18400)*(rnd()**.7),y=rnd(20,640),r=rnd(1.4,4.4);st+=`<circle cx="${x}" cy="${y}" r="${r}"/>`}s+=`<g fill="${W}">${st}</g>`;keep(5,()=>{let q='';for(let i=0;i<120;i++)q+=`<circle cx="${OF+4600*rnd()**1.4}" cy="${rnd(20,620)}" r="${rnd(1.4,4.4)}"/>`;s+=`<g fill="${W}">${q}</g>`});
 s+=`<circle cx="35330" cy="560" r="300" fill="${R}"/>`+shade('M35030 560a300 300 0 0 0 600 0Z',Y,[0,570,0,800,0,.9]);for(const[x,y,k,a,b]of[[32300,170,1.4,B,P],[33700,280,1.2,P,R],[34900,130,1.5,W,O],[36000,260,1.1,W,P],[37900,170,1.4,W,P]])s+=cloud(x,y,k,a,b);
 s+=`<circle cx="22330" cy="180" r="84" fill="${Y}"/>`+shade('M22246 180a84 84 0 0 0 168 0Z',O,[0,170,0,270,0,1]);
 let p=ridge(0,OF,740,170,24,[[2500,150,300],[4100,90,260],[6300,230,420],[8200,300,520],[9800,170,500],[12000,240,420],[14300,160,380],[17000,260,560],[21500,200,600],[24600,280,500]]);p=long(0,FW,740,170,24,p,[[27400,240,520],[30300,170,420],[32700,290,560],[34900,120,400]]);const dusk=(c,ink,a,b,o)=>{const A=c.filter(q=>q[0]<=29000),Z=c.filter(q=>q[0]>=28980);return shade(poly([...A,[A.at(-1)[0],1000],[0,1000]]),ink,[a,0,b,0,0,o])+shade(poly([...Z,[FW,1000],[Z[0][0],1000]]),ink,[30600,0,34400,0,o,0])};
 s+=hill(p,1000,P,R,.55)+facets(p.filter(q=>q[0]<=OF),800,R)+keep(3,()=>facets(p.filter(q=>q[0]>OF),800,R))+dusk(p,B,13500,20500,1.15);
 p=ridge(0,OF,800,120,22,[[5600,90,300],[7400,210,380],[8900,250,360],[11200,150,420],[13400,190,380],[16000,120,400],[20000,170,500],[23200,200,460],[25600,160,420]]);p=long(0,FW,800,120,22,p,[[28600,200,440],[31800,150,420],[34000,190,440]]);s+=hill(p,1000,B,D,.7)+facets(p.filter(q=>q[0]<=OF),860,D)+keep(4,()=>facets(p.filter(q=>q[0]>OF),860,D))+dusk(p,K,15000,22000,.85);return s};
const lit=(x,y,w,h,nx,ny,c=Y,sk=.3)=>{let q='';for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)if(rnd()>sk)q+=fill(rect(x+i*w/nx+w/nx*.18,y+j*h/ny+h/ny*.2,w/nx*.64,h/ny*.58),rnd()<.8?c:O);return q};
const person=(x,f,h,c=K,um)=>fill(`M${x-h*.11} ${f}L${x-h*.1} ${f-h*.46}Q${x-h*.17} ${f-h*.86} ${x-h*.05} ${f-h*.87}L${x+h*.06} ${f-h*.87}Q${x+h*.18} ${f-h*.85} ${x+h*.11} ${f-h*.46}L${x+h*.14} ${f}H${x+h*.05}L${x} ${f-h*.4}L${x-h*.03} ${f}Z`,c)+`<ellipse cx="${x+h*.01}" cy="${f-h*.94}" rx="${h*.068}" ry="${h*.08}" fill="${c}"/>`+(um?fill(`M${x-h*.36} ${f-h}Q${x-h*.28} ${f-h*1.36} ${x} ${f-h*1.38}Q${x+h*.32} ${f-h*1.34} ${x+h*.38} ${f-h*.99}Q${x+h*.2} ${f-h*1.08} ${x} ${f-h}Q${x-h*.2} ${f-h*1.08} ${x-h*.36} ${f-h}Z`,um):'');
L.near=()=>{let s='';const sea=y=>{const t=[];for(let x=0;x<=7300;x+=40)t.push([x,y+5*Math.sin(x/90)+rnd(-2,2)]);return poly([...t,[7300,1000],[0,1000]])};
 let d=sea(772);s+=fill(d,B)+shade(d,D,[0,790,0,1000,0,1]);s+=waves(0,7000,785,900,Y,95,40,240)+waves(700,2000,785,960,R,46,60,260);
 // the bridge to Cordova: two pylons, each with a cross at the top
 const deck=x=>712-52*Math.exp(-(((x-3350)/900)**2));
 for(const t of[2830,3870]){let c='';for(let i=1;i<=13;i++)for(const g of[-1,1])c+=`M${t} ${150+i*17}L${t+g*(38+i*36)} ${deck(t+g*(38+i*36))}`;s+=line(c,W,3.6)}
 let dk=[],du=[];for(let x=1750;x<=4950;x+=50){dk.push([x,deck(x)]);du.unshift([x,deck(x)+24])}
 for(let x=1800;x<4950;x+=150)if(Math.abs(x-3350)>560)s+=fill(rect(x-10,deck(x)+10,20,130),W)+fill(rect(x+2,deck(x)+10,8,130),B);
 for(const t of[2830,3870]){const a=`M${t-62} 800L${t-34} ${deck(t)}L${t-13} 130L${t+13} 130L${t+34} ${deck(t)}L${t+62} 800H${t+36}L${t+17} ${deck(t)+20}L${t} 330L${t-17} ${deck(t)+20}L${t-36} 800Z`;s+=fill(a,W)+fill(`M${t+3} 130H${t+13}L${t+34} ${deck(t)}L${t+62} 800H${t+44}L${t+24} ${deck(t)}Z`,B)+fill(rect(t-7,66,14,70)+rect(t-27,84,54,13),W)+fill(rect(t-86,786,172,28),W)+fill(rect(t+14,786,72,28),P)}
 s+=fill(poly([...dk,...du]),W)+fill(poly([...dk.map(q=>[q[0],q[1]+15]),...du]),R);
 // traffic on the deck
 for(const[x,c]of[[2150,R],[2420,Y],[3130,R],[3390,Y],[4280,W],[4560,Y]])s+=fill(rect(x,deck(x)-27,64,25)+rect(x+64,deck(x)-15,17,13),c)+fill(rect(x+6,deck(x)-22,50,9),K)+`<circle cx="${x+14}" cy="${deck(x)-2}" r="6"/><circle cx="${x+66}" cy="${deck(x)-2}" r="6"/>`;
 s+=banca(620,858,1.35,Y)+banca(1610,815,.7,W)+banca(2380,900,1.1,W)+banca(3480,880,.95,Y);
 // inter-island ferry
 s+=fill('M4030 850H4720L4680 912H4090Z',R)+fill('M4030 850H4720L4711 864H4043Z',W)+fill(rect(4120,806,500,44)+rect(4150,766,400,40)+rect(4170,734,150,32),W)+fill(rect(4390,712,76,54),Y)+fill(rect(4390,712,76,14),K);for(let x=4140;x<4600;x+=34)s+=fill(rect(x,820,20,13)+(x<4530&&x>4155?rect(x,780,20,12):''),D);s+=shade('M4030 850H4720L4680 912H4090Z','#8f140c',[0,860,0,915,0,.9])+fill('M3960 916q60-14 130-4h590q60-6 110 6Z',W);
 // port cranes, then the city climbing to the hills
 for(const x of[5080,5330]){s+=line(`M${x} 820L${x+34} 610M${x+120} 820L${x+86} 610M${x-150} 620H${x+240}M${x+60} 610V520L${x-140} 616M${x+60} 520L${x+230} 616M${x+17} 715H${x+103}`,R,11)+fill(rect(x+70,622,40,30),R)}
 for(let i=0;i<30;i++)s+=fill(rect(4990+(i%10)*62,840-Math.floor(i/10)*27,58,24),[R,Y,W,B,O][Math.floor(rnd(5))]);
 s+=fill('M4960 864H7400V1000H4960Z',K);
 const C=[[W,B],[R,'#8f140c'],[Y,O],[P,R],[B,D]];let x=5620,i=0;while(x<7150){const w=rnd(92,170),h=rnd(110,250)+(i%5==2?90:0),c=C[[0,1,2,0,3,4,2,1,0,3][i%10]];s+=block(x,868-h,w,h,c[0],c[1],c[0]==B?Y:K,{w2:c[0]==B?O:D,tank:i%3==1,mast:i%4==2});x+=w+rnd(-14,6);i++}
 x=5600;while(x<7250){const w=rnd(60,120),h=rnd(36,74);s+=fill(poly([[x-8,900-h],[x+w*.3,900-h-26],[x+w+8,900-h]]),[R,W,O,B][i++%4])+fill(rect(x,900-h,w,h),[W,Y,P][i%3])+fill(rect(x+w*.4,924-h,w*.24,h),K);x+=w+4}
 for(let q=5700;q<7300;q+=330)s+=fill(rect(q,560,11,400),K)+line(`M${q-34} 590h80M${q-26} 614h64`,K,8);
 for(const y of[590,600,614,628]){let w='';for(let q=5700;q<7000;q+=330)w+=`M${q+6} ${y}q165 ${rnd(40,76)} 330 0`;s+=line(w,K,3.4)}
 // the south: fields, a stone tower, coconuts
 let h=ridge(6950,OT,880,90,20,[[7500,60,200],[8500,90,300]]);h=long(0,TW,880,90,20,h);h[0][1]=900;s+=hill(h,1000,O,R,.9)+facets(h.filter(q=>q[0]<=OT),960,R)+keep(6,()=>facets(h.filter(q=>q[0]>OT),960,R));
 s+=fill(rect(8080,560,120,300),W)+fill(rect(8156,560,44,300),B)+shade(rect(8080,560,76,300),O,[0,600,0,860,0,.8])+fill('M8066 562L8140 486L8214 562Z',R)+fill('M8110 700v-46a19 19 0 0 1 38 0v46ZM8118 620v-26a13 13 0 0 1 26 0v26Z',K)+line('M8140 486v-46M8126 456h28',K,6)+fill(rect(8070,694,140,9)+rect(8070,630,140,7),W);
 h=ridge(7050,OT,950,70,20);h=long(0,TW,950,70,20,h);h[0][1]=980;s+=hill(h,1000,B,D,.9)+facets(h.filter(q=>q[0]<=OT),1000,D)+keep(8,()=>facets(h.filter(q=>q[0]>OT),1000,D));
 for(const[a,b,c,l]of[[7420,930,430,60],[7620,950,330,-50],[7880,935,280,40],[8480,940,500,-90],[8700,950,390,70],[9050,940,560,80],[9270,960,430,-70],[9480,950,620,-60]])s+=palm(a,b,c,l,K,B);
 s+=fill(`M0 1000V975Q2400 965 4960 972T9600 972L${TW} 972V1000Z`,K);
 // evening falls on the ground as well
 s+=shade(rect(9000,868,24000,132),D,[11500,0,19500,0,0,.95])+shade(rect(32990,868,4000,132),D,[33400,0,36800,0,.95,0]);
 for(const[a,b,c,l]of[[9900,930,470,60],[10180,950,610,-70],[12420,940,520,50],[12640,950,380,-40]])s+=palm(a,b,c,l,K,B);
 // cane rows under the billboard
 for(let i=0;i<150;i++){const x=9700+i*21+rnd(10),h=rnd(50,110);s+=fill(`M${x} 975Q${x+4} ${975-h*.6} ${x-20+rnd(40)} ${975-h}Q${x+15} ${975-h*.6} ${x+11} 975Z`,i%4?K:i%8?R:O)}
 // 1 the billboard
 s+=fill(rect(10780,770,34,220)+rect(11330,770,34,220)+rect(11900,770,34,220),K)+line('M10797 960L11340 790M11917 960L11350 790',K,12)+fill(rect(10628,88,1486,704),K)+fill(rect(10628,792,1486,16),W)+fill(rect(10628,808,1486,8),R);
 for(let i=0;i<5;i++)s+=line(`M${10780+i*296} 90v-34h26`,K,8)+fill(`M${10796+i*296} 50h40l8 22h-56Z`,Y);
 // 2 a hand-painted wall at the edge of town
 s+=block(12760,560,240,420,P,R,K,{w2:D,tank:1})+wall(13010,60,1900,930,W,P)+fill('M12985 34H14935V76H12985Z',R)+fill(rect(12985,76,1950,12),'#8f140c');
 s+=fill(rect(13070,836,420,150),R);for(let i=0;i<9;i++)s+=fill(rect(13070,846+i*15,420,6),'#8f140c');s+=fill(rect(13560,836,560,150),K)+fill(rect(13580,856,520,110),Y)+shade(rect(13580,856,520,110),O,[0,856,0,966,0,1])+fill(rect(13540,812,600,34),B);for(let i=0;i<10;i++)s+=fill(rect(13540+i*60,812,30,34),W);
 s+=person(13680,972,112)+person(13750,972,98)+person(14010,972,106)+fill(rect(14190,850,130,136),B)+fill(rect(14400,860,420,70),D)+fill(rect(13310,140,1238,660),K);
 s+=line('M13290 60v-60M14640 60v-70M14610 20h60M14616 0h48',K,6)+fill(rect(13700,-20,170,58),K);
 s+=block(14935,430,300,560,B,D,Y,{w2:O,mast:1})+block(15235,600,240,390,R,'#8f140c',Y,{w2:O,tank:1})+block(15470,520,170,470,D,K,Y,{w2:O});
 // 3 the terminal
 s+=wall(15640,120,3420,870,D,K)+fill('M15560 122L15700 40H19000L19140 122Z',Y)+shade('M15560 122L15700 40H19000L19140 122Z',O,[0,40,0,122,0,1])+fill(rect(15560,122,3580,16),K);for(let i=0;i<24;i++)s+=line(`M${15740+i*140} 42l${(i-12)*6} 78`,O,5);
 s+=fill(rect(15884,186,1175,628),K)+fill(rect(17234,144,1570,712),K);
 s+=fill(rect(15640,870,3420,120),O)+shade(rect(15640,870,3420,120),Y,[0,870,0,990,1,0]);for(let i=0;i<13;i++)s+=fill(rect(15640+i*281,820,24,170),K);
 for(let i=0;i<34;i++){const x=15720+i*96+rnd(60);s+=person(x,980,rnd(78,112),i%7==3?R:i%5==2?B:K)}
 // 4 down Colon Street
 s+=wall(19150,40,360,950,K,K)+lit(19180,80,310,560,4,8)+fill(rect(19150,690,360,60),R)+fill(rect(19150,750,360,240),O)+shade(rect(19150,750,360,240),R,[0,750,0,990,0,1])+person(19250,985,150,K,B)+person(19400,985,140);
 s+=`<svg x="19500" y="0" width="1700" height="1000" viewBox="0 0 1700 1000">${colon()}</svg>`;
 s+=wall(21190,40,330,950,K,K)+lit(21220,80,280,560,4,8)+fill(rect(21190,690,330,60),Y)+fill(rect(21190,750,330,240),R)+shade(rect(21190,750,330,240),O,[0,750,0,990,0,1])+person(21290,985,150)+person(21430,985,144,K,W);
 // 5 the school
 for(const[a,b,c,l]of[[21640,950,520,-40],[21740,960,400,50]])s+=palm(a,b,c,l,K,D);
 s+=wall(21850,96,1860,894,B,D)+fill('M21800 98L22780 -40L23760 98Z',R)+shade('M21800 98L22780 -40L23760 98Z',K,[0,0,0,98,0,.6])+fill(rect(21800,98,1960,16),W)+`<circle cx="22780" cy="46" r="30" fill="${Y}"/>`;
 s+=fill(rect(22134,154,1291,672),K);for(const x of[21900,23470])s+=lit(x,170,210,480,2,4,Y,.1);s+=lit(21900,700,210,120,2,1,Y,0)+lit(23470,700,210,120,2,1,Y,0);
 s+=fill(rect(21850,850,1860,140),K)+lit(21880,862,1800,110,18,1,Y,.12);for(let i=0;i<12;i++)s+=person(21960+i*150+rnd(60),985,rnd(82,108),i%4==1?R:K);s+=fill(rect(21800,836,1960,16),W);
 s+=line('M21780 990V300',W,8)+fill('M21776 304H21640V350H21776Z',B)+fill('M21776 350H21640V392H21776Z',R)+fill('M21776 304L21716 348L21776 392Z',W);
 // 6 the court under its lights
 for(const x of[24420,26330]){const g=x<25000?1:-1;s+=`<g opacity=".95">${shade(`M${x-90} 90L${x+90} 90L${x+g*980+260} 980H${x+g*300-260}Z`,Y,[x,90,x+g*560,980,.62,0])}</g>`+line(`M${x-30} 980L${x-9} 110M${x+30} 980L${x+9} 110M${x-24} 760L${x+18} 560M${x+22} 560L${x-14} 380M${x-16} 380L${x+10} 220`,K,10)+fill(rect(x-110,40,220,104),K);for(let i=0;i<8;i++)s+=`<circle cx="${x-78+(i%4)*52}" cy="${68+(i>3?48:0)}" r="19" fill="${W}"/>`}
 s+=fill(rect(24900,780,40,210)+rect(25820,780,40,210),K)+fill(rect(24728,98,1304,684),K)+fill(rect(24728,782,1304,14),R);for(let i=0;i<22;i++)s+=`<circle cx="${24760+i*59}" cy="98" r="9" fill="${i%2?Y:W}"/>`;
 s+=fill(rect(24180,900,2500,90),R)+shade(rect(24180,900,2500,90),O,[0,900,0,990,1,0]);
 for(let r=0;r<2;r++)for(let i=0;i<60;i++){const x=24190+i*42+rnd(26),y=948+r*34+rnd(8);s+=fill(`M${x-26} 1000Q${x-24} ${y-28} ${x} ${y-30}Q${x+24} ${y-28} ${x+26} 1000Z`,r?K:[D,B,K][i%3])+`<circle cx="${x}" cy="${y-42}" r="14" fill="${r?K:D}"/>`+(rnd()<.2?line(`M${x+18} ${y-20}l${rnd(8,18)}-${rnd(44,64)}`,r?K:D,9):'')}
 for(const[a,b,c,l]of[[24060,960,560,-50],[26620,960,520,40],[26900,950,680,-60],[27180,960,470,60]])s+=palm(a,b,c,l,K,D);
 s+=keep(21,morning);
 s+=fill(rect(9000,972,TW-9000,28),K);return s};
// past midnight and round to the next sunrise
const morning=()=>{let s='';const G='#8f140c';
 // 7 the comfort room behind the market
 s+=fill('M27440 610H27990L28030 690H27400Z',R);for(let i=0;i<8;i+=2)s+=fill(poly([[27440+i*69,610],[27509+i*69,610],[27478+i*79,690],[27400+i*79,690]]),W);
 s+=fill(rect(27425,690,14,300)+rect(27990,690,14,300)+rect(27425,850,580,140),K);
 for(let i=0;i<7;i++)for(let j=0;j<4;j++)s+=`<circle cx="${27470+i*78+(j%2)*26}" cy="${846-Math.floor(j/2)*24}" r="21" fill="${[Y,O,R,Y,'#f7a8a0',O,R][i]}"/>`;
 s+=line('M27715 690v36',K,4)+`<circle cx="27715" cy="742" r="20" fill="${Y}"/>`+person(27620,850,120,K)+person(27860,985,140,K,Y);
 s+=wall(28060,110,2000,880,W,P);{let t='';for(let x=28130;x<30060;x+=70)t+=`M${x} 110V990`;for(let y=180;y<990;y+=70)t+=`M28060 ${y}H30060`;s+=line(t,P,3)}
 s+=fill(rect(28010,78,2100,36),B)+fill(rect(28010,114,2100,9),K)+fill(rect(29690,-60,230,138),B)+shade(rect(29690,-60,230,138),D,[29690,0,29920,0,0,1])+fill(rect(29670,-70,270,16),K);
 s+=text(28092,330,150,R,'CR')+fill(rect(28098,360,190,12),R)+fill('M28110 430h110v-34l70 60-70 60v-34h-110Z',B);
 s+=fill(rect(28334,166,1452,668),K)+fill(rect(28060,850,1740,30),B)+fill(rect(28060,880,1740,110),D);
 for(let i=0;i<4;i++){const x=28230+i*380;s+=fill(`M${x} 842h150q-6 54-75 54t-75-54Z`,W)+line(`M${x+75} 842v-26h24`,K,9)}
 s+=fill(rect(29830,300,190,690),K)+fill(rect(29846,316,158,674),Y)+shade(rect(29846,316,158,674),O,[0,316,0,990,0,1])+person(29925,988,250,K)+fill(rect(29840,190,170,86),B)+text(29860,254,60,W,'5.00','textLength="130"');
 s+=person(28160,985,150,K)+person(28760,988,140,K,R)+person(29560,985,150,K)+fill('M29640 990l-14-110h120l-14 110Z',R)+fill(rect(29620,872,132,14),W);
 // 8 the office towers where the phones never stop
 s+=block(30300,170,300,820,B,D,Y,{w2:O,mast:1,skip:.3})+block(30600,330,260,660,D,K,Y,{w2:O,skip:.35})+block(32560,250,280,740,D,K,Y,{w2:O,tank:1,skip:.35})+block(32830,120,250,870,B,D,Y,{w2:O,mast:1,skip:.3});
 s+=wall(30830,60,1760,930,D,K)+fill(rect(30800,40,1820,24),W)+fill(rect(30934,126,1552,708),K);
 for(let i=0;i<4;i++)s+=line(`M${31000+i*460} 40v-60`,K,8)+`<circle cx="${31000+i*460}" cy="-10" r="12" fill="${R}"/>`;
 s+=lit(30850,856,1720,130,22,1,Y,.12);for(let i=0;i<9;i++)s+=person(30900+i*190+rnd(80),986,rnd(92,116),i%4==2?R:K);
 for(const[x,c]of[[30420,R],[32700,Y]])s+=fill(`M${x-110} 800Q${x} 720 ${x+110} 800Z`,c)+line(`M${x} 750V990`,K,7)+fill(rect(x-80,880,160,110),K)+fill(rect(x-66,894,132,34),c==R?Y:R)+person(x+115,988,118);
 // 9 the coast road, under the big blue sign
 {const t=[];for(let x=33180;x<=36000;x+=40)t.push([x,800+4*Math.sin(x/80)]);const d=poly([...t,[36000,1000],[33180,1000]]);s+=fill(d,B)+shade(d,D,[33180,0,35600,0,1,.2])+waves(33250,35900,812,905,Y,60,40,220)+waves(34200,35900,812,905,P,40,40,200)}
 s+=banca(33480,850,.8,W)+banca(35650,846,.95,Y);
 s+=fill(rect(33100,905,2950,85),K)+fill(rect(33100,896,2950,14),W);for(let x=33160;x<36000;x+=120)s+=fill(rect(x,896,60,14),R);
 for(const x of[33930,35330])s+=fill(rect(x,20,40,970),K)+line(`M${x+20} 800l-90 188M${x+20} 800l90 188`,K,12);
 s+=line('M33930 40H35370M33930 112H35370M33950 112l120-72 120 72 120-72 120 72 120-72 120 72 120-72 120 72 120-72 120 72 120-72 120 72 100-72',K,10)+fill(rect(33880,132,1540,676),K);
 for(const[x,t]of[[33620,4],[35720,5]])s+=fill(`M${x-46} 990V850q0-46 46-46t46 46V990Z`,Y)+fill(`M${x-46} 990V930h92v60Z`,W)+text(x-30,884,34,K,'KM')+text(x-12,972,48,K,t);
 // 10 the print shop, first to open
 s+=block(36080,420,220,570,P,R,K,{w2:D,skip:.4})+block(38010,360,230,630,R,G,Y,{w2:O,tank:1,skip:.4});
 s+=wall(36200,70,1880,920,Y,O)+fill(rect(36150,30,1980,126),R)+shade(rect(36150,30,1980,126),G,[0,60,0,156,0,.9])+text(36420,122,92,W,'PRINT  SCAN  LAMINATE','textLength="1420"');
 s+=fill(rect(36434,176,1382,662),K);
 {let q='';for(let y=190;y<700;y+=22)q+=`M36226 ${y}h180M37846 ${y}h206`;s+=fill(rect(36226,178,180,560)+rect(37846,178,206,560),W)+line(q,O,5)+fill(rect(36220,738,192,14)+rect(37840,738,218,14),K)}
 s+=fill(rect(36200,856,1880,24),W)+fill(rect(36200,880,1880,110),R)+shade(rect(36200,880,1880,110),G,[0,880,0,990,0,1]);
 for(let i=0;i<9;i++)s+=fill(rect(36240+i*196,844-i%3*7,96,14+i%3*7),[W,B,Y][i%3])+fill(rect(36250+i*196,838-i%3*7,80,8),i%2?R:K);s+=person(36330,988,150,B)+person(37960,988,146,K,Y);
 // 11 the pier, at sunrise
 {const t=[];for(let x=38300;x<=TW;x+=40)t.push([x,770+4*Math.sin(x/80)]);const d=poly([...t,[TW,1000],[38300,1000]]);s+=fill(d,B)+shade(d,D,[0,800,0,1000,0,1])+waves(38300,TW,782,930,Y,90,40,240)+waves(39700,41100,782,930,R,60,50,240)}
 s+=banca(38700,846,1.25,R)+banca(41020,830,1.1,W);
 s+=fill(rect(38250,905,TW-38250,22),W)+fill(rect(38250,927,TW-38250,14),R);for(let x=38300;x<TW;x+=190)s+=fill(rect(x,935,26,65),K);
 for(const x of[39330,40400])s+=fill(rect(x,790,34,200),K);s+=fill(rect(39224,146,1352,678),K)+fill(rect(39224,824,1352,14),R)+fill('M39180 146L39320 60H40480L40620 146Z',R)+shade('M39180 146L39320 60H40480L40620 146Z',G,[0,60,0,146,0,1])+fill(rect(39180,146,1440,14),W);
 for(const x of[38560,39120,40760,41180])s+=line(`M${x} 905V640h46`,K,9)+fill(`M${x+30} 640h44l8 22h-60Z`,Y);
 s+=person(39140,905,120,K)+person(40680,905,128,K,Y)+person(40830,905,112,B)+fill(rect(38930,868,110,37)+rect(38946,836,70,32),O)+line('M38930 886h110',K,4);
 return s};

const colon=()=>{let s='';const vx=850,vy=600;
 const side=(g)=>{let q='';const E=[[0,-60,K,'PAWNSHOP',Y],[.3,60,D,'BAKERY',R],[.5,-20,K,'SHOES',W],[.66,90,B,'HOTEL',Y],[.79,60,K,'',R]];E.forEach(([a,t,c,txt,sc],i)=>{const n=i<4?E[i+1][0]:.9,X=k=>g<0?vx*k*.86:1700-vx*k*.86,Yt=(k,y)=>y+(vy-y)*k,x0=X(a),x1=X(n);q+=fill(poly([[x0,Yt(a,t)],[x1,Yt(n,t)],[x1,Yt(n,780)],[x0,Yt(a,830)]]),c);
  for(let r=0;r<7;r++)for(let m=0;m<4;m++){if(rnd()<.35)continue;const k0=a+(n-a)*(m+.2)/4,k1=a+(n-a)*(m+.78)/4,y=t+70+r*78;if(y>500)continue;q+=fill(poly([[X(k0),Yt(k0,y)],[X(k1),Yt(k1,y)],[X(k1),Yt(k1,y+44)],[X(k0),Yt(k0,y+44)]]),rnd()<.72?Y:rnd()<.5?O:P)}
  q+=fill(poly([[x0,Yt(a,640)],[x1,Yt(n,640)],[x1,Yt(n,790)],[x0,Yt(a,820)]]),i%2?O:Y)+shade(poly([[x0,Yt(a,640)],[x1,Yt(n,640)],[x1,Yt(n,790)],[x0,Yt(a,820)]]),R,[0,640,0,800,0,1]);
  for(let m=0;m<2;m++){const k=a+(n-a)*(m*.95+rnd(.35,.75))/2,z=1-k,X0=X(k)+rnd(-8,8)*z,f=Yt(k,832),t=(u,v)=>`${(X0+u*z).toFixed(1)} ${(f+v*z).toFixed(1)}`,um=[R,B,W,D,B][Math.floor(rnd(5))];q+=fill(`M${t(-15,0)}L${t(-13,-60)}Q${t(-24,-118)} ${t(-6,-130)}L${t(8,-130)}Q${t(24,-116)} ${t(15,-60)}L${t(19,0)}H${X0+7*z}L${t(1,-54)}L${t(-5,0)}Z`,K)+fill(`M${t(-62,-138)}Q${t(-50,-196)} ${t(4,-200)}Q${t(58,-194)} ${t(68,-134)}Q${t(46,-150)} ${t(25,-137)}Q${t(3,-152)} ${t(-19,-138)}Q${t(-40,-152)} ${t(-62,-138)}Z`,um)+fill(`M${t(4,-200)}Q${t(58,-194)} ${t(68,-134)}Q${t(46,-150)} ${t(25,-137)}Q${t(24,-180)} ${t(4,-200)}Z`,um==B?D:K==um?R:um==R?'#8f140c':O)}
  q+=fill(poly([[x0,Yt(a,590)],[x1,Yt(n,590)],[x1,Yt(n,655)],[x0,Yt(a,660)]]),sc);
  if(txt&&i<4){const w=Math.abs(x1-x0),xm=g<0?x0+6:x1+6,sl=(Yt(n,622)-Yt(a,622))/(x1-x0)*1;q+=`<text transform="matrix(1 ${sl} 0 1 ${xm+4} ${(g<0?Yt(a,644):Yt(n,644))+1})" font-family="O" font-weight="900" font-size="${44*(1-n*.72)}" textLength="${w-20}" lengthAdjust="spacingAndGlyphs" fill="${sc==R?W:K}">${txt}</text>`}});return q};
 s+=fill(poly([[0,820],[770,640],[930,640],[1700,820],[1700,1000],[0,1000]]),K)+shade(poly([[0,820],[770,640],[930,640],[1700,820],[1700,1000],[0,1000]]),B,[0,640,0,1000,.9,.25]);
 s+=side(-1)+side(1);
 // light standing in the wet road
 for(let i=0;i<120;i++){const x=rnd(0,1700),k=Math.abs(x-850)/850,y=690+k*110+rnd(20,150),w=rnd(20,110);s+=fill(`M${x} ${y}q${w/2} -5 ${w} 0q${-w/2} 6 ${-w} 0Z`,[Y,O,R,Y,B][Math.floor(rnd(5))])}
 let w='';for(let i=0;i<13;i++)w+=`M${rnd(-60,160)} ${rnd(40,330)}Q${rnd(600,1050)} ${rnd(330,520)} ${rnd(1560,1760)} ${rnd(20,320)}`;s+=line(w,K,4);
 // the jeepney, head on
 const j=850;for(const g of[-1,1]){s+=shade(poly([[j+g*176,800],[j+g*230,800],[j+g*330,1000],[j+g*110,1000]]),Y,[0,800,0,1000,1,.3])}
 s+=fill(rect(j-215,820,82,120)+rect(j+133,820,82,120),K)+fill(`M${j-200} 420Q${j} 372 ${j+200} 420L${j+214} 700H${j-214}Z`,R)+fill(rect(j-210,408,420,72),Y)+shade(rect(j-210,408,420,72),O,[j-210,0,j+210,0,0,1])+`<text x="${j}" y="462" text-anchor="middle" font-family="O" font-weight="900" font-size="58" textLength="350" fill="${K}">COLON 12K</text>`;
 s+=fill(`M${j-178} 500H${j-8}V636H${j-188}ZM${j+8} 500H${j+178}L${j+188} 636H${j+8}Z`,D)+fill(`M${j-150} 500h60l-50 136h-40ZM${j+60} 500h34l-50 136h-30Z`,B);for(let i=0;i<9;i++)s+=fill(`M${j-180+i*42} 498h30l-15 30Z`,[Y,W,R][i%3]);
 s+=`<circle cx="${j+92}" cy="588" r="27"/>`+fill(`M${j+46} 636q6-40 46-40t46 40Z`,K);
 s+=fill(`M${j-226} 640H${j+226}V838Q${j} 868 ${j-226} 838Z`,W)+shade(`M${j-226} 640H${j+226}V838Q${j} 868 ${j-226} 838Z`,B,[0,690,0,850,0,.95])+fill(`M${j-108} 664H${j+108}L${j+92} 826H${j-92}Z`,K);for(let i=0;i<9;i++)s+=fill(rect(j-92+i*21,680,9,132),W);
 s+=fill(`M${j} 676l12 30 32 2-25 20 9 32-28-18-28 18 9-32-25-20 32-2Z`,R);
 for(const g of[-1,1])s+=`<circle cx="${j+g*165}" cy="742" r="49" fill="${K}"/><circle cx="${j+g*165}" cy="742" r="40" fill="${Y}"/><circle cx="${j+g*165}" cy="742" r="22" fill="${W}"/>`+fill(rect(j+g*165-34,668,68,16),R)+line(`M${j+g*214} 610h${g*40}`,W,7)+fill(rect(j+g*262-17,572,34,60),W);
 s+=fill(rect(j-244,842,488,36),W)+fill(rect(j-244,862,488,16),B)+fill(rect(j-66,832,132,40),Y)+`<text x="${j}" y="862" text-anchor="middle" font-family="O" font-weight="900" font-size="30" fill="${K}">ANDRE</text>`;
 for(const g of[-1,1])s+=line(`M${j+g*120} 640q0-30 ${g*18}-40`,W,6)+fill(`M${j+g*138} 604l${g*14}-30 ${g*22} 4 ${g*6} 16-${0} 6 ${-g*14} 0 ${-g*6} 22Z`,W);
 return s};
// what stands between the road and everything else
const pole=(x,h=640)=>fill(rect(x,1000-h,15,h),K)+line(`M${x-44} ${1036-h}h104M${x-32} ${1066-h}h80`,K,9);
const wire=(a,b,y)=>{let w='';for(const d of[0,8,30,38])w+=`M${a+8} ${y+d}Q${(a+b)/2} ${y+d+rnd(46,80)} ${b+8} ${y+d}`;return line(w,K,3.6)};
L.front=()=>{let s=palm(-10,1000,820,150,K,D);
 s+=palm(10560,1000,430,-40,K,D)+palm(12480,1000,860,-50,K,B);
 const ps=[12880,14960,15600,19090];ps.forEach((x,i)=>{s+=pole(x,960);if(i)s+=wire(ps[i-1],x,i==1?-60:i==3?-70:80)});
 s+=palm(21560,1000,820,40,K,D)+palm(23960,1000,900,60,K,D)+palm(26560,1000,820,-60,K,D)+palm(27250,1000,900,-80,K,D);
 s+=keep(31,()=>palm(30235,1000,760,50,K,D)+palm(33180,1000,800,-60,K,D)+palm(35860,1000,900,50,K,B)+palm(38330,1000,820,60,K,B)+palm(41280,1000,900,-90,K,D));
 {const q=[30230,33120];q.forEach(x=>s+=pole(x,960));s+=keep(32,()=>wire(27330,30230,90)+wire(30230,33120,70))}
 let g='';for(let i=0;i<420;i++){const x=9500+i*8.2,h=rnd(10,34)*(x<12700?1:0);if(h)g+=`M${x} 1000l${rnd(-8,8)}-${h} 7 ${h}Z`}s+=fill(g,K);return s};
L.jeep=()=>{let s='';const b='M22 172V84Q22 62 46 60H316L346 112H350V172Z';
 s+=fill('M40 62L50 34H304L318 62Z',R)+fill('M26 36Q30 22 48 22H316Q328 24 330 36Z',Y)+line('M60 14H250M80 14v10M150 14v10M230 14v10',W,6)+fill(rect(96,2,60,14),B)+fill(rect(166,4,44,12),O);
 s+=fill(b,R)+fill('M22 118H350V136H22Z',Y)+fill('M22 136H350V143H22Z',W)+shade('M22 143H350V172H22Z',K,[0,140,0,176,0,.8]);
 for(let i=0;i<5;i++)s+=fill(rect(44+i*47,68,38,42),D)+`<circle cx="${64+i*47}" cy="90" r="10" fill="${K}"/><path d="M${47+i*47} 110q17-20 34 0Z" fill="${[B,O,P,Y,B][i]}"/>`;
 s+=fill('M283 68H312L336 110H283Z',D)+`<circle cx="304" cy="90" r="10" fill="${K}"/>`+fill('M287 110q17-20 34 0Z',W);
 const h='M346 110H424Q444 112 446 134V172H346Z';s+=fill(h,W)+shade(h,B,[0,118,0,176,0,1])+fill('M352 122H410V128H352ZM352 136H410V142H352Z',B)+fill(rect(440,130,12,34),K)+line('M356 110l12-26M392 108l6-14',W,5)+fill('M362 88h22v-12h-22Z',W)+fill('M394 96l14-14 8 4-6 12Z',Y);
 s+=`<circle cx="438" cy="128" r="12" fill="${Y}"/><circle cx="438" cy="128" r="6" fill="${W}"/>`+fill(rect(12,164,450,12),W)+fill(rect(14,92,9,24),O);
 for(const x of[104,392])s+=fill(`M${x-50} 176a50 50 0 0 1 100 0Z`,x>200?R:K);
 s+=`<text x="142" y="134" font-family="O" font-weight="900" font-size="19" fill="${K}" textLength="190">LAHUG  ANDRE  12K</text>`;return s};
L.tiles=()=>{let s=fill(rect(0,0,1420,640),W)+shade(rect(0,0,1420,640),P,[0,0,0,640,0,.7]),t='';for(let x=0;x<=1420;x+=71)t+=`M${x} 0V640`;for(let y=0;y<=640;y+=71)t+=`M0 ${y}H1420`;s+=line(t,B,3);for(let i=0;i<14;i++)s+=fill(rect(Math.floor(rnd(20))*71+3,Math.floor(rnd(9))*71+3,65,65),[B,P,Y][i%3]);return s};
L.grime=()=>{let s=fill(rect(0,0,1420,640),'#a8651a')+shade(rect(0,0,1420,640),K,[0,0,0,640,.15,.8]);for(let i=0;i<34;i++){const x=rnd(1420),y=rnd(640),r=rnd(30,120),p=[];for(let a=0;a<14;a++)p.push([x+Math.cos(a*.449)*r*rnd(.7,1.3),y+Math.sin(a*.449)*r*rnd(.5,1)]);s+=fill(poly(p),['#6e3b0f',K,'#c9812a'][i%3])}for(let i=0;i<26;i++){const x=rnd(1420),y=rnd(300);s+=fill(`M${x} ${y}q${rnd(4,9)} ${rnd(100,300)} 9 ${rnd(160,330)}q9-20 9-60l6-250Z`,i%2?'#6e3b0f':K)}return s};
const wrapT=(n,x,w,h,wob)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${w} ${h}"><defs>${n.defs}<filter id="cut" filterUnits="userSpaceOnUse" x="${x-60}" y="-60" width="${w+120}" height="${h+120}"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${wob}" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#cut)">${n.s}</g></svg>`;
const out={};for(const n in L){defs='';for(const k in F)delete F[k];sd=7;const s=L[n]();out[n]={s,defs}}
const tiles=[];const TS=4800;for(const[n,w]of[['far',FW],['near',TW],['front',TW]])for(let i=0;i*TS<w;i++){const tw=Math.min(TS,w-i*TS);tiles.push({n:n+i,w:tw,h:1000,svg:wrapT(out[n],i*TS,tw,1000,5)})}
tiles.push({n:'jeep',w:470,h:215,k:1.2,svg:wrapT(out.jeep,0,470,215,3)});
for(const n of['tiles','grime'])tiles.push({n,w:1420,h:640,k:1,svg:wrapT(out[n],0,1420,640,4)});
module.exports=tiles;
