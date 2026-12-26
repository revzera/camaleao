import { MODE_ICONS } from './mode-icon'

// A cena da carta de cada jogo: uma rodada inteira em 7 segundos, numa janela
// de 300 x 260. É tudo texto fixo do código (nada vem de jogador), montado uma
// vez só quando o módulo carrega, e o movimento é CSS puro.

type Pose = Partial<Record<'x' | 'y' | 'r' | 's' | 'sx' | 'sy' | 'o', number>>
/** [porcentagem do tempo, o que mudou]. O que não aparece continua como estava. */
type Frame = [number, Pose]

let keyframes = ''
let count = 0

const poseCss = (p: Required<Pose>) =>
  `transform:translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${+(p.s * p.sx).toFixed(3)},${+(p.s * p.sy).toFixed(3)});opacity:${p.o}`

/** Dá movimento a um pedaço do desenho. No fim ele volta pra primeira pose. */
function mv(html: string, frames: Frame[], ease = 'cubic-bezier(.35,1.25,.5,1)') {
  const name = `scene-${count++}`
  let pose: Required<Pose> = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 }
  const steps = frames.map(([at, change]) => {
    pose = { ...pose, ...change }
    return { at, css: poseCss(pose) }
  })
  keyframes += `@keyframes ${name}{${steps.map((s) => `${s.at}%{${s.css}}`).join('')}100%{${steps[0].css}}}`
  return `<g class="scene-part" style="animation-name:${name};animation-timing-function:${ease}">${html}</g>`
}

const im = (face: string, x: number, y: number, w: number) =>
  `<image href="/faces/${face}.svg" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"/>`
const tx = (t: string, x: number, y: number, size: number, color = '#111') =>
  `<text x="${x}" y="${y + size * 0.36}" font-size="${size}" fill="${color}" text-anchor="middle">${t}</text>`
/** Cartinha aberta, com uma ou mais linhas. */
const cd = (x: number, y: number, w: number, h: number, text: string | string[], size: number, dark: boolean | number = false) => {
  const lines = [text].flat()
  const [bg, ink] = dark ? ['#111', 'var(--card)'] : ['var(--card)', '#111']
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="${bg}"/><rect x="${x - w / 2 + 4}" y="${y - h / 2 + 4}" width="${w - 8}" height="${h - 8}" rx="6" fill="none" stroke="${ink}" stroke-width="1.5"/>`
    + lines.map((t, i) => tx(t, x, y + (i - (lines.length - 1) / 2) * size * 1.12, size, ink)).join('')
}
/** Cartinha de costas, com o símbolo do jogo. */
const bk = (x: number, y: number, w: number, h: number, modeId: string) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="#F6F2EA"/><rect x="${x - w / 2 + 5}" y="${y - h / 2 + 5}" width="${w - 10}" height="${h - 10}" rx="6" fill="var(--table)"/><svg x="${x - w * 0.24}" y="${y - w * 0.24}" width="${w * 0.48}" height="${w * 0.48}" viewBox="0 0 24 24" fill="#F6F2EA" color="#F6F2EA">${MODE_ICONS[modeId]}</svg>`
/** Carta que chega de costas em `t0`, vira em `t1` e some em `t2`. */
const flip = (x: number, y: number, w: number, h: number, modeId: string, front: string, t0: number, t1: number, t2: number, extra: Frame[] = []) =>
  mv(bk(x, y, w, h, modeId), [[0, { s: 0, y: -30 }], [t0, {}], [t0 + 4, { s: 1, y: 0 }], [t1, {}], [t1 + 2, { sx: 0 }]], 'ease-in-out')
  + mv(front, [[0, { sx: 0 }], [t1 + 2, {}], [t1 + 5, { sx: 1 }], ...extra, [t2, {}], [t2 + 3, { s: 0, sx: 1 }]], 'ease-in-out')
/** Balão de fala, de `t0` a `t1`. `tail` é onde o bico aponta; null tira o bico. */
const say = (t: string, x: number, y: number, w: number, t0: number, t1: number, size = 19, { tail = x, dark = false }: { tail?: number | null; dark?: boolean } = {}) =>
  mv(`${tail === null ? '' : `<path d="M${tail - 8} ${y + 12}h20l-4 22z" fill="${dark ? '#111' : '#fff'}"/>`}<rect x="${x - w / 2}" y="${y - 18}" width="${w}" height="36" rx="18" fill="${dark ? '#111' : '#fff'}"/>${tx(t, x, y, size, dark ? '#fff' : '#111')}`,
    [[0, { s: 0 }], [t0, {}], [t0 + 3, { s: 1 }], [t1, {}], [t1 + 3, { s: 0 }]])
const hop = (...times: number[]): Frame[] => [[0, {}], ...times.flatMap((t): Frame[] => [[t, { y: 0, sy: 1 }], [t + 2, { y: -15, sy: 1.06 }], [t + 4, { y: 0, sy: 0.9 }], [t + 6, { sy: 1 }]])]
const shk = (t: number): Frame[] => [[0, {}], [t, { r: 0 }], [t + 1.5, { r: -11 }], [t + 3, { r: 11 }], [t + 4.5, { r: -11 }], [t + 6, { r: 11 }], [t + 7.5, { r: 0 }]]
const boom = (x: number, y: number, r: number, t: number, t2: number) => {
  const points = Array.from({ length: 28 }, (_, i) => {
    const angle = (i * Math.PI) / 14
    const far = i % 2 ? r * 0.68 : r
    return `${(x + far * Math.cos(angle)).toFixed(1)},${(y + far * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
  return mv(`<polygon points="${points}" fill="#fff" opacity=".9"/>`, [[0, { s: 0, r: -20 }], [t, {}], [t + 4, { s: 1, r: 0 }], [t2, { r: 14 }], [t2 + 3, { s: 0 }]], 'ease-out')
}
const drop = (x: number, y: number, t: number, t2: number) =>
  mv(`<path d="M${x} ${y}c9 12 9 19 0 19s-9-7 0-19z" fill="#8FE3FF" stroke="#111" stroke-width="2"/>`, [[0, { o: 0, y: -6 }], [t - 1, {}], [t, { o: 1, y: 0 }], [t + 8, { y: 15 }], [t + 9, { y: -6 }], [t2, { y: 15 }], [t2 + 1, { o: 0 }]], 'linear')
/** O bicho do jogo; quem desenha é o ModeScene, num <symbol>. */
const art = (x: number, y: number, w: number) => `<use href="#ART" x="${x - w / 2}" y="${y - w * 0.575}" width="${w}" height="${w * 1.15}"/>`
const crown = (x: number, y: number, w: number) =>
  `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" viewBox="0 0 24 24"><path d="M2 6l5 5 5-8 5 8 5-5-2 14H4z" fill="#FFD02B" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>`
const heart = (x: number, y: number, on: boolean | number) =>
  `<path transform="translate(${x} ${y})" d="M0 11C-17 0-12-11-6-11C-2-11 0-8 0-6C0-8 2-11 6-11C12-11 17 0 0 11Z" fill="${on ? 'var(--card)' : '#0006'}" stroke="#111" stroke-width="2"/>`
const coin = (x: number, y: number, r = 13) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD02B" stroke="#111" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="none" stroke="#8A6400" stroke-width="2"/>`
const mesa = '<ellipse cx="150" cy="262" rx="190" ry="52" fill="#0003"/>'

const DRAW: Record<string, () => string> = {

  'word-hint':()=>{const X=[42,114,186,258],F=['adv-02','adv-05','adv-11','adv-08'];
 return mesa+X.map((x,i)=>i==2?mv(im(F[2],x,200,74),[...shk(50),[66,{sx:1}],[68,{sx:0}],[97,{}]],'ease-in-out'):mv(im(F[i],x,200,74),hop(58+i*2,76),'ease-in-out')).join('')
    +X.map((x,i)=>flip(x,108,60,80,'word-hint',i==2?cd(x,108,60,80,'?',46,1):cd(x,108,60,80,'Praia',17.5),3+i*2,13+i*3,30)).join('')
    +say('Areia',46,138,72,34,60)+say('Sol',114,112,56,40,60)+say('Neve?',186,138,74,46,64,19,{ dark: true })+drop(222,170,48,63)
    +boom(186,150,96,67,92)+mv(art(186,146,136),[[0,{s:0,r:-25}],[68,{}],[73,{s:1,r:0}],[78,{r:-5}],[84,{r:5}],[90,{r:0}],[94,{s:0}]])},

  'hidden-name':()=>{const X=[52,150,248],F=['adv-12','adv-10','adv-07'];
 return mesa+mv('<path d="M150 -30L92 262h116z" fill="#fff" opacity=".17"/>',[[0,{x:-98,o:0}],[8,{o:1}],[22,{}],[27,{x:0}],[38,{}],[43,{x:98}],[93,{}],[96,{o:0}]],'ease-in-out')
    +X.map((x,i)=>mv(im(F[i],x,196,i==2?88:80),i==2?shk(66):hop(20+i*17,64+i*2),'ease-in-out')).join('')
    +mv('<g stroke="#111" stroke-width="4"><circle cx="233" cy="194" r="14" fill="#fff"/><circle cx="265" cy="194" r="14" fill="#fff"/><circle cx="237" cy="195" r="4.500" fill="#111"/><circle cx="269" cy="195" r="4.500" fill="#111"/></g><path d="M249 214c9-9 26-3 28 9-10-5-20 1-28-4-8 5-18-1-28 4 2-12 19-18 28-9z" fill="#111"/><path d="M249 196c9 10 9 16 0 16s-9-6 0-16z" fill="var(--card)" stroke="#111" stroke-width="3"/>',[[0,{}],[58,{y:0,r:0}],[62,{y:-14,r:8}],[72,{y:140,r:50}],[94,{o:0}],[97,{y:0,r:0,o:0}]],'ease-in')
    +flip(X[0],92,68,88,'hidden-name',cd(X[0],92,68,88,'Messi',18),2,16,93)+flip(X[1],92,68,88,'hidden-name',cd(X[1],92,68,88,'Messi',18),4,33,93)+boom(248,88,74,56,92)+flip(X[2],92,68,88,'hidden-name',cd(X[2],92,68,88,'LeBron',15.5,1),6,50,93,[[58,{s:1.18,r:6,x:-8}],[70,{r:-5}],[82,{r:6}]])},

  'top10-duvido':()=>{const row=(i:number,t:string,w=0)=>`<rect x="66" y="${20+i*36}" width="168" height="31" rx="9" fill="${w?'#fff':'#111'}"/><text x="78" y="${42+i*36}" font-size="19" fill="${w?'#111':'var(--card)'}">${i+1}</text><text x="104" y="${42+i*36}" font-size="18" fill="${w?'#111':'#fff8'}">${t}</text>`;
 return mesa+row(1,'?????')+row(2,'?????')+mv(row(0,'?????'),[[0,{}],[48,{sy:1}],[51,{sy:0}],[95,{}]],'ease-in-out')+mv(row(0,'Ivete Sangalo',1),[[0,{sy:0}],[51,{}],[54,{sy:1,s:1.1}],[60,{s:1}],[92,{}],[95,{sy:0}]])
    +mv(im('adv-05',56,204,82),hop(8,58,66),'ease-in-out')+mv(im('adv-09',244,204,82),[[0,{}],[25,{r:0}],[29,{r:-12,s:1.1}],[46,{r:0,s:1}],[62,{}],[64,{r:9}],[67,{r:-9}],[70,{r:0,y:0}],[74,{y:8,sy:.92}],[92,{y:0,sy:1}]],'ease-in-out')
    +say('Ivete!',72,146,84,9,46,20,{ tail: 62 })
    +mv(`<g transform="rotate(-8 190 146)"><rect x="118" y="122" width="150" height="46" rx="12" fill="var(--card)" stroke="#111" stroke-width="4"/>${tx('DUVIDO!',193,145,29)}</g>`,[[0,{s:3,o:0}],[25,{}],[29,{s:.92,o:1}],[31,{s:1}],[48,{}],[51,{s:0}],[98,{o:0}]],'ease-in')
    +[0,1].map(i=>heart(228+i*30,238,0)).join('')+heart(228,238,1)+mv(heart(258,238,1),[[0,{}],[64,{}],[67,{s:1.5}],[72,{s:0}],[96,{}]])+heart(40,238,1)+heart(70,238,1)},

  'quem-sabe-mais':()=>{const P:[number,string,string][]=[[58,'adv-03','150'],[160,'adv-02','198'],[243,'adv-05','230']];
 return `<rect x="20" y="14" width="260" height="42" rx="12" fill="#111"/>${tx('Quantos ossos a gente tem?',150,35,18,'#fff')}<path d="M14 206H286" stroke="var(--card)" stroke-width="7" stroke-linecap="round"/>`
    +mv(coin(130,112),[[0,{s:0,y:30}],[72,{}],[77,{s:1,y:0}],[93,{}],[96,{s:0}]])+mv(coin(160,98,16),[[0,{s:0,y:30}],[69,{}],[74,{s:1,y:0}],[93,{}],[96,{s:0}]])+mv(coin(190,112),[[0,{s:0,y:30}],[75,{}],[80,{s:1,y:0}],[93,{}],[96,{s:0}]])
    +P.map(([x,f,t],i)=>mv(im(f,x,166,76)+tx(t,x,234,23,'#fff'),i==2?[[0,{y:-220}],[17,{}],[22,{y:0}],[58,{r:0}],[61,{r:14}],[64,{r:-8}],[72,{r:70,y:150,x:30}],[95,{o:0}]]:[[0,{y:-220}],[7+i*5,{}],[12+i*5,{y:0}],...((i?[[68,{y:0}],[71,{y:-12}],[74,{y:0}]]:[]) as Frame[]),[93,{y:0}],[97,{y:-220}]],'cubic-bezier(.4,1.2,.6,1)')).join('')
    +mv(`<path d="M180 84V214" stroke="#fff" stroke-width="5"/><rect x="146" y="66" width="68" height="36" rx="10" fill="#fff"/>${tx('206',180,84,24)}`,[[0,{x:-260}],[36,{}],[44,{x:70}],[52,{x:-24}],[58,{x:0}],[64,{o:1}],[67,{o:.0}],[96,{}]],'ease-in-out')+mv(`<path d="M180 190V214" stroke="#fff" stroke-width="5"/>`,[[0,{o:0}],[65,{}],[67,{o:1}],[93,{}],[95,{o:0}]])},

  'who-knows-you':()=>{const pill=(t:string,a:number,b:number)=>mv(`<rect x="34" y="12" width="232" height="38" rx="19" fill="#111"/>${tx(t,150,31,19,'#fff')}`,[[0,{s:0}],[a,{}],[a+3,{s:1}],[b,{}],[b+3,{s:0}]]);
 const pair=(l:string,r:string,a:number,t:number,b:number)=>flip(88,104,82,76,'who-knows-you',cd(88,104,82,76,l,23),a,t,b)+flip(212,104,82,76,'who-knows-you',cd(212,104,82,76,r,23),a+1,t+1,b);
 return mesa+pill('Comida favorita?',1,40)+pill('Viagem dos sonhos?',44,92)+pair('Pizza','Sushi',4,16,38)+pair('Japão','Japão',47,59,92)
    +mv(im('adv-10',88,204,92),[[0,{}],[24,{r:0}],[27,{r:-10,x:-12}],[36,{}],[40,{r:0,x:0}],[66,{}],[70,{x:26,r:8}],[72,{x:18}],[90,{}],[94,{x:0,r:0}]],'ease-in-out')+mv(im('adv-03',212,204,92),[[0,{}],[24,{r:0}],[27,{r:10,x:12}],[36,{}],[40,{r:0,x:0}],[66,{}],[70,{x:-26,r:-8}],[72,{x:-18}],[90,{}],[94,{x:0,r:0}]],'ease-in-out')
    +mv('<path d="M133 90l34 34M167 90l-34 34" stroke="#111" stroke-width="17" stroke-linecap="round"/><path d="M133 90l34 34M167 90l-34 34" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',[[0,{s:0}],[23,{}],[26,{s:1.2}],[28,{s:1}],[37,{}],[40,{s:0}]])+boom(150,166,58,69,90)+mv(tx('+5',148,166,42),[[0,{s:0}],[69,{}],[73,{s:1.25}],[76,{s:1}],[90,{}],[93,{s:0}]])},

  'who-am-i':()=>mesa+mv(im('adv-08',38,182,66),hop(22,74),'ease-in-out')+mv(im('adv-12',262,182,66),hop(46,76),'ease-in-out')+boom(150,120,124,64,92)
    +mv(im('adv-01',150,152,128),[[0,{}],[8,{r:0}],[12,{r:-7}],[28,{}],[32,{r:7}],[54,{}],[60,{r:0}],[64,{y:-10}],[68,{y:0}],[74,{y:-8}],[78,{y:0}]],'ease-in-out')
    +mv(bk(150,56,96,68,'quem'),[[0,{}],[60,{sx:1}],[62,{sx:0}],[96,{}]],'ease-in-out').replace(/<g class/,'<g data-x class').slice(0,0)
    +mv(cd(150,56,104,68,'Batman',23),[[0,{r:-4}],[8,{r:4}],[16,{r:-4}],[24,{r:4}],[32,{r:-4}],[40,{r:4}],[48,{r:-4}],[60,{r:0}],[66,{y:-4,s:1.16}],[92,{}],[97,{r:-4,y:0,s:1}]],'ease-in-out')
    +say('Eu voo?',150,234,100,7,26,20, { tail: null })+say('Não!',46,122,66,16,28,20)+say('Uso máscara?',150,234,146,31,54,20, { tail: null })+say('Sim!',254,122,66,41,56,20)+mv(`<rect x="62" y="212" width="176" height="44" rx="22" fill="#111"/>${tx('Sou o Batman!',150,234,23,'#fff')}`,[[0,{s:0}],[61,{}],[65,{s:1.12}],[68,{s:1}],[92,{}],[95,{s:0}]]),

  'pistas':()=>{const line=(n:number,t:string,i:number,a:number)=>mv(`<circle cx="62" cy="${36+i*31}" r="12" fill="var(--card)"/>${tx(String(n),62,36+i*31,15)}<text x="84" y="${42+i*31}" font-size="15.5" fill="#fff">${t}</text>`,[[0,{o:0,x:-16}],[a,{}],[a+3,{o:1,x:0}],[92,{}],[95,{o:0}]]);
 const house=(i:number)=>`<rect x="${18+i*45}" y="216" width="39" height="34" rx="8" fill="${i==5?'var(--card)':'#0005'}"/>${tx(i==5?'★':String(i+1),37.5+i*45,233,16,i==5?'#111':'#fffb')}`;
 return `<rect x="38" y="10" width="224" height="112" rx="14" fill="#111"/>`+[0,1,2,3,4,5].map(house).join('')
    +line(7,'Visto casaco amarelo',0,5)+line(2,'Sou parente da grama',1,20)+line(9,'Macaco me adora',2,35)
    +mv(im('adv-05',218,184,62),hop(24,70),'ease-in-out')+mv(im('adv-10',264,176,62),hop(39,74),'ease-in-out')
    +say('Banana!',94,142,96,49,64,21,{ tail: 66 })
    +mv(im('adv-08',38,196,66),[[0,{}],[49,{r:0}],[52,{r:-9}],[56,{r:0}],...[0,1,2,3].flatMap((i):Frame[]=>[[66+i*5,{x:i*45,y:0}],[68.5+i*5,{x:i*45+22,y:-26}],[71+i*5,{x:(i+1)*45,y:0}]]),[92,{x:180}],[95,{o:0}],[97,{x:0,o:0}]],'ease-in-out')},

  'conversa-fiada':()=>{const X=[54,150,246],F=['adv-03','adv-07','adv-12'],T=['Dor no pé','Livro velho','Tempero'];
 return mesa+mv(`<rect x="50" y="10" width="200" height="42" rx="14" fill="#111"/>${tx('Alfarrábio?',150,31,25,'#fff')}`,[[0,{s:0}],[2,{}],[6,{s:1}],[92,{}],[96,{s:0}]])
    +X.map((x,i)=>mv(im(F[i],x,206,i==1?82:78),i==2?[[0,{}],[58,{r:0}],[61,{r:-10,y:4}],[80,{}],[86,{r:0,y:0}]]:hop(14+i*5,62),'ease-in-out')).join('')
    +X.map((x,i)=>i==1?mv(cd(x,110,88,82,['2','Livro','velho'],20),[[0,{s:0}],[20,{}],[25,{s:1}],[58,{}],[62,{s:1.22}],[92,{}],[96,{s:0}]])
      :mv(cd(x,110,88,82,[String(i+1),...T[i].split(/ (?=no)/)],18),[[0,{s:0}],[16+i*5,{}],[21+i*5,{s:1}],[44+i*3,{r:0}],[47+i*3,{r:i?14:-14,y:10}],[56,{o:1}],[60,{o:.35}],[92,{}],[96,{s:0,r:0,y:0}],[98,{o:1}]])).join('')
    +say('É a 3!',246,170,72,34,54,18,{ tail: 246 })+say('Achei!',62,168,76,64,88,19,{ tail: 54 })+drop(280,176,60,84)},
  'na-medida':()=>{const V=62,at=(v:number,r:number)=>{const a=Math.PI*(1-v/100);return `${(105+r*Math.cos(a)).toFixed(1)} ${(105-r*Math.sin(a)).toFixed(1)}`};
 const slice=(a:number,b:number)=>`M105 105L${at(a,105)}A105 105 0 0 1 ${at(b,105)}Z`;
 const ticks=(c:string)=>[10,20,30,40,50,60,70,80,90].map(v=>`<path d="M${at(v,100)}L${at(v,88)}" stroke="${c}" stroke-width="3"/>`).join('');
 // O círculo invisível faz a peça girar em volta do eixo.
 const needle=(v:number,color:string,t:number)=>mv(`<circle cx="150" cy="123" r="96" fill="none"/><path d="M144 123L148.5 30h3L156 123z" fill="${color}" stroke="#fff" stroke-width="2.5"/>`,[[0,{r:-90,o:0}],[t,{}],[t+1,{o:1}],[t+7,{r:v*1.8-90}],[92,{}],[95,{o:0}]]);
 const P:[number,string,number,string,number][]=[[132,'adv-05',60,'#F4B53F',28],[194,'adv-10',36,'#3E8FD0',36],[256,'adv-03',70,'#E14B33',44]];
 return mesa+`<svg x="45" y="18" width="210" height="105" viewBox="0 0 210 105"><path d="${slice(0,100)}" fill="#F6F2EA"/><path d="${slice(V-20,V+20)}" fill="#EBA9D3"/><path d="${slice(V-12,V+12)}" fill="var(--table)"/><path d="${slice(V-5,V+5)}" fill="#111"/>${ticks('#1114')}`
    +mv(`<circle cx="105" cy="105" r="105" fill="none"/><path d="${slice(0,100)}" fill="var(--card)"/>${ticks('#111')}`,[[0,{}],[54,{r:0}],[56,{r:-4}],[58,{r:4}],[60,{r:-2}],[68,{r:180}],[93,{}],[97,{r:0}]],'ease-in-out')+'</svg>'
    +P.map(([,,v,c,t])=>needle(v,c,t)).join('')+'<circle cx="150" cy="123" r="13" fill="#111"/>'
    +tx('Vergonha',72,146,19,'#fff')+tx('Orgulho',232,146,19,'#fff')
    +mv(im('adv-08',48,212,74),hop(10,76),'ease-in-out')+P.map(([x,f,v,,t])=>mv(im(f,x,216,62),v>50?hop(t,72):hop(t),'ease-in-out')).join('')
    +say('Karaokê!',64,177,104,8,50,19,{ tail: 48 })
    +mv(`<rect x="106" y="162" width="52" height="34" rx="17" fill="#111"/>${tx('+4',132,179,21,'var(--card)')}`,[[0,{s:0}],[70,{}],[74,{s:1.2}],[77,{s:1}],[92,{}],[95,{s:0}]])
    +mv(`<rect x="230" y="162" width="52" height="34" rx="17" fill="#fff"/>${tx('+3',256,179,21)}`,[[0,{s:0}],[73,{}],[77,{s:1.2}],[80,{s:1}],[92,{}],[95,{s:0}]])},

  'amigo-da-onca':()=>{const H:[number,number,string][]=[[48,66,'adv-02'],[48,206,'adv-05'],[252,206,'adv-08']],T=[248,70];
 return mesa+H.map(([x,y,f],i)=>mv(im(f,x,y,76),hop(28+i*8,74+i*2),'ease-in-out')).join('')
    +mv(im('adv-04',T[0],T[1],80),[[0,{}],[33,{sy:1,y:0}],[35,{sy:.75,y:8}],[38,{sy:1,y:0}],[41,{}],[43,{sy:.72,y:9}],[46,{sy:1,y:0}],[49,{}],[51,{sy:.66,y:11}],[54,{sy:1,y:0}],[58,{sx:1}],[60,{sx:0}],[96,{}]],'ease-in-out')
    +H.map(([x,y],i)=>mv(cd(x,y,40,54,'?',26),[[0,{s:0}],[27+i*8,{}],[29+i*8,{s:1}],[35+i*8,{x:T[0]-x-12+i*12,y:T[1]-y-2,r:-16+i*16}],[59,{}],[61,{s:0}]],'ease-in')).join('')
    +mv(cd(150,132,124,158,['Quem','fugiria','do zumbi?'],23),[[0,{y:-260,r:-14}],[3,{}],[8,{y:0,r:0}],[23,{}],[27,{s:0}],[97,{o:0}]])
    +boom(150,136,122,60,92)+mv(crown(150,38,54),[[0,{y:-120}],[68,{}],[73,{y:0}],[92,{}],[96,{y:-120}]],'cubic-bezier(.5,1.5,.6,1)')+mv(art(150,146,158),[[0,{s:0,x:98,y:-70}],[60,{}],[66,{s:1,x:0,y:0}],[74,{r:-5}],[80,{r:5}],[86,{r:0}],[92,{}],[95,{s:0}]])},
}

export const SCENES: Record<string, { html: string; css: string }> = Object.fromEntries(
  Object.entries(DRAW).map(([modeId, draw]) => {
    keyframes = ''
    const html = draw()
    return [modeId, { html, css: keyframes }]
  }),
)
