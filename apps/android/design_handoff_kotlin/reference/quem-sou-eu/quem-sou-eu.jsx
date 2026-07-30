// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem Sou Eu?" — telas (protótipo festa)
// Componentes inline (Ico, Button, Badge, Avatar) + fluxo:
// Lobby (escolher método) · Sorteio+votação · Espera do alvo ·
// Tela principal (3 variações) · Encerrar (host) · Revelação final.
// Carregado por quem-sou-eu.html via <script type="text/babel" src>.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({ name, size = 20, color = 'var(--ink)', style }) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return <span aria-hidden="true" style={{ display:'inline-block', width:size, height:size, flexShrink:0, backgroundColor:color, WebkitMask:`${url} center / contain no-repeat`, mask:`${url} center / contain no-repeat`, ...style }} />;
}
const PCOLOR = { tomato:'#E14B33', marigold:'#F4B53F', teal:'#1E8F76', indigo:'#3A47A6', magenta:'#C0418A', sky:'#3E8FD0', plum:'#7A4FB5', olive:'#8A9A3B' };
const MODE_COLOR = 'plum'; // cor de destaque do modo "Quem Sou Eu?"

function Button({ children, variant='primary', size='md', full=false, disabled=false, onClick, style }) {
  const [p, setP] = React.useState(false);
  const pads = { sm:'8px 16px', md:'13px 22px', lg:'16px 26px' }, fs = { sm:14, md:16, lg:18 };
  const skins = { primary:{background:'var(--ink)',color:'var(--paper)'}, accent:{background:'var(--plum)',color:'var(--paper)'}, gold:{background:'var(--marigold)',color:'var(--ink)'}, secondary:{background:'var(--paper)',color:'var(--ink)'} };
  return <button type="button" disabled={disabled} onClick={onClick} onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)} onMouseLeave={()=>setP(false)}
    style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:8, width:full?'100%':'auto', fontFamily:'var(--font-display)', fontWeight:700, letterSpacing:'-0.01em', border:'2.5px solid var(--ink)', borderRadius:14, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.45:1, boxShadow:p?'1px 1px 0 var(--ink)':'4px 4px 0 var(--ink)', transform:p?'translate(2px,2px)':'none', transition:'transform .12s, box-shadow .12s', padding:pads[size], fontSize:fs[size], ...skins[variant], ...style }}>{children}</button>;
}
function Badge({ children, tone='gold', icon=null, style }) {
  const tones = { gold:{background:'var(--marigold)',color:'var(--ink)'}, neutral:{background:'var(--paper-3)',color:'var(--ink)'}, paper:{background:'var(--paper)',color:'var(--ink)'}, plum:{background:'var(--plum)',color:'var(--paper)'}, tomato:{background:'var(--tomato)',color:'var(--paper)'} };
  return <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 9px', borderRadius:8, border:'2px solid var(--ink)', fontFamily:'var(--font-display)', fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', lineHeight:1.2, whiteSpace:'nowrap', ...tones[tone], ...style }}>{icon}{children}</span>;
}
function Avatar({ nick='?', color='tomato', size=44, shadow=true, connected=null, tilt=0, ring=false, dim=false }) {
  const init = (nick||'?').slice(0,1).toUpperCase(), hex = PCOLOR[color]||color;
  const dot = Math.max(11, Math.round(size*0.3)), sh = Math.max(2, Math.round(size*0.07));
  return <span style={{ position:'relative', display:'inline-block', flexShrink:0, width:size, height:size, transform:tilt?`rotate(${tilt}deg)`:'none', opacity:dim?0.4:1 }}>
    <span style={{ display:'flex', alignItems:'center', justifyContent:'center', width:size, height:size, boxSizing:'border-box', background:hex, color:'var(--ink)', border:ring?'3.5px solid var(--ink)':'2.5px solid var(--ink)', borderRadius:Math.round(size*0.32), boxShadow:shadow?`${sh}px ${sh}px 0 var(--ink)`:'none', fontFamily:'var(--font-display)', fontWeight:800, fontSize:Math.round(size*0.42), letterSpacing:'-0.02em' }}>{init}</span>
    {connected!==null && <span style={{ position:'absolute', right:-3, bottom:-3, width:dot, height:dot, borderRadius:9999, background:connected?'var(--teal)':'var(--paper-3)', border:'2px solid var(--ink)' }} />}
  </span>;
}
function Footer({ children }) {
  return <div style={{ padding:'12px 18px 18px', flexShrink:0, borderTop:'2px solid var(--paper-3)', background:'var(--paper)' }}>{children}</div>;
}
function TopBar({ tag, sub, onHelp, hintHelp }) {
  return <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 18px', background:'var(--plum)', borderBottom:'2.5px solid var(--ink)', flexShrink:0 }}>
    <div><div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--paper)', opacity:0.85 }}>{sub}</div>
    <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, color:'var(--paper)', lineHeight:1 }}>{tag}</div></div>
    {onHelp ? (
      <span style={{ position:'relative' }}>
        <button aria-label="Como jogar" onClick={onHelp} style={{ width:38, height:38, borderRadius:11, border:'2.5px solid var(--ink)', background:'var(--paper)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'2px 2px 0 var(--ink)', cursor:'pointer' }}><Ico name="help-circle" size={18} /></button>
        {hintHelp && <span style={{ position:'absolute', top:-4, right:-4, width:13, height:13, borderRadius:99, background:'var(--marigold)', border:'2px solid var(--ink)' }} />}
      </span>
    ) : (
      <span style={{ width:38, height:38, borderRadius:11, border:'2.5px solid var(--ink)', background:'var(--paper)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'2px 2px 0 var(--ink)' }}><Ico name="drama" size={18} /></span>
    )}
  </div>;
}

// ── dados de exemplo ──
const PLAYERS = [
  { id:'bia',  nick:'Bia',  color:'indigo',  isMe:true },
  { id:'leo',  nick:'Léo',  color:'tomato' },
  { id:'ana',  nick:'Ana',  color:'teal' },
  { id:'rafa', nick:'Rafa', color:'marigold' },
  { id:'duda', nick:'Duda', color:'sky' },
];
const CHAR_OPTIONS = [
  { name:'Sherlock Holmes', slot:'opt-sherlock' },
  { name:'Beyoncé', slot:'opt-beyonce' },
  { name:'Albert Einstein', slot:'opt-einstein' },
];
const REVEAL_DATA = [
  { p:PLAYERS[0], char:'Cleópatra', slot:'char-cleopatra', notes:'egípcia, poderosa, morreu de picada de cobra (acho)' },
  { p:PLAYERS[1], char:'Batman', slot:'char-batman', notes:'rico, usa máscara, tem uma "arma" secreta, cidade grande' },
  { p:PLAYERS[2], char:'Frida Kahlo', slot:'char-frida', notes:'mulher, pintora, sofreu um acidente, sobrancelha marcante' },
  { p:PLAYERS[3], char:'Elon Musk', slot:'char-elon', notes:'empresário, polêmico, foguetes, muito rico' },
  { p:PLAYERS[4], char:'Harry Potter', slot:'char-harry', notes:'bruxo, órfão, cicatriz, óculos' },
];

// Retrato do personagem — <image-slot> circular quando usePhotos está ligado,
// senão cai pro selo com iniciais (mesmo vocabulário do resto do app).
function CharPortrait({ slotId, label, size = 44, usePhotos }) {
  if (!usePhotos) {
    return <span style={{ width:size, height:size, borderRadius:'50%', border:'2.5px solid var(--ink)', background:'var(--paper-3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontFamily:'var(--font-display)', fontWeight:800, fontSize:Math.round(size*0.4), color:'var(--ink)' }}>{(label||'?').slice(0,1)}</span>;
  }
  return <span style={{ width:size, height:size, borderRadius:'50%', border:'2.5px solid var(--ink)', overflow:'hidden', flexShrink:0, display:'inline-block' }}>
    <image-slot id={slotId} shape="circle" placeholder="Foto" style={{ width:'100%', height:'100%' }}></image-slot>
  </span>;
}

// Retrato retangular grande (não redondo) — usado nos cards de grade
// (votação e tela principal). Sem foto, cai num bloco com a inicial.
function CharPortraitRect({ slotId, label, usePhotos, height = 128 }) {
  if (!usePhotos) {
    return <span style={{ width:'100%', height, borderRadius:12, border:'2.5px solid var(--ink)', background:'var(--paper-3)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-display)', fontWeight:800, fontSize:Math.round(height*0.32), color:'var(--ink)' }}>{(label||'?').slice(0,1)}</span>;
  }
  return <span style={{ width:'100%', height, borderRadius:12, border:'2.5px solid var(--ink)', overflow:'hidden', display:'block' }}>
    <image-slot id={slotId} shape="rounded" radius="10" placeholder="Foto" style={{ width:'100%', height:'100%' }}></image-slot>
  </span>;
}

// ════════ 1. SORTEIO + VOTAÇÃO (grupo vota no personagem do alvo, em grade) ════════
function ScreenVote({ go, usePhotos }) {
  const [picked, setPicked] = React.useState(null);
  const target = PLAYERS[2]; // Ana é a vez
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <TopBar sub="Distribuindo personagens · 3 de 5" tag="Vote para a Ana" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:18 }}>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', marginBottom:18 }}>
        <Avatar nick={target.nick} color={target.color} size={64} tilt={-4} />
        <p style={{ fontSize:13, color:'var(--ink-soft)', fontWeight:600, margin:'10px 0 0', textAlign:'center', maxWidth:260 }}>A Ana não vê essas opções. Escolham juntos qual personagem combina mais com ela.</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11, maxWidth:280, margin:'0 auto' }}>
        {CHAR_OPTIONS.map((c,i)=>{
          const on = picked===i;
          return <button key={c.name} type="button" onClick={()=>setPicked(i)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:9, textAlign:'center', cursor:'pointer', background:on?'var(--plum)':'var(--paper)', color:on?'var(--paper)':'var(--ink)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:on?'4px 4px 0 var(--ink)':'2px 2px 0 var(--ink)', transform:on?'translate(-1px,-1px)':'translate(2px,2px)', padding:'14px 10px', transition:'all .12s', gridColumn: i===2 ? '1 / -1' : 'auto', width: i===2 ? 'calc(50% - 5.5px)' : 'auto', justifySelf: i===2 ? 'center' : 'stretch' }}>
            <CharPortraitRect slotId={c.slot} label={c.name} usePhotos={usePhotos} height={120} />
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:15.5, lineHeight:1.1 }}>{c.name}</span>
            {on && <Ico name="check" size={16} color="var(--paper)" />}
          </button>;
        })}
      </div>
      <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'center' }}>
        {PLAYERS.filter(p=>p.id!==target.id).map(p=>(<Avatar key={p.id} nick={p.nick} color={p.color} size={30} shadow={false} />))}
      </div>
      <p style={{ textAlign:'center', fontSize:12, color:'var(--ink-faint)', fontWeight:600, marginTop:6 }}>votando agora · empate resolvido por sorteio</p>
    </div>
    <Footer><Button variant="accent" full size="lg" disabled={picked===null} onClick={()=>go('wait-target')}>Confirmar voto</Button></Footer>
  </div>;
}

// ════════ 3. ESPERA DO ALVO (enquanto os outros votam / escrevem por ele) ════════
function ScreenWaitTarget({ go, method }) {
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <TopBar sub="Distribuindo personagens" tag="Sua vez" />
    <div style={{ flex:1, overflowY:'auto', padding:'22px 20px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center' }}>
      <div style={{ display:'inline-flex', width:72, height:72, borderRadius:20, border:'2.5px solid var(--ink)', background:'var(--plum)', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-4deg)' }}>
        <Ico name={method==='manual' ? 'pencil-line' : 'users-round'} size={32} color="var(--paper)" />
      </div>
      <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', color:'var(--ink)', margin:'18px 0 6px' }}>{method==='manual' ? 'Alguém está escolhendo seu personagem…' : 'O grupo está votando no seu personagem…'}</h2>
      <p style={{ fontSize:14, color:'var(--ink-soft)', fontWeight:500, margin:'0 0 6px', maxWidth:270, lineHeight:1.4 }}>Você não vê nada até a revelação. Nem quem, nem as opções.</p>
      <div style={{ display:'flex', gap:6, marginTop:20 }}>
        {[0,1,2].map(i=>(<span key={i} style={{ width:9, height:9, borderRadius:99, background:'var(--plum)', opacity:0.3+i*0.25 }} />))}
      </div>
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('main')}>Pular (host) <Ico name="arrow-right" size={17} /></Button></Footer>
  </div>;
}

// ════════ 3. TELA PRINCIPAL — grade de personagens ════════
// Foto grande (retangular, não redonda) + nome do personagem; o ícone
// do jogador dono daquele personagem fica pequeno, no canto do card.
function CharCard({ p, usePhotos }) {
  const data = REVEAL_DATA.find(r=>r.p.id===p.id);
  return <div style={{ position:'relative', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:'3px 3px 0 var(--ink)', padding:10, display:'flex', flexDirection:'column', gap:8 }}>
    <CharPortraitRect slotId={data.slot} label={data.char} usePhotos={usePhotos} height={118} />
    <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:15.5, color:'var(--ink)', lineHeight:1.15, textAlign:'center' }}>{data.char}</div>
    <span style={{ position:'absolute', top:7, right:7 }}><Avatar nick={p.nick} color={p.color} size={26} shadow={false} /></span>
  </div>;
}

function ScreenMain({ go, usePhotos, setUsePhotos, myNote, setMyNote, onHelp, hintHelp }) {
  const me = PLAYERS[0];
  const others = PLAYERS.filter(p=>p.id!==me.id);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <TopBar sub="Em jogo" tag="Quem Sou Eu?" onHelp={onHelp} hintHelp={hintHelp} />
    <div style={{ padding:'12px 18px 0', flexShrink:0 }}>
      <button onClick={()=>setUsePhotos(!usePhotos)} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:7, padding:'7px 0', borderRadius:9, border:'2px dashed var(--ink-faint)', background:'transparent', color:'var(--ink-soft)', fontFamily:'var(--font-display)', fontWeight:700, fontSize:11.5, cursor:'pointer' }}>
        <Ico name={usePhotos ? 'image' : 'user-round'} size={13} color="var(--ink-soft)" /> {usePhotos ? 'Com fotos — arraste pra trocar' : 'Ver prévia com fotos'}
      </button>
    </div>
    <div style={{ padding:'10px 18px 4px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:9, background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:12, padding:'9px 12px' }}>
        <Ico name="eye-off" size={15} color="var(--ink-soft)" />
        <span style={{ fontSize:12, color:'var(--ink-soft)', fontWeight:500, lineHeight:1.3 }}>Você é <strong>{me.nick}</strong> pra todo mundo — mas seu personagem, só eles veem.</span>
      </div>
    </div>
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'10px 18px 4px' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>{others.map(p=><CharCard key={p.id} p={p} usePhotos={usePhotos} />)}</div>
    </div>
    <div style={{ padding:'10px 18px', flexShrink:0, borderTop:'2px solid var(--paper-3)' }}>
      <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:7 }}>
        <Ico name="notebook-pen" size={15} color="var(--ink-soft)" />
        <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5, color:'var(--ink-soft)', textTransform:'uppercase', letterSpacing:'0.04em' }}>Minhas anotações (só pra você)</span>
      </div>
      <textarea value={myNote} onChange={e=>setMyNote(e.target.value)} placeholder="O que você já descobriu sobre o seu próprio personagem…" rows={2}
        style={{ width:'100%', resize:'none', padding:'10px 12px', fontFamily:'var(--font-body)', fontWeight:500, fontSize:14, color:'var(--ink)', background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:11, outline:'none' }} />
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('host-end')}><Ico name="settings" size={16} /> Opções do host</Button></Footer>
  </div>;
}

// ════════ 5. ENCERRAR (host) ════════
function ScreenHostEnd({ go }) {
  const [confirm, setConfirm] = React.useState(false);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <TopBar sub="Em jogo" tag="Opções do host" />
    <div style={{ flex:1, overflowY:'auto', padding:22, display:'flex', flexDirection:'column', gap:16 }}>
      <p style={{ fontSize:13.5, color:'var(--ink-soft)', fontWeight:500, lineHeight:1.4, margin:0 }}>Esse modo não tem placar nem rodadas — encerre quando achar que rendeu o suficiente.</p>
      {!confirm ? (
        <Button variant="accent" full size="lg" onClick={()=>setConfirm(true)}><Ico name="flag" size={17} /> Encerrar e revelar</Button>
      ) : (
        <div style={{ background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:'3px 3px 0 var(--ink)', padding:16, textAlign:'center' }}>
          <p style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:16, margin:'0 0 12px' }}>Revelar pra todo mundo agora?</p>
          <div style={{ display:'flex', gap:10 }}>
            <Button variant="secondary" size="md" onClick={()=>setConfirm(false)} style={{ flex:1 }}>Voltar</Button>
            <Button variant="accent" size="md" onClick={()=>go('reveal')} style={{ flex:1 }}>Sim, revelar</Button>
          </div>
        </div>
      )}
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('main')}><Ico name="arrow-left" size={17} /> Voltar ao jogo</Button></Footer>
  </div>;
}

// ════════ 6. REVELAÇÃO FINAL ════════
function ScreenReveal({ go, usePhotos, myNote }) {
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <TopBar sub="Fim de jogo" tag="Quem era quem" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:18, display:'flex', flexDirection:'column', gap:12 }}>
      {REVEAL_DATA.map(r=>(
        <div key={r.p.id} style={{ background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:18, boxShadow:'4px 4px 0 var(--ink)', overflow:'hidden' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, padding:14, background: r.p.isMe ? 'var(--plum)' : 'var(--paper-2)' }}>
            <CharPortrait slotId={r.slot} label={r.char} size={usePhotos ? 56 : 44} usePhotos={usePhotos} />
            <div style={{ flex:1 }}>
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11.5, letterSpacing:'0.04em', textTransform:'uppercase', color: r.p.isMe ? 'var(--paper)' : 'var(--ink-soft)', opacity: r.p.isMe ? 0.85 : 1 }}>{r.p.nick}{r.p.isMe ? ' · você' : ''}</div>
              <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:19, color: r.p.isMe ? 'var(--paper)' : 'var(--ink)' }}>{r.char}</div>
            </div>
          </div>
          <div style={{ padding:'11px 14px', display:'flex', gap:8, alignItems:'flex-start' }}>
            <Ico name="notebook-pen" size={15} color="var(--ink-faint)" style={{ marginTop:2 }} />
            <span style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, fontStyle:'italic', lineHeight:1.4 }}>{r.p.isMe ? (myNote.trim() || 'Você não anotou nada dessa vez.') : r.notes}</span>
          </div>
        </div>
      ))}
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('vote')}><Ico name="rotate-ccw" size={17} /> Nova distribuição</Button></Footer>
  </div>;
}

// ── app ──
const SCREENS = [['vote','Votação'],['wait-target','Espera (alvo)'],['main','Tela principal'],['host-end','Encerrar (host)'],['reveal','Revelação']];
function App() {
  const [screen, setScreen] = React.useState('vote');
  const [usePhotos, setUsePhotos] = React.useState(false);
  const [myNote, setMyNote] = React.useState('');
  const seenTour = (() => { try { return localStorage.getItem('camaleao:tour:quem-sou-eu') === '1'; } catch(e){ return false; } })();
  const [tourOpen, setTourOpen] = React.useState(false);
  const [hintHelp, setHintHelp] = React.useState(seenTour);
  React.useEffect(()=>{ if (screen==='main' && !seenTour) setTourOpen(true); }, [screen]);
  const go = setScreen;
  const map = {
    vote: () => <ScreenVote go={go} usePhotos={usePhotos} />,
    'wait-target': () => <ScreenWaitTarget go={go} method="system" />,
    main: () => <ScreenMain go={go} usePhotos={usePhotos} setUsePhotos={setUsePhotos} myNote={myNote} setMyNote={setMyNote} onHelp={()=>{ setTourOpen(true); setHintHelp(false); }} hintHelp={hintHelp} />,
    'host-end': () => <ScreenHostEnd go={go} />,
    reveal: () => <ScreenReveal go={go} usePhotos={usePhotos} myNote={myNote} />,
  };
  React.useEffect(()=>{
    const flow = document.getElementById('flow');
    flow.innerHTML = '';
    SCREENS.forEach(([id,label])=>{
      const b = document.createElement('button');
      b.textContent = label; b.dataset.on = String(screen===id);
      b.onclick = ()=>setScreen(id); flow.appendChild(b);
    });
  }, [screen]);
  return <div style={{ position:'relative', minHeight:'100%' }}>
    {map[screen]()}
    {screen==='main' && <TourSheetQSE open={tourOpen} onClose={()=>{ setTourOpen(false); setHintHelp(false); }} />}
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
