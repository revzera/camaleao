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

const DISC: Record<string, string> = {
  'peter-pan': '#3A47A6', saci: '#F4B53F', iara: '#C0418A', dracula: '#E14B33', 'chapeuzinho-vermelho': '#3E8FD0', frankenstein: '#7A4FB5',
  'rei-arthur': '#1E8F76', medusa: '#7A4FB5', curupira: '#3E8FD0', cinderela: '#8A9A3B', pinoquio: '#1E8F76',
}
const im = (face: string, x: number, y: number, w: number) =>
  `<circle cx="${x}" cy="${y}" r="${w / 2}" fill="${DISC[face]}"/><image href="/faces/${face}.svg" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"/>`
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

  'word-hint':()=>{const X=[42,114,186,258],F=['saci','chapeuzinho-vermelho','cinderela','rei-arthur'];
 return mesa+X.map((x,i)=>i==2?mv(im(F[2],x,200,74),[...shk(50),[66,{sx:1}],[68,{sx:0}],[97,{}]],'ease-in-out'):mv(im(F[i],x,200,74),hop(58+i*2,76),'ease-in-out')).join('')
    +X.map((x,i)=>flip(x,108,60,80,'word-hint',i==2?cd(x,108,60,80,'?',46,1):cd(x,108,60,80,'Praia',17.5),3+i*2,13+i*3,30)).join('')
    +say('Areia',46,138,72,34,60)+say('Sol',114,112,56,40,60)+say('Neve?',186,138,74,46,64,19,{ dark: true })+drop(222,170,48,63)
    +boom(186,150,96,67,92)+mv(art(186,146,136),[[0,{s:0,r:-25}],[68,{}],[73,{s:1,r:0}],[78,{r:-5}],[84,{r:5}],[90,{r:0}],[94,{s:0}]])},

  'hidden-name':()=>{const X=[52,150,248],F=['pinoquio','curupira','frankenstein'];
 return mesa+mv('<path d="M150 -30L92 262h116z" fill="#fff" opacity=".17"/>',[[0,{x:-98,o:0}],[8,{o:1}],[22,{}],[27,{x:0}],[38,{}],[43,{x:98}],[93,{}],[96,{o:0}]],'ease-in-out')
    +X.map((x,i)=>mv(im(F[i],x,196,i==2?88:80),i==2?shk(66):hop(20+i*17,64+i*2),'ease-in-out')).join('')
    +mv('<g stroke="#111" stroke-width="4"><circle cx="233" cy="194" r="14" fill="#fff"/><circle cx="265" cy="194" r="14" fill="#fff"/><circle cx="237" cy="195" r="4.500" fill="#111"/><circle cx="269" cy="195" r="4.500" fill="#111"/></g><path d="M249 214c9-9 26-3 28 9-10-5-20 1-28-4-8 5-18-1-28 4 2-12 19-18 28-9z" fill="#111"/><path d="M249 196c9 10 9 16 0 16s-9-6 0-16z" fill="var(--card)" stroke="#111" stroke-width="3"/>',[[0,{}],[58,{y:0,r:0}],[62,{y:-14,r:8}],[72,{y:140,r:50}],[94,{o:0}],[97,{y:0,r:0,o:0}]],'ease-in')
    +flip(X[0],92,68,88,'hidden-name',cd(X[0],92,68,88,'Messi',18),2,16,93)+flip(X[1],92,68,88,'hidden-name',cd(X[1],92,68,88,'Messi',18),4,33,93)+boom(248,88,74,56,92)+flip(X[2],92,68,88,'hidden-name',cd(X[2],92,68,88,'LeBron',15.5,1),6,50,93,[[58,{s:1.18,r:6,x:-8}],[70,{r:-5}],[82,{r:6}]])},

  'top10-duvido':()=>{const row=(i:number,t:string,w=0)=>`<rect x="66" y="${20+i*36}" width="168" height="31" rx="9" fill="${w?'#fff':'#111'}"/><text x="78" y="${42+i*36}" font-size="19" fill="${w?'#111':'var(--card)'}">${i+1}</text><text x="104" y="${42+i*36}" font-size="18" fill="${w?'#111':'#fff8'}">${t}</text>`;
 return mesa+row(1,'?????')+row(2,'?????')+mv(row(0,'?????'),[[0,{}],[48,{sy:1}],[51,{sy:0}],[95,{}]],'ease-in-out')+mv(row(0,'Ivete Sangalo',1),[[0,{sy:0}],[51,{}],[54,{sy:1,s:1.1}],[60,{s:1}],[92,{}],[95,{sy:0}]])
    +mv(im('chapeuzinho-vermelho',56,204,82),hop(8,58,66),'ease-in-out')+mv(im('medusa',244,204,82),[[0,{}],[25,{r:0}],[29,{r:-12,s:1.1}],[46,{r:0,s:1}],[62,{}],[64,{r:9}],[67,{r:-9}],[70,{r:0,y:0}],[74,{y:8,sy:.92}],[92,{y:0,sy:1}]],'ease-in-out')
    +say('Ivete!',72,146,84,9,46,20,{ tail: 62 })
    +mv(`<g transform="rotate(-8 190 146)"><rect x="118" y="122" width="150" height="46" rx="12" fill="var(--card)" stroke="#111" stroke-width="4"/>${tx('DUVIDO!',193,145,29)}</g>`,[[0,{s:3,o:0}],[25,{}],[29,{s:.92,o:1}],[31,{s:1}],[48,{}],[51,{s:0}],[98,{o:0}]],'ease-in')
    +[0,1].map(i=>heart(228+i*30,238,0)).join('')+heart(228,238,1)+mv(heart(258,238,1),[[0,{}],[64,{}],[67,{s:1.5}],[72,{s:0}],[96,{}]])+heart(40,238,1)+heart(70,238,1)},

  'quem-sabe-mais':()=>{const P:[number,string,string][]=[[58,'iara','150'],[160,'saci','198'],[243,'chapeuzinho-vermelho','230']];
 return `<rect x="20" y="14" width="260" height="42" rx="12" fill="#111"/>${tx('Quantos ossos a gente tem?',150,35,18,'#fff')}<path d="M14 206H286" stroke="var(--card)" stroke-width="7" stroke-linecap="round"/>`
    +mv(coin(130,112),[[0,{s:0,y:30}],[72,{}],[77,{s:1,y:0}],[93,{}],[96,{s:0}]])+mv(coin(160,98,16),[[0,{s:0,y:30}],[69,{}],[74,{s:1,y:0}],[93,{}],[96,{s:0}]])+mv(coin(190,112),[[0,{s:0,y:30}],[75,{}],[80,{s:1,y:0}],[93,{}],[96,{s:0}]])
    +P.map(([x,f,t],i)=>mv(im(f,x,166,76)+tx(t,x,234,23,'#fff'),i==2?[[0,{y:-220}],[17,{}],[22,{y:0}],[58,{r:0}],[61,{r:14}],[64,{r:-8}],[72,{r:70,y:150,x:30}],[95,{o:0}]]:[[0,{y:-220}],[7+i*5,{}],[12+i*5,{y:0}],...((i?[[68,{y:0}],[71,{y:-12}],[74,{y:0}]]:[]) as Frame[]),[93,{y:0}],[97,{y:-220}]],'cubic-bezier(.4,1.2,.6,1)')).join('')
    +mv(`<path d="M180 84V214" stroke="#fff" stroke-width="5"/><rect x="146" y="66" width="68" height="36" rx="10" fill="#fff"/>${tx('206',180,84,24)}`,[[0,{x:-260}],[36,{}],[44,{x:70}],[52,{x:-24}],[58,{x:0}],[64,{o:1}],[67,{o:.0}],[96,{}]],'ease-in-out')+mv(`<path d="M180 190V214" stroke="#fff" stroke-width="5"/>`,[[0,{o:0}],[65,{}],[67,{o:1}],[93,{}],[95,{o:0}]])},

  'who-knows-you':()=>{const pill=(t:string,a:number,b:number)=>mv(`<rect x="34" y="12" width="232" height="38" rx="19" fill="#111"/>${tx(t,150,31,19,'#fff')}`,[[0,{s:0}],[a,{}],[a+3,{s:1}],[b,{}],[b+3,{s:0}]]);
 const pair=(l:string,r:string,a:number,t:number,b:number)=>flip(88,104,82,76,'who-knows-you',cd(88,104,82,76,l,23),a,t,b)+flip(212,104,82,76,'who-knows-you',cd(212,104,82,76,r,23),a+1,t+1,b);
 return mesa+pill('Comida favorita?',1,40)+pill('Viagem dos sonhos?',44,92)+pair('Pizza','Sushi',4,16,38)+pair('Japão','Japão',47,59,92)
    +mv(im('curupira',88,204,92),[[0,{}],[24,{r:0}],[27,{r:-10,x:-12}],[36,{}],[40,{r:0,x:0}],[66,{}],[70,{x:26,r:8}],[72,{x:18}],[90,{}],[94,{x:0,r:0}]],'ease-in-out')+mv(im('iara',212,204,92),[[0,{}],[24,{r:0}],[27,{r:10,x:12}],[36,{}],[40,{r:0,x:0}],[66,{}],[70,{x:-26,r:-8}],[72,{x:-18}],[90,{}],[94,{x:0,r:0}]],'ease-in-out')
    +mv('<path d="M133 90l34 34M167 90l-34 34" stroke="#111" stroke-width="17" stroke-linecap="round"/><path d="M133 90l34 34M167 90l-34 34" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',[[0,{s:0}],[23,{}],[26,{s:1.2}],[28,{s:1}],[37,{}],[40,{s:0}]])+boom(150,166,58,69,90)+mv(tx('+5',148,166,42),[[0,{s:0}],[69,{}],[73,{s:1.25}],[76,{s:1}],[90,{}],[93,{s:0}]])},

  'who-am-i':()=>mesa+mv(im('rei-arthur',38,182,66),hop(22,74),'ease-in-out')+mv(im('pinoquio',262,182,66),hop(46,76),'ease-in-out')+boom(150,120,124,64,92)
    +mv(im('peter-pan',150,152,128),[[0,{}],[8,{r:0}],[12,{r:-7}],[28,{}],[32,{r:7}],[54,{}],[60,{r:0}],[64,{y:-10}],[68,{y:0}],[74,{y:-8}],[78,{y:0}]],'ease-in-out')
    +mv(bk(150,56,96,68,'quem'),[[0,{}],[60,{sx:1}],[62,{sx:0}],[96,{}]],'ease-in-out').replace(/<g class/,'<g data-x class').slice(0,0)
    +mv(cd(150,56,104,68,'Batman',23),[[0,{r:-4}],[8,{r:4}],[16,{r:-4}],[24,{r:4}],[32,{r:-4}],[40,{r:4}],[48,{r:-4}],[60,{r:0}],[66,{y:-4,s:1.16}],[92,{}],[97,{r:-4,y:0,s:1}]],'ease-in-out')
    +say('Eu voo?',150,234,100,7,26,20, { tail: null })+say('Não!',46,122,66,16,28,20)+say('Uso máscara?',150,234,146,31,54,20, { tail: null })+say('Sim!',254,122,66,41,56,20)+mv(`<rect x="62" y="212" width="176" height="44" rx="22" fill="#111"/>${tx('Sou o Batman!',150,234,23,'#fff')}`,[[0,{s:0}],[61,{}],[65,{s:1.12}],[68,{s:1}],[92,{}],[95,{s:0}]]),

  'pistas':()=>{const line=(n:number,t:string,i:number,a:number)=>mv(`<circle cx="62" cy="${36+i*31}" r="12" fill="var(--card)"/>${tx(String(n),62,36+i*31,15)}<text x="84" y="${42+i*31}" font-size="15.5" fill="#fff">${t}</text>`,[[0,{o:0,x:-16}],[a,{}],[a+3,{o:1,x:0}],[92,{}],[95,{o:0}]]);
 const house=(i:number)=>`<rect x="${18+i*45}" y="216" width="39" height="34" rx="8" fill="${i==5?'var(--card)':'#0005'}"/>${tx(i==5?'★':String(i+1),37.5+i*45,233,16,i==5?'#111':'#fffb')}`;
 return `<rect x="38" y="10" width="224" height="112" rx="14" fill="#111"/>`+[0,1,2,3,4,5].map(house).join('')
    +line(7,'Visto casaco amarelo',0,5)+line(2,'Sou parente da grama',1,20)+line(9,'Macaco me adora',2,35)
    +mv(im('chapeuzinho-vermelho',218,184,62),hop(24,70),'ease-in-out')+mv(im('curupira',264,176,62),hop(39,74),'ease-in-out')
    +say('Banana!',94,142,96,49,64,21,{ tail: 66 })
    +mv(im('rei-arthur',38,196,66),[[0,{}],[49,{r:0}],[52,{r:-9}],[56,{r:0}],...[0,1,2,3].flatMap((i):Frame[]=>[[66+i*5,{x:i*45,y:0}],[68.5+i*5,{x:i*45+22,y:-26}],[71+i*5,{x:(i+1)*45,y:0}]]),[92,{x:180}],[95,{o:0}],[97,{x:0,o:0}]],'ease-in-out')},

  'conversa-fiada':()=>{const X=[54,150,246],F=['iara','frankenstein','pinoquio'],T=['Dor no pé','Livro velho','Tempero'];
 return mesa+mv(`<rect x="50" y="10" width="200" height="42" rx="14" fill="#111"/>${tx('Alfarrábio?',150,31,25,'#fff')}`,[[0,{s:0}],[2,{}],[6,{s:1}],[92,{}],[96,{s:0}]])
    +X.map((x,i)=>mv(im(F[i],x,206,i==1?82:78),i==2?[[0,{}],[58,{r:0}],[61,{r:-10,y:4}],[80,{}],[86,{r:0,y:0}]]:hop(14+i*5,62),'ease-in-out')).join('')
    +X.map((x,i)=>i==1?mv(cd(x,110,88,82,['2','Livro','velho'],20),[[0,{s:0}],[20,{}],[25,{s:1}],[58,{}],[62,{s:1.22}],[92,{}],[96,{s:0}]])
      :mv(cd(x,110,88,82,[String(i+1),...T[i].split(/ (?=no)/)],18),[[0,{s:0}],[16+i*5,{}],[21+i*5,{s:1}],[44+i*3,{r:0}],[47+i*3,{r:i?14:-14,y:10}],[56,{o:1}],[60,{o:.35}],[92,{}],[96,{s:0,r:0,y:0}],[98,{o:1}]])).join('')
    +say('É a 3!',246,170,72,34,54,18,{ tail: 246 })+say('Achei!',62,168,76,64,88,19,{ tail: 54 })+drop(280,176,60,84)},
  stop:()=>{const T=['Nome','Comida','Lugar','Animal'],A=['Maria','Milho','Manaus','Macaco'],X=[88,212],Y=[84,132];
 return mesa+mv(`<rect x="126" y="8" width="48" height="50" rx="11" fill="#fff"/>${tx('M',150,33,38)}`,[[0,{s:0}],[4,{}],[9,{s:1.15}],[12,{s:1}],[92,{}],[96,{s:0}]])
    +T.map((t,i)=>{const x=X[i%2],y=Y[i>>1];return `<rect x="${x-58}" y="${y-21}" width="116" height="42" rx="11" fill="#111"/>${tx(t,x,y,17,'var(--card)')}`
      +mv(`<rect x="${x-58}" y="${y-21}" width="116" height="42" rx="11" fill="#fff"/>${tx(A[i],x,y,20)}`,[[0,{s:0}],[18+i*9,{}],[22+i*9,{s:1}],[92,{}],[95,{s:0}]])}).join('')
    +mv(im('chapeuzinho-vermelho',150,212,80),[[0,{}],[54,{y:0}],[58,{y:-12}],[62,{y:0}]],'ease-in-out')+mv(im('curupira',48,212,68),hop(24,58),'ease-in-out')+mv(im('iara',252,212,68),hop(30,72),'ease-in-out')
    +mv(`<rect x="52" y="66" width="196" height="84" rx="24" fill="#111"/>${tx('STOP!',150,108,62,'var(--card)')}`,[[0,{s:0,r:-6}],[56,{}],[60,{s:1.15}],[63,{s:1}],[84,{}],[88,{s:0}]])},
  'quem-da-menos':()=>{const pip=(i:number)=>mv(`<circle cx="${114+i*36}" cy="126" r="14" fill="#fff"/>${tx(String(i+1),114+i*36,127,18)}`,[[0,{s:0}],[48,{}],[52,{s:1}],[92,{}],[96,{s:0}]]);
 return mesa+mv(cd(150,60,132,70,['Vulcão'],32),[[0,{s:0}],[5,{}],[10,{s:1}],[92,{}],[96,{s:0}]])
    +mv(im('chapeuzinho-vermelho',52,204,80),hop(18,60),'ease-in-out')+mv(im('curupira',248,204,80),hop(30,40),'ease-in-out')
    +say('Em 4!',70,142,80,14,28,22,{ tail: 56 })+say('Em 3!',230,142,80,26,40,22,{ tail: 244 })+say('Duvido!',76,142,98,38,49,22,{ tail: 56 })
    +pip(0)+pip(1)+pip(2)+say('Lava...',222,162,88,55,68,20,{ tail: 246 })
    +mv(im('rei-arthur',150,206,82),[...shk(56),[72,{y:0}],[76,{y:-14}],[80,{y:0}]],'ease-in-out')+say('Vulcão!',150,146,112,72,91,24,{ tail: 150 })},
  'ranking-maluco':()=>{const Y=[34,68,102],A=['Pizza','Fila','Karaokê'];
 const row=(i:number)=>`<rect x="78" y="${Y[i]-15}" width="144" height="30" rx="10" fill="#fff"/><text x="90" y="${Y[i]+6}" font-size="18" fill="#111">${i+1}º</text>`;
 return mesa+Y.map((y,i)=>mv(`<rect x="78" y="${y-15}" width="144" height="30" rx="10" fill="#111"/><text x="90" y="${y+6}" font-size="18" fill="var(--card)">${i+1}º</text>${tx('?',168,y,20,'var(--card)')}`,[[0,{sy:1}],[66-i*13,{}],[68-i*13,{sy:0}],[95,{}]],'ease-in-out')+mv(row(i)+tx(A[i],168,y,17),[[0,{sy:0}],[68-i*13,{}],[71-i*13,{sy:1}],[92,{}],[95,{sy:0}]])).join('')
    +mv(im('chapeuzinho-vermelho',150,204,92),[...shk(8),[62,{y:0}],[66,{y:-12}],[70,{y:0}]],'ease-in-out')+mv(im('curupira',44,206,72),hop(24,58),'ease-in-out')+mv(im('iara',256,206,72),hop(30,72),'ease-in-out')
    +say('Pizza?',50,146,80,14,34,19,{ tail: 46 })+say('Fila!',250,146,68,20,38,19,{ tail: 254 })
    +([[2,'curupira',42],[1,'iara',55],[1,'curupira',56],[0,'iara',70]] as [number,string,number][]).map(([i,f,t])=>mv(im(f,f==='iara'?244:56,Y[i],28),[[0,{s:0}],[t,{}],[t+4,{s:1}],[92,{}],[95,{s:0}]])).join('')},

  'na-medida':()=>{const V=62,R=118,X=150,Y=146,at=(v:number,r:number)=>{const a=Math.PI*(1-v/100);return [+(X+r*Math.cos(a)).toFixed(1),+(Y-r*Math.sin(a)).toFixed(1)]};
 const slice=(a:number,b:number)=>`M${X} ${Y}L${at(a,R)}A${R} ${R} 0 0 1 ${at(b,R)}Z`;
 const ticks=(c:string)=>[10,20,30,40,50,60,70,80,90].map(v=>`<path d="M${at(v,R-5)}L${at(v,R-17)}" stroke="${c}" stroke-width="3"/>`).join('');
 // O círculo invisível faz a peça girar em volta do eixo.
 const around=(html:string)=>`<circle cx="${X}" cy="${Y}" r="${R}" fill="none"/>${html}`;
 const needle=(v:number,color:string,t:number)=>mv(around(`<path d="M${X-5} ${Y}L${X-1.5} ${Y-R+3}h3L${X+5} ${Y}z" fill="${color}" stroke="#fff" stroke-width="2.5"/>`),[[0,{r:-90,o:0}],[t,{}],[t+1,{o:1}],[t+7,{r:v*1.8-90}],[92,{}],[95,{o:0}]]);
 // Rosto em pé na ponta do próprio ponteiro.
 const head=(v:number,f:string,color:string,t:number)=>{const [x,y]=at(v,R-32);return mv(`<circle cx="${x}" cy="${y}" r="23" fill="${color}" stroke="#fff" stroke-width="3"/>${im(f,x,y,38)}`,[[0,{s:0}],[t+6,{}],[t+10,{s:1}],...(v===V?[[74,{s:1}],[77,{s:1.25}],[81,{s:1}]] as Frame[]:[]),[92,{}],[95,{s:0}]])};
 const plus=(v:number,text:string,dark:boolean,t:number,dx=2)=>{const [x,y]=at(v,R-32);return mv(`<rect x="${x+dx}" y="${y+5}" width="38" height="26" rx="13" fill="${dark?'#111':'#fff'}"/>${tx(text,x+dx+19,y+18,18,dark?'var(--card)':'#111')}`,[[0,{s:0}],[t,{}],[t+4,{s:1}],[92,{}],[95,{s:0}]])};
 const P:[number,string,string,number][]=[[28,'curupira','#3E8FD0',30],[82,'iara','#E14B33',36],[V,'chapeuzinho-vermelho','#F4B53F',42]];
 return mesa+`<path d="${slice(0,100)}" fill="#F6F2EA" stroke="#111" stroke-width="7"/><path d="${slice(V-20,V+20)}" fill="#EBA9D3"/><path d="${slice(V-12,V+12)}" fill="var(--table)"/><path d="${slice(V-5,V+5)}" fill="#111"/>${ticks('#1114')}`
    // A tampa gira pra baixo da base, onde o recorte esconde.
    +`<svg x="0" y="0" width="300" height="${Y}" viewBox="0 0 300 ${Y}">${mv(around(`<path d="${slice(0,100)}" fill="var(--card)"/>${ticks('#111')}`),[[0,{}],[56,{r:0}],[58,{r:-4}],[60,{r:4}],[62,{r:-2}],[70,{r:180}],[95,{}],[99,{r:0}]],'ease-in-out')}</svg>`
    +P.map(([v,,c,t])=>needle(v,c,t)).join('')+P.map(([v,f,c,t])=>head(v,f,c,t)).join('')+`<circle cx="${X}" cy="${Y}" r="13" fill="#111"/>`
    +tx('Péssimo',72,167,20,'#fff')+tx('Perfeito',236,167,20,'#fff')
    +mv(im('rei-arthur',50,220,76),hop(8,76),'ease-in-out')
    +mv(`<path d="M104 208l-20 10 22 6z" fill="#fff"/><rect x="98" y="194" width="196" height="42" rx="21" fill="#fff"/>${tx('Comer pizza de ontem',196,214,18)}`,[[0,{s:0}],[8,{}],[12,{s:1}],[92,{}],[95,{s:0}]])
    +plus(V,'+4',true,74,-42)+plus(82,'+1',false,77)},

  'amigo-da-onca':()=>{const H:[number,number,string][]=[[48,66,'saci'],[48,206,'chapeuzinho-vermelho'],[252,206,'rei-arthur']],T=[248,70];
 return mesa+H.map(([x,y,f],i)=>mv(im(f,x,y,76),hop(28+i*8,74+i*2),'ease-in-out')).join('')
    +mv(im('dracula',T[0],T[1],80),[[0,{}],[33,{sy:1,y:0}],[35,{sy:.75,y:8}],[38,{sy:1,y:0}],[41,{}],[43,{sy:.72,y:9}],[46,{sy:1,y:0}],[49,{}],[51,{sy:.66,y:11}],[54,{sy:1,y:0}],[58,{sx:1}],[60,{sx:0}],[96,{}]],'ease-in-out')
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
