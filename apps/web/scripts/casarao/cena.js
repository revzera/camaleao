/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-unused-expressions -- cena escrita como lista de peças */
// Maquete 3D do Casarão (tabuleiro do Pistas). Quem desenha a imagem é o gerar.mjs.
// Medidas em metros de brinquedo: cada andar tem H de altura e a casa vai de -W a W.
import * as T from 'three';import {RoundedBoxGeometry} from '/examples/jsm/geometries/RoundedBoxGeometry.js';
const S=new T.Scene(),mats={};let G=S;
const M=(c,o={})=>mats[c+JSON.stringify(o)]??=new T.MeshStandardMaterial({color:c,roughness:.72,...o});
const add=(g,c,x,y,z,o={})=>{const m=new T.Mesh(g,typeof c==='string'?M(c,o.m):c);m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);m.castShadow=!o.ns;m.receiveShadow=true;G.add(m);return m};
// caixa apoiada em y
const B=(w,h,d,c,x,y,z,o={})=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(o.q??.035,w/2.1,h/2.1,d/2.1)),c,x,y+h/2,z,o);
const C=(a,b,h,c,x,y,z,o={})=>add(new T.CylinderGeometry(a,b,h,o.n??36),c,x,y+h/2,z,o);
const O=(r,c,x,y,z,o={})=>{const m=add(new T.SphereGeometry(r,32,22),c,x,y,z,o);if(o.s)m.scale.set(...o.s);return m};
const R=(r,t,c,x,y,z,o={})=>add(new T.TorusGeometry(r,t,14,44,o.a??Math.PI*2),c,x,y,z,o);
const at=(x,y,z,ry,f,s=1)=>{const p=G,g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);p.add(g);G=g;f();G=p};
const glow=(c,i=1.4)=>({m:{emissive:c,emissiveIntensity:i},ns:1});
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const W=5.5,H=3,D=1.5,ST=[[1.15,4.2],[-1.15,-4.2],[1.15,4.2],[-1.15,-4.2]];
const wood='#B87845',dark='#7A4630',cream='#FFF1D2',gold='#FFC83A';
const tex=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.8})};
const fill=(x,c,...r)=>{x.fillStyle=c;x.fillRect(...r)};
const papers={
 tile:(a,b)=>tex(128,128,(x)=>{fill(x,b,0,0,128,128);fill(x,a,3,3,58,58);fill(x,a,67,3,58,58);fill(x,a,3,67,58,58);fill(x,a,67,67,58,58)},6,3.4),
 stripe:(a,b)=>tex(128,16,(x)=>{fill(x,a,0,0,128,16);fill(x,b,0,0,40,16);fill(x,b,54,0,5,16)},9,1),
 dots:(a,b)=>tex(128,128,(x)=>{fill(x,a,0,0,128,128);x.fillStyle=b;for(const[u,v]of[[32,32],[96,96]]){x.beginPath();x.arc(u,v,11,0,7);x.fill()}},7,3.6),
 dam:(a,b)=>tex(128,128,(x)=>{fill(x,a,0,0,128,128);x.fillStyle=b;for(const[u,v]of[[32,32],[96,96]]){x.beginPath();x.moveTo(u,v-24);x.quadraticCurveTo(u+20,v,u,v+24);x.quadraticCurveTo(u-20,v,u,v-24);x.fill();x.fillStyle=a;x.beginPath();x.arc(u,v,5,0,7);x.fill();x.fillStyle=b}},6,3.2),
 plank:(a,b)=>tex(256,128,(x)=>{fill(x,a,0,0,256,128);for(let i=0;i<4;i++){fill(x,b,0,i*32,256,3);fill(x,b,(i*97)%256,i*32,3,32)}},4,2)};
const floors=[papers.tile('#F6EAD5','#D9C3A2'),papers.plank('#B87646','#935630'),papers.plank('#C98A58','#A3683B'),papers.plank('#A8683F','#83492A'),papers.plank('#9C6A45','#774A2C')];floors[0].map.repeat.set(1.1,1.1);floors.slice(1).forEach(f=>f.map.repeat.set(.45,.45));
// piso com o vão da escada
const slab=(l)=>{const y=l*H,h=l?.17:.3,F=floors[l];const hole=l?ST[l-1]:null;const put=(x0,x1,z0,z1)=>{const g=new T.BoxGeometry(x1-x0,h,z1-z0);const u=g.attributes.uv,p=g.attributes.position;for(let i=8;i<12;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2),(p.getZ(i)+(z0+z1)/2));const m=add(g,[M(cream),M(cream),F,M(cream),M(cream),M(cream)],(x0+x1)/2,y-h/2,(z0+z1)/2)};
 if(!hole){put(-W,W,-D,D);return}const a=Math.min(hole[0]+.0,hole[1]),b=Math.max(hole[0],hole[1]);put(-W,W,-D,.24);put(-W,W,1.27,D);put(-W,a,.24,1.27);put(b,W,.24,1.27);
 };
const wall=(x0,x1,l,mat)=>{const m=add(new T.BoxGeometry(x1-x0,H-.17,.12),[M(cream),M(cream),M(cream),M(cream),mat,M(cream)],(x0+x1)/2,l*H+(H-.17)/2,-D-.06);B(x1-x0,.2,.05,cream,(x0+x1)/2,l*H,-D+.02);B(x1-x0,.07,.05,cream,(x0+x1)/2,l*H+2.62,-D+.02)};
const windowAt=(x,y)=>{B(.92,1.22,.1,cream,x,y,-D+.03,{q:.05});B(.74,1.04,.06,'#27357F',x,y+.09,-D+.08,{m:{emissive:'#2E45B8',emissiveIntensity:.55}});B(.05,1.04,.06,cream,x,y+.09,-D+.11);B(.74,.05,.06,cream,x,y+.58,-D+.11);O(.09,'#FFF3C0',x+.2,y+.9,-D+.1,glow('#FFF3C0',1));B(1.06,.07,.18,cream,x,y-.05,-D+.08)};
const curtain=(x,y,c)=>{for(const s of[-1,1])for(let i=0;i<3;i++)C(.08,.1,1.35,c,x+s*(.42+i*.1),y-.05,-D+.16,{n:14});C(.025,.025,1.6,gold,x,y+.53,-D+.18,{r:[0,0,Math.PI/2]})};
const frame=(x,y,w,h,a,b)=>{B(w,h,.07,gold,x,y,-D+.03);B(w-.13,h-.13,.05,a,x,y+.065,-D+.06);O(Math.min(w,h)*.2,b,x,y+h*.45,-D+.07,{s:[1,1,.25]})};
const rug=(x,y,z,a,b,c,d)=>{const e=C(1,1,.03,c,x,y,z,{n:48});e.scale.set(a,1,b);const f=C(1,1,.035,d,x,y,z,{n:48});f.scale.set(a*.82,1,b*.8)};
const plant=(s=1)=>{C(.17,.12,.26,'#F2794B',0,0,0);C(.15,.15,.02,'#5b3a28',0,.25,0);for(let i=0;i<11;i++){const a=i*2.4,t=.45+i%3*.22;const m=O(.3,i%2?'#3FAE6B':'#2C8F57',Math.cos(a)*.19,.3+t*.62,Math.sin(a)*.13,{s:[.28,1,.12]});m.rotation.set(Math.sin(a)*.55,-a,-Math.cos(a)*.55)}};
const books=(x,y,z,w)=>{let a=x;while(a<x+w-.06){const t=.05+rnd()*.05,h=.26+rnd()*.12;B(t,h,.22,pick(['#E8503F','#FFC83A','#35B8A6','#FF8CC6','#4668D8','#F7EEDC','#7B4BB8']),a+t/2,y,z,{q:.012,r:rnd()<.08?[0,0,.18]:0});a+=t+.006}};
const chair=c=>{for(const[a,b]of[[-.16,-.15],[.16,-.15],[-.16,.15],[.16,.15]])C(.025,.02,.38,dark,a,0,b);B(.42,.08,.4,c,0,.38,0,{q:.03});B(.42,.55,.06,c,0,.45,-.17,{q:.03})};
const lampTop=(x,l,c,h=.55)=>{const y=l*H+H-.17;C(.012,.012,h,'#33283a',x,y-h,.0);C(.07,.3,.24,c,x,y-h-.2,0,{m:{emissive:c,emissiveIntensity:.4,side:2}});O(.1,'#FFF2C2',x,y-h-.2,0,glow('#FFE9A0',2.4));LAMPS.push([x,y-h-.25,0])};
const LAMPS=[],FIRE=[];
const roomLight=(x,l,c,i=8,z=.5,h=1.9)=>{const p=new T.PointLight(new T.Color(c).lerp(new T.Color('#fff'),.35),i*.72,5.4,1.7);p.position.set(x,l*H+h,z);S.add(p)};

/* casa */
for(let l=0;l<5;l++)slab(l);
const P=[[papers.tile('#8ED8CE','#C6F2EA'),papers.stripe('#F39A7E','#EE8568')],[papers.dam('#256F69','#308079'),papers.dots('#F4C04E','#F9D06F')],[papers.tile('#A7D3F3','#D6ECFB'),papers.stripe('#8E62C4','#7F53B5')],[papers.stripe('#6DB57E','#5FA771'),papers.dam('#C9485B','#D55A6B')]];
P.forEach(([a,b],l)=>{wall(-W,0,l,a);wall(0,W,l,b);B(.12,H-.17,1.02,cream,0,l*H,-D+.51,{q:.02});B(.2,H-.17,.16,cream,0,l*H,-D+1.02,{q:.03})});
for(const s of[-1,1]){B(.2,H*4,1.6,'#D8604A',s*(W+.1),-.0,-D+.72,{q:.02});for(let i=0;i<30;i++)B(.23,.16,.34,i%2?'#C24E3C':'#E9785F',s*(W+.1),.1+i*.4,-D+1.4-(i%2)*.1,{q:.03})}
// escadas
ST.forEach(([a,b],l)=>{const n=11,dx=(b-a)/n;for(let i=0;i<n;i++){const x=a+dx*(i+.5),y=l*H+H*(i+1)/n-.1;B(Math.abs(dx)+.05,.1,.94,i%2?'#F6DDAE':'#FFEBC6',x,y,.75,{q:.03});B(Math.abs(dx),.2,.82,'#A8623A',x,y-.18,.73,{q:.01})}
 const L=Math.hypot(b-a,H),an=Math.atan2(H,b-a);const m=B(L,.17,.07,dark,(a+b)/2,l*H+H/2-.24,1.2,{q:.02});m.rotation.z=an;});

/* cozinha */
at(-4.75,0,-1.05,0,()=>{B(.95,1.95,.75,'#FF7A66',0,0,0,{q:.12});B(.9,.03,.02,'#D65443',0,1.25,.38);C(.025,.025,.35,'#fff',.33,1.4,.42);C(.025,.025,.5,'#fff',.33,.62,.42);B(.2,.14,.02,gold,-.15,1.55,.38);B(.14,.18,.02,'#4668D8',.02,.95,.38)});
at(-2.95,0,-1.1,0,()=>{B(2.4,.82,.7,'#FFFDF6',0,0,0);B(2.5,.09,.78,'#C98A58',0,.82,0);for(const x of[-.95,-.32])B(.52,.6,.03,'#F2E3C8',x,.12,.36);for(const x of[-.95,-.32])C(.03,.03,.04,gold,x+.17,.45,.39,{r:[1.57,0,0]});
 B(.86,.84,.74,'#3A4058',.66,.03,0);B(.64,.4,.03,'#141823',.66,.18,.38,{m:{emissive:'#FF8A2B',emissiveIntensity:.5}});for(const x of[.42,.58,.74,.9])C(.035,.035,.04,'#FF7A66',x,.68,.39,{r:[1.57,0,0]});C(.2,.18,.26,'#FFC83A',.5,.91,0);O(.2,'#FFDA6A',.5,1.17,0,{s:[1,.35,1]});O(.035,'#fff',.5,1.26,0);C(.16,.13,.1,'#E8503F',.88,.91,.05);B(.3,.04,.05,'#33283a',1.15,.95,.05);
 B(.5,.05,.36,'#C9D3DE',-.75,.88,.02);C(.02,.02,.3,'#C9D3DE',-.75,.9,-.2);C(.1,.07,.24,'#4668D8',-.2,.9,0);for(let i=0;i<4;i++)C(.012,.012,.3,wood,-.23+i*.03,1.05,0,{r:[0,0,(i-1.5)*.18]});
 B(1.5,.06,.26,wood,-.45,1.62,-.22);for(let i=0;i<6;i++)i%2?C(.075,.075,.2,pick(['#E8503F','#FFC83A','#35B8A6']),-1.05+i*.24,1.68,-.22):O(.1,'#fff',-1.05+i*.24,1.78,-.22);B(.8,.3,.4,'#C9D3DE',.66,1.72,-.1);B(.34,.65,.3,'#C9D3DE',.66,1.98,-.16)});
windowAt(-.85,.98);lampTop(-2.7,0,'#FFC83A');roomLight(-2.7,0,'#FFD9A0');
/* jantar */
at(1.95,0,-.85,0,()=>{rug(0,0,0,1.5,.55,'#7D2E4A','#A63D5E');C(.09,.16,.62,dark,0,0,0);const t=C(.95,.95,.08,'#FFF7E8',0,.62,0,{n:52});t.scale.z=.55;C(.24,.24,.03,'#fff',0,.7,0);C(.17,.19,.2,'#FF8CC6',0,.73,0);C(.175,.175,.04,'#fff',0,.92,0);O(.05,'#E8503F',0,1,0);for(const x of[-.6,.6]){C(.13,.13,.02,'#fff',x,.7,.1);C(.02,.02,.22,gold,x*.62,.7,-.18);O(.035,'#FFE08A',x*.62,.96,-.18,glow('#FFB53A',3))}at(-1.2,0,0,1.57,()=>chair('#35B8A6'));at(1.2,0,0,-1.57,()=>chair('#35B8A6'));});
at(4.25,0,-1.15,0,()=>{B(1.3,1.0,.5,dark,0,0,0);B(1.36,.07,.56,wood,0,1,0);for(const x of[-.32,.32])B(.55,.75,.03,wood,x,.12,.26);for(const x of[-.08,.08])O(.035,gold,x,.5,.29);at(.35,1.07,0,0,()=>plant(),.62);C(.1,.14,.3,'#4668D8',-.35,1.07,0);O(.14,'#4668D8',-.35,1.3,0)});frame(.8,1.0,.7,.85,'#2F6D8C','#FFD9B0');frame(5.0,1.35,.5,.5,'#F7EEDC','#35B8A6');lampTop(2.05,0,'#FF7A66',.5);roomLight(2.3,0,'#FFCB8E');
/* biblioteca */
at(-2.6,3,-1.2,0,()=>{for(const x of[-1.35,.0,1.35]){B(1.3,2.35,.42,dark,x,0,0);for(let k=0;k<5;k++){B(1.16,.38,.05,'#4A2818',x,.09+k*.45,.2);books(x-.55,.1+k*.45,.2,1.1)}}B(4.2,.12,.52,wood,0,2.35,0)});
at(-1.0,3,-.72,-.35,()=>{C(.2,.26,.07,dark,0,0,0);C(.035,.035,.5,wood,0,0,0);O(.34,'#4AB5E0',0,.82,0);for(const[a,b,c]of[[-.13,.95,.27],[.15,.85,.27],[.02,.68,.27],[-.24,.75,.18]])O(.13,'#56B564',a,b,c,{s:[1.1,.8,.45]});R(.39,.025,gold,0,.82,0,{r:[0,0,.4]})});
at(-3.3,3,-.62,.3,()=>{B(.75,.3,.66,'#D8553F',0,.12,0,{q:.1});B(.75,.75,.2,'#D8553F',0,.3,-.3,{q:.1});for(const x of[-.36,.36])B(.17,.42,.64,'#EC6B54',x,.14,0,{q:.08});B(.44,.1,.44,'#FFD38A',0,.42,.05,{q:.05})});
lampTop(-2.6,1,'#35B8A6',.3);roomLight(-2.4,1,'#FFD08A',10);
/* estar */
at(1.55,3,-1.1,0,()=>{B(1.5,1.35,.5,'#F7EEDC',0,0,0);B(1.7,.13,.66,wood,0,1.35,0);B(.95,.92,.06,'#2a1512',0,.08,.24);for(let i=0;i<2;i++)C(.07,.07,.6,dark,0,.1+i*.05,.32-i*.05,{r:[0,.3*i,1.57]});O(.24,'#FF7A1F',0,.36,.3,{s:[1,1.3,.5],...glow('#FF6A10',1.7)});O(.14,'#FFD23A',0,.32,.4,{s:[1,1.3,.5],...glow('#FFC21A',2.4)});B(.85,1.4,.4,'#F7EEDC',0,1.45,-.06);C(.16,.16,.06,gold,0,2.05,.17,{r:[1.57,0,0]});for(const x of[-.6,.6]){C(.05,.07,.25,'#4668D8',x,1.48,.05);O(.09,'#FF8CC6',x,1.8,.05)}});FIRE.push([1.55,3.4,-.7]);const fp=new T.PointLight('#FF7A2A',7,3,1.6);fp.position.set(1.55,3.5,-.2);S.add(fp);
at(3.55,3,-.95,0,()=>{B(1.9,.38,.7,'#4668D8',0,.12,.05,{q:.12});B(1.9,.72,.24,'#4668D8',0,.35,-.28,{q:.11});for(const x of[-.95,.95])B(.26,.56,.78,'#5B7DEA',x,.12,.03,{q:.11});for(const x of[-.42,.42])B(.8,.16,.55,'#6C8CF2',x,.46,.08,{q:.07});B(.36,.36,.13,'#FFC83A',-.6,.62,-.05,{q:.05,r:[-.2,.2,.1]});B(.36,.36,.13,'#FF8CC6',.62,.62,-.05,{q:.05,r:[-.2,-.2,-.1]})});
at(5.05,3,-1.1,0,()=>{C(.18,.2,.05,gold,0,0,0);C(.025,.025,1.5,gold,0,0,0);C(.16,.3,.34,'#FFE9B8',0,1.45,0,{m:{emissive:'#FFD27A',emissiveIntensity:.9}})});frame(3.1,4.2,.62,.62,'#D8553F','#FFE9B8');frame(4.05,4.16,.6,.7,'#35B8A6','#FFF1D2');roomLight(3.1,1,'#FFD9A0',8);
/* banheiro */
at(-2.0,6,-.95,0,()=>{const g=B(1.9,.62,.85,'#FFFFFF',0,.16,0,{q:.28});B(2.04,.1,.98,'#FFFFFF',0,.72,0,{q:.05});for(const x of[-.7,.7])for(const z of[-.3,.3])O(.09,gold,x,.1,z);for(let i=0;i<20;i++)O(.11+rnd()*.12,'#F1FBFF',-.75+rnd()*1.5,.86+rnd()*.14,-.27+rnd()*.5);at(.35,1.0,.12,-.5,()=>{O(.15,'#FFC83A',0,.05,0,{s:[1.2,.85,1]});O(.1,'#FFC83A',.1,.2,0);O(.045,'#FF7A1F',.21,.19,0,{s:[1.3,.6,1]});O(.018,'#222',.16,.24,.07)});C(.03,.03,.5,'#C9D3DE',-.8,.8,-.3);B(.3,.05,.06,'#C9D3DE',-.68,1.28,-.3)});
at(-3.9,6,-1.15,0,()=>{B(.95,.75,.55,'#35B8A6',0,0,0);B(1.05,.1,.63,'#fff',0,.75,0);O(.24,'#EAF6FF',0,.86,.03,{s:[1.2,.35,.9]});C(.02,.02,.26,gold,0,.85,-.2);const m=C(.42,.42,.05,gold,0,1.6,-.27,{r:[1.57,0,0]});C(.35,.35,.06,'#DDF4FF',0,1.6,-.25,{r:[1.57,0,0],m:{roughness:.15,emissive:'#9FD8F5',emissiveIntensity:.35}})});
at(-.75,6,-1.05,0,()=>{B(.44,.4,.5,'#fff',0,0,.1,{q:.12});B(.52,.09,.58,'#FF8CC6',0,.4,.1,{q:.04});B(.56,.55,.22,'#fff',0,.42,-.2,{q:.06})});B(.7,.08,.12,wood,-2.0,7.55,-1.4);for(let i=0;i<3;i++)C(.1,.1,.26,['#FF8CC6','#FFC83A','#35B8A6'][i],-2.25+i*.25,7.63,-1.4,{r:[1.57,0,0]});lampTop(-2.4,2,'#FFFFFF',.35);roomLight(-2.5,2,'#EAF4FF',9);
/* quarto */
at(2.35,6,-.9,0,()=>{B(.14,1.25,1.05,dark,-1.15,0,0);B(2.3,.3,1,wood,0,.12,0);B(2.2,.24,.94,'#FFFDF6',0,.4,0,{q:.1});B(1.5,.28,1.02,'#FF8CC6',.38,.42,0,{q:.11});B(.28,.3,1.04,'#FFC0E0',-.3,.43,0,{q:.1});B(.5,.2,.7,'#fff',-.78,.62,0,{q:.09});B(.12,.7,1.05,dark,1.18,0,0);O(.13,'#C98A58',.1,.83,.15);O(.05,'#C98A58',.02,.95,.15);O(.05,'#C98A58',.18,.95,.15)});
at(.65,6,-1.15,0,()=>{B(.5,.55,.45,wood,0,0,0);O(.03,gold,0,.35,.24);C(.05,.09,.22,'#35B8A6',0,.55,0);C(.09,.17,.2,'#FFE9B8',0,.76,0,{m:{emissive:'#FFD27A',emissiveIntensity:1}})});
at(4.6,6,-1.1,0,()=>{B(1.2,2.15,.62,'#4FB5A2',0,0,0,{q:.06});for(const x of[-.29,.29])B(.52,1.9,.04,'#66CBB8',x,.14,.31);for(const x of[-.06,.06])O(.04,gold,x,1.05,.36);B(.5,.25,.4,'#C98A58',-.2,2.15,0);B(.35,.18,.36,'#E8503F',-.2,2.4,0)});windowAt(2.6,6.98);curtain(2.6,6.98,'#FFC83A');roomLight(2.7,2,'#FFC9A8',9);lampTop(1.3,2,'#FF8CC6',.3);
/* estufa */
at(-4.6,9,-.95,0,()=>plant(),1.5);at(-3.55,9,-1.1,0,()=>{B(1.1,.62,.5,wood,0,0,0);for(let i=0;i<3;i++){C(.13,.1,.18,'#F2794B',-.34+i*.34,.62,0);if(i===1){C(.05,.06,.5,'#3FAE6B',0,.78,0);O(.06,'#FF8CC6',0,1.3,0);C(.04,.04,.18,'#3FAE6B',.1,1.0,0,{r:[0,0,-.8]})}else{C(.018,.018,.32,'#2C8F57',-.34+i*.34,.78,0);for(let k=0;k<7;k++)O(.07,i?'#FFC83A':'#FF7A66',-.34+i*.34+Math.cos(k*.9)*.1,1.14+Math.sin(k*.9)*.1,.02);O(.06,i?'#D8553F':'#FFE9B8',-.34+i*.34,1.14,.06)}}});at(-2.3,9,-1.0,.4,()=>plant(),1.25);at(-1.25,9,-1.1,0,()=>{C(.32,.24,.44,'#4668D8',0,0,0);C(.06,.08,1.0,dark,0,.4,0);for(let i=0;i<9;i++)O(.26,i%2?'#3FAE6B':'#57C27F',Math.cos(i*.7)*.28,1.5+Math.sin(i*2.1)*.2,Math.sin(i*.7)*.2);for(let i=0;i<5;i++)O(.07,'#FF7A1F',Math.cos(i*1.3)*.4,1.5+Math.sin(i*2)*.2,.28)});windowAt(-2.95,9.95);windowAt(-1.95,9.95);roomLight(-2.7,3,'#E4FFD0',9);
/* escritório de detetive */
at(1.75,9,-.9,0,()=>{B(1.7,.09,.72,wood,0,.74,0);for(const x of[-.58,.58])B(.42,.72,.62,dark,x,0,0);for(const x of[-.58,.58])for(let k=0;k<2;k++)O(.03,gold,x,.25+k*.27,.33);B(.42,.025,.3,'#fff',-.15,.83,.1,{r:[0,.2,0]});B(.36,.025,.27,'#FFE9B8',.12,.845,.06,{r:[0,-.25,0]});R(.13,.025,'#33283a',.42,.9,.15,{r:[-1.2,0,0]});C(.022,.022,.24,wood,.42,.84,.36,{r:[1.5,0,0]});C(.09,.1,.03,gold,-.62,.83,-.08);C(.018,.018,.45,gold,-.62,.84,-.08,{r:[0,0,-.25]});C(.07,.16,.18,'#35B8A6',-.48,1.2,-.08,{r:[0,0,.35],m:{emissive:'#35B8A6',emissiveIntensity:.35}});at(0,0,-.45,0,()=>chair('#C9485B'))});
B(1.75,1.1,.05,'#C98A58',1.75,10.050,-1.44);B(1.6,.95,.05,'#E4B47C',1.75,10.125,-1.42);{const q=[[1.2,10.800],[1.75,10.420],[2.3,10.800],[1.25,10.300],[2.3,10.280]];q.forEach(([x,y],i)=>{B(.26,.24,.02,['#fff','#FFE27A','#FFC0E0','#C6F2EA','#fff'][i],x,y-.08,-1.38,{r:[0,0,(i-2)*.05]});O(.028,'#E8503F',x,y+.14,-1.35)});for(const i of[0,2,3,4]){const[a,b]=q[1],[c,d]=q[i],m=C(.009,.009,Math.hypot(c-a,d-b),'#E8503F',(a+c)/2,(b+d)/2+.14-Math.hypot(c-a,d-b)/2,-1.35);m.rotation.z=Math.atan2(d-b,c-a)-1.5708}}
at(3.7,9,-1.12,0,()=>{B(.95,1.5,.55,'#6E7FA3',0,0,0);for(let k=0;k<3;k++){B(.82,.42,.03,'#8797BA',0,.07+k*.47,.28);B(.24,.05,.05,gold,0,.3+k*.47,.31)}C(.17,.2,.09,dark,0,1.5,0);C(.12,.15,.2,dark,0,1.55,0)});at(4.85,9,-1.05,0,()=>{C(.04,.04,1.75,dark,0,0,0);C(.22,.24,.05,dark,0,0,0);O(.3,'#C9995A',0,1.05,.05,{s:[.75,1.7,.5]});C(.26,.26,.03,'#8A5A34',0,1.7,0);C(.14,.17,.18,'#8A5A34',0,1.72,0)});lampTop(1.75,3,'#FFC83A',.25);roomLight(2.7,3,'#FFC98E',10);

/* sótão e telhado */
{const s=new T.Shape([[-W-.05,12],[-4.75,14.15],[0,15.75],[4.75,14.15],[W+.05,12]].map(a=>new T.Vector2(...a)));const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false});const m=papers.plank('#A06C48','#7F5033');m.map.repeat.set(.4,.4);add(g,m,0,0,-D-.12);
 const seg=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.round(L/.42);at((a[0]+b[0])/2,(a[1]+b[1])/2,-.72,0,()=>{G.rotation.z=an;B(L+.12,.16,1.75,'#4B3590',0,0,0,{q:.03});for(let i=0;i<n;i++)for(let k=0;k<4;k++)B(L/n-.03,.09,.42,(i+k)%3?'#6B4FC0':'#7F62D6',-L/2+(i+.5)*L/n,.14,-.66+k*.44,{q:.035});B(L+.14,.24,.1,cream,0,-.04,.9,{q:.03})})};
 seg([-W-.35,11.75],[-4.8,14.2]);seg([-4.85,14.2],[0,15.85]);seg([0,15.85],[4.85,14.2]);seg([4.8,14.2],[W+.35,11.75]);
 B(.85,2.1,.7,'#D8604A',3.1,14.5,-1.0,{q:.03});for(let i=0;i<5;i++)B(.88,.03,.73,'#F2B8A4',3.1,14.8+i*.35,-1.0,{q:.01});B(1.05,.2,.9,cream,3.1,16.55,-1.0);
 C(.62,.62,.12,cream,0,14.35,-1.5,{r:[1.57,0,0]});C(.5,.5,.14,'#27357F',0,14.35,-1.48,{r:[1.57,0,0],m:{emissive:'#2E45B8',emissiveIntensity:.55}});B(.05,1,.05,cream,0,13.92,-1.4);B(1,.05,.05,cream,0,14.4,-1.4)}
at(-2.5,12,-1.0,.15,()=>{B(.8,.62,.6,'#C99055',0,0,0);B(.16,.63,.61,'#E9C48C',0,0,0);B(.6,.45,.5,'#B57A42',.08,.62,0,{r:[0,.2,0]});at(0,1.07,0,0,()=>{O(.13,'#C98A58',0,.1,0);O(.11,'#C98A58',0,.3,0);O(.045,'#C98A58',-.08,.4,0);O(.045,'#C98A58',.08,.4,0)})});
at(-1.0,12,-1.05,-.2,()=>{B(.95,.5,.55,'#35B8A6',0,0,0,{q:.07});for(const x of[-.28,.28])B(.08,.52,.57,'#8A5A34',x,0,0);B(.25,.07,.07,'#8A5A34',0,.5,0)});
at(1.0,12,-1.1,0,()=>{C(.03,.05,.55,dark,0,0,0);C(.2,.2,.03,dark,0,0,0);C(.09,.12,.9,gold,0,.14,.1,{r:[1.05,0,-.4]});C(.12,.12,.1,'#33283a',.17,.76,.33,{r:[1.05,0,-.4]})});
at(4.05,12,-1.05,0,()=>{B(.7,.5,.6,'#C99055',0,0,0);B(.14,.51,.61,'#E9C48C',0,0,0)});
at(2.35,12.0,-.15,-.12,()=>{rug(0,0,.1,1.35,.7,'#7D2E4A','#C9485B');B(1.5,.62,.85,'#9A5A30',0,.05,0,{q:.05});for(const x of[-.6,0,.6])B(.12,.66,.89,gold,x,.03,0,{q:.02});B(1.54,.08,.89,gold,0,.62,0,{q:.02});at(0,.7,-.4,0,()=>{G.rotation.x=-1.05;const l=add(new T.CylinderGeometry(.43,.43,1.5,32,1,false,-Math.PI/2,Math.PI),'#A8643A',0,0,.42,{r:[0,0,1.5708]});for(const x of[-.6,0,.6])add(new T.CylinderGeometry(.45,.45,.12,32,1,false,-Math.PI/2,Math.PI),gold,x,0,.42,{r:[0,0,1.5708]})});for(let i=0;i<46;i++)C(.085,.085,.03,gold,-.62+rnd()*1.24,.68+rnd()*.16,-.3+rnd()*.6,{r:[rnd(),0,rnd()],n:18,m:{metalness:.35,roughness:.35,emissive:'#FFB300',emissiveIntensity:.35}});O(.11,'#FF4F9A',.3,.88,.1,{m:{roughness:.2}});O(.1,'#35D0B8',-.3,.88,.12,{m:{roughness:.2}});B(.26,.3,.07,gold,0,.32,.44)});
roomLight(2.3,4,'#FFD27A',12,.8,1.5);roomLight(-2.3,4,'#FFC58A',8,.6,1.4);C(.012,.012,.7,'#33283a',-1.8,14.2,0);O(.13,'#FFF2C2',-1.8,14.1,0,glow('#FFE9A0',2.4));LAMPS.push([-1.8,14.1,0]);

/* jardim */
{const b=C(7.7,7.4,.8,'#6FCB74',0,-1.2,.6,{n:90});b.scale.z=.62;const e=C(7.4,6.6,.7,'#A87450',0,-1.88,.6,{n:90});e.scale.z=.62;B(11.8,.34,3.5,'#8D93B5',0,-.34,-.0,{q:.05});
 for(let i=0;i<3;i++)B(1.7,.12,.42,'#C9CDE3',-4.55,-.12-i*.1,1.75+i*.34);for(const[x,z]of[[-4.7,3.1],[-4.1,3.75],[-3.2,4.25],[-2.1,4.6]])C(.38,.4,.08,'#E9DDC3',x,-.31,z).scale.z=.7;
 const tree=(x,z,s,k)=>at(x,-.3,z,0,()=>{C(.12,.17,.9,'#7A4E2D',0,0,0);const c=k?['#2F9D74','#46B98B']:['#3B9F57','#56B96B'];O(.75,c[0],0,1.4,0);O(.55,c[1],.35,1.75,.25);O(.5,c[1],-.4,1.65,.2);O(.45,c[0],.05,2.15,0)},s);tree(-6.6,.3,1.1);tree(6.6,.1,1.25,1);tree(6.3,2.3,.75);tree(-6.7,2.0,.65,1);
 for(let i=0;i<9;i++)O(.4,i%2?'#3B9F57':'#4DB067',-1.0+i*.72,-.12,2.05+Math.sin(i)*.1,{s:[1.1,.85,.8]});for(let i=0;i<16;i++)O(.07,pick(['#FF8CC6','#FFC83A','#fff']),-1.2+rnd()*6.4,.15+rnd()*.05,2.32+rnd()*.12);
 at(-5.6,-.3,3.0,0,()=>{C(.13,.17,.14,'#33283a',0,0,0);C(.04,.05,1.7,'#33283a',0,0,0);O(.2,'#FFE9A8',0,1.85,0,glow('#FFD66B',1.8));C(.05,.24,.14,'#33283a',0,2.0,0)});LAMPS.push([-5.6,1.55,3]);const q=new T.PointLight('#FFC868',9,4,1.6);q.position.set(-5.6,1.5,3.4);S.add(q);
 at(4.3,-.3,3.55,-.3,()=>{B(1.5,.1,.45,wood,0,.38,0);B(1.5,.34,.08,wood,0,.55,-.22);for(const x of[-.6,.6])B(.1,.4,.42,'#33283a',x,0,0)});}

/* caminho */
const V=(x,y,z)=>new T.Vector3(x,y,z),pts=[V(-4.75,0,.75),V(1.0,0,.75)];
for(let l=0;l<4;l++){const s=l%2?-1:1,y=(l+1)*H;pts.push(V(s*4.35,y,.75),V(s*4.95,y,.25),V(s*4.3,y,-.22),V(s*1.35,y,-.22));if(l<3)pts.push(V(s*.45,y,.6),V(-s*1.0,y,.75))}pts.push(V(-.4,12,.3),V(1.15,12,.75),V(2.3,12,.85));
const seg=[];let L=0;for(let i=1;i<pts.length;i++){const d=pts[i].distanceTo(pts[i-1]);seg.push([L,d]);L+=d}
const along=t=>{let i=seg.findIndex(([a,d])=>t<=a+d+1e-6);if(i<0)i=seg.length-1;return pts[i].clone().lerp(pts[i+1],Math.min(1,(t-seg[i][0])/seg[i][1]))};
const N=Number(new URLSearchParams(location.search).get('casas')),SP=[...Array(N+1)].map((_,i)=>along(L*i/N));const CO=['#FF8CC6','#FFBE12','#F1F1FA','#22C7B2'];
SP.forEach((p,i)=>{if(!i||i===N)return;const st=p.y%H>.01&&H-(p.y%H)>.01;if(st){const l=Math.floor(p.y/H),[a,b]=ST[l],n=11,k=Math.min(n-1,Math.max(0,Math.floor((p.x-a)/((b-a)/n))));p.y=l*H+H*(k+1)/n;p.x=a+(b-a)/n*(k+.5)}const w=st?.27:.37;C(w,w+.03,.09,CO[i%4],p.x,p.y,p.z,{n:44,m:{roughness:.35}});C(w*.74,w*.74,.015,new T.Color(CO[i%4]).lerp(new T.Color('#ffffff'),.45).getStyle(),p.x,p.y+.088,p.z,{n:44,m:{roughness:.35}});p.y+=.1});

export async function bake(PX,PASS){const pitch=.36,yaw=-.13,w=15.9,h=22.6;const asp=h/w;const PH=Math.round(PX*asp);
 const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true});r.setSize(PX,PH,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;r.setClearColor(0,0);
 const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,120),tg=new T.Vector3(0,6.72,0);cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(50).add(tg);cam.lookAt(tg);cam.updateMatrixWorld();
 const sun=new T.DirectionalLight('#fff',1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:80});sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;S.add(sun,sun.target);sun.target.position.set(0,6.5,0);S.add(new T.HemisphereLight('#8C95E8','#6B4A6B',0.6));
 const acc=new Float32Array(PX*PH*4),buf=new Uint8Array(PX*PH*4),gl=r.getContext();
 for(let i=0;i<PASS;i++){const u=(i+.5)/PASS,v=(i*.61803)%1;let d;if(i%5<2){d=V(-.42+(v-.5)*.3,.62+(((i*.7548)%1)-.5)*.3,1);sun.color.set('#FFE6C4');sun.intensity=3.5}else{const a=v*Math.PI*2,q=Math.sqrt(u);d=V(q*Math.cos(a)*1.1,Math.sqrt(1-u)*.9+.12,q*Math.sin(a)*.6+.75);sun.color.set('#C9CEFF');sun.intensity=2.05}
  sun.position.copy(d.normalize().multiplyScalar(38)).add(sun.target.position);cam.setViewOffset(PX,PH,((i*.7548)%1)-.5,((i*.5698)%1)-.5,PX,PH);r.render(S,cam);gl.readPixels(0,0,PX,PH,gl.RGBA,gl.UNSIGNED_BYTE,buf);for(let k=0;k<acc.length;k++)acc[k]+=buf[k]}
 const cv=document.createElement('canvas');cv.width=PX;cv.height=PH;const x=cv.getContext('2d'),im=x.createImageData(PX,PH);for(let j=0;j<PH;j++)for(let i=0;i<PX;i++){const a=((PH-1-j)*PX+i)*4,b=(j*PX+i)*4,al=acc[a+3]/PASS;for(let c=0;c<3;c++){let q=al?acc[a+c]/PASS/(al/255):0;q=q/255;q=q+(q-q*q)*(q-.42)*.55;im.data[b+c]=Math.max(0,Math.min(255,q*255))}im.data[b+3]=al}x.putImageData(im,0,0);
 cam.clearViewOffset();cam.updateProjectionMatrix();const pr=a=>{const q=(Array.isArray(a)?V(...a):a).clone().project(cam);return[+((q.x+1)/2).toFixed(5),+((1-q.y)/2).toFixed(5)]};
 return{img:cv.toDataURL('image/webp',.82),w:PX,h:PH,unit:1/w,sp:SP.map(pr),yard:[2.75,3.7].flatMap(z=>Array.from({length:10},(_,i)=>pr([-4.3+i*.84+(z>3?.4:0),-.28,z]))),room:SP.map(p=>{const l=Math.floor(p.y/H+.01);return l>3?'Sótão':[['Cozinha','Sala de jantar'],['Biblioteca','Sala de estar'],['Banheiro','Quarto'],['Estufa','Escritório']][l][+(p.x>0)]}),lamps:LAMPS.map(pr),fire:FIRE.map(pr),chim:pr([3.1,16.8,-1]),gl:gl.getParameter(gl.RENDERER)}}
