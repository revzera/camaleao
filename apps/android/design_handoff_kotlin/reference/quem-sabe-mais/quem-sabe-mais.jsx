// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem Sabe Mais?" — telas (protótipo festa)
// Palpite Certo / The Price Is Right: pergunta numérica, mais perto
// sem estourar, moedas acumulam, rodada final com aposta.
// Componentes inline (Ico, Button, Badge, Avatar, Coin) + 8 telas:
// Lobby · Pergunta · Espera · Revelação · Final(palpite) · Aposta
// · Revelação final · Placar. Carregado por quem-sabe-mais.html.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({ name, size = 20, color = 'var(--ink)', style }) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return <span aria-hidden="true" style={{ display:'inline-block', width:size, height:size, flexShrink:0, backgroundColor:color, WebkitMask:`${url} center / contain no-repeat`, mask:`${url} center / contain no-repeat`, ...style }} />;
}
const PCOLOR = { tomato:'#E14B33', marigold:'#F4B53F', teal:'#1E8F76', indigo:'#3A47A6', magenta:'#C0418A', sky:'#3E8FD0', plum:'#7A4FB5', olive:'#8A9A3B' };

function Button({ children, variant='primary', size='md', full=false, disabled=false, onClick, style }) {
  const [p, setP] = React.useState(false);
  const pads = { sm:'8px 16px', md:'13px 22px', lg:'16px 26px' }, fs = { sm:14, md:16, lg:18 };
  const skins = { primary:{background:'var(--ink)',color:'var(--paper)'}, accent:{background:'var(--tomato)',color:'var(--paper)'}, gold:{background:'var(--marigold)',color:'var(--ink)'}, teal:{background:'var(--teal)',color:'var(--paper)'}, secondary:{background:'var(--paper)',color:'var(--ink)'} };
  return <button type="button" disabled={disabled} onClick={onClick} onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)} onMouseLeave={()=>setP(false)}
    style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:8, width:full?'100%':'auto', fontFamily:'var(--font-display)', fontWeight:700, letterSpacing:'-0.01em', border:'2.5px solid var(--ink)', borderRadius:14, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.45:1, boxShadow:p?'1px 1px 0 var(--ink)':'4px 4px 0 var(--ink)', transform:p?'translate(2px,2px)':'none', transition:'transform .12s, box-shadow .12s', padding:pads[size], fontSize:fs[size], ...skins[variant], ...style }}>{children}</button>;
}
function Badge({ children, tone='gold', icon=null, style }) {
  const tones = { gold:{background:'var(--marigold)',color:'var(--ink)'}, neutral:{background:'var(--paper-3)',color:'var(--ink)'}, paper:{background:'var(--paper)',color:'var(--ink)'}, teal:{background:'var(--teal)',color:'var(--paper)'}, tomato:{background:'var(--tomato)',color:'var(--paper)'}, indigo:{background:'var(--indigo)',color:'var(--paper)'} };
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
// moeda — disco marigold com carinha de ficha
function Coin({ size=18 }) {
  return <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:size, height:size, borderRadius:9999, background:'var(--marigold)', border:`2px solid var(--ink)`, flexShrink:0, boxShadow:'inset 0 0 0 2px var(--paper)', boxSizing:'border-box' }} />;
}
function Coins({ v, size=18, big=false }) {
  return <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
    <Coin size={size} />
    <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:big?size*1.15:size*0.9, color:'var(--ink)', lineHeight:1 }}>{v}</span>
  </span>;
}

// ── dados de exemplo — 5 jogadores, host inclui-se ──
const PLAYERS = [
  { id:'bia',  nick:'Bia',  color:'indigo',  isMe:true },
  { id:'leo',  nick:'Léo',  color:'tomato'  },
  { id:'ana',  nick:'Ana',  color:'teal'    },
  { id:'rafa', nick:'Rafa', color:'marigold'},
  { id:'mel',  nick:'Mel',  color:'magenta' },
];
const byId = id => PLAYERS.find(p=>p.id===id);

// ── header do modo (barra marigold + saldo de moedas do jogador) ──
function ModeHeader({ round, total, myCoins, tag, tagTone='indigo' }) {
  return <div style={{ flexShrink:0 }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 18px', background:'var(--marigold)', borderBottom:'2.5px solid var(--ink)' }}>
      <div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10.5, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink)', opacity:0.72 }}>Rodada {round} de {total}</div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, color:'var(--ink)', lineHeight:1.05, marginTop:1 }}>Quem sabe mais?</div>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:6, background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:11, padding:'6px 11px', boxShadow:'2px 2px 0 var(--ink)' }}>
        <Coin size={16} />
        <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, color:'var(--ink)', lineHeight:1 }}>{myCoins}</span>
      </div>
    </div>
    {tag && <div style={{ display:'flex', justifyContent:'center', padding:'10px 0 0' }}><Badge tone={tagTone}>{tag}</Badge></div>}
  </div>;
}
function Footer({ children }) {
  return <div style={{ padding:'12px 18px 18px', flexShrink:0, borderTop:'2px solid var(--paper-3)', background:'var(--paper)' }}>{children}</div>;
}
function RuleChip() {
  return <div style={{ display:'inline-flex', alignItems:'center', gap:7, background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:99, padding:'6px 13px' }}>
    <Ico name="trending-up" size={14} color="var(--ink-soft)" />
    <span style={{ fontSize:12, fontWeight:600, color:'var(--ink-soft)' }}>Mais perto <strong>sem estourar</strong></span>
  </div>;
}

// ── teclado numérico tátil ──
function Keypad({ value, onChange, unit }) {
  const press = k => {
    if (k==='del') return onChange(value.slice(0,-1));
    if (value.length>=6) return;
    if (k==='0' && value==='') return;
    onChange(value + k);
  };
  const key = { fontFamily:'var(--font-display)', fontWeight:800, fontSize:24, color:'var(--ink)', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:'3px 3px 0 var(--ink)', height:54, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', userSelect:'none' };
  const keys = ['1','2','3','4','5','6','7','8','9','del','0','ok'];
  return <div>
    <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'center', gap:10, minHeight:74, marginBottom:16 }}>
      <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:64, letterSpacing:'-0.04em', color: value?'var(--ink)':'var(--ink-faint)', lineHeight:0.9 }}>{value||'—'}</span>
      {unit && <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:20, color:'var(--ink-soft)', paddingBottom:8 }}>{unit}</span>}
    </div>
    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:9 }}>
      {keys.map(k => k==='ok'
        ? <span key={k} style={{ ...key, background:'var(--paper-2)', color:'var(--ink-faint)', fontSize:13, letterSpacing:'0.06em' }} onClick={()=>{}} />
        : <button key={k} type="button" onClick={()=>press(k)} style={{ ...key, ...(k==='del'?{background:'var(--paper-2)'}:{}) }}>
            {k==='del' ? <Ico name="delete" size={22} /> : k}
          </button>)}
    </div>
  </div>;
}

// ════════ 1. LOBBY (config do modo) ════════
function ScreenLobby({ go }) {
  const [rounds, setRounds] = React.useState(6);
  const stepBtn = { width:38, height:38, borderRadius:11, border:'2.5px solid var(--ink)', background:'var(--paper)', boxShadow:'2px 2px 0 var(--ink)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' };
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 18px', background:'var(--marigold)', borderBottom:'2.5px solid var(--ink)', flexShrink:0 }}>
      <div><div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink)', opacity:0.72 }}>Sala XK4P</div>
      <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, color:'var(--ink)', lineHeight:1 }}>Configurar modo</div></div>
      <Badge tone="paper">Novo</Badge>
    </div>
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:18, display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:'3px 3px 0 var(--ink)', padding:15 }}>
        <div style={{ display:'flex', alignItems:'center', gap:11 }}>
          <span style={{ width:44, height:44, borderRadius:12, border:'2.5px solid var(--ink)', background:'var(--marigold)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'2px 2px 0 var(--ink)', flexShrink:0 }}><Ico name="coins" size={22} /></span>
          <div><div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, letterSpacing:'-0.02em', color:'var(--ink)' }}>Quem Sabe Mais?</div>
          <div style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, marginTop:1 }}>Palpite numérico · mais perto sem estourar</div></div>
        </div>
      </div>

      <div>
        <div style={{ marginBottom:11 }}><Badge tone="neutral">Rodadas</Badge></div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, padding:'12px 15px', boxShadow:'2px 2px 0 var(--ink)' }}>
          <div><div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:15, color:'var(--ink)' }}>Nº de perguntas</div>
          <div style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:600, marginTop:1 }}>A última é a rodada de aposta</div></div>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <button onClick={()=>setRounds(Math.max(3,rounds-1))} style={stepBtn}><Ico name="minus" size={16} /></button>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, minWidth:16, textAlign:'center' }}>{rounds}</span>
            <button onClick={()=>setRounds(Math.min(12,rounds+1))} style={stepBtn}><Ico name="plus" size={16} /></button>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:10, padding:'9px 12px', borderRadius:11, border:'2px solid var(--paper-3)', background:'var(--paper-2)' }}>
          <Ico name="library" size={16} color="var(--ink-soft)" />
          <span style={{ fontSize:12.5, fontWeight:600, color:'var(--ink-soft)' }}>Perguntas sorteadas da biblioteca, sem repetir</span>
        </div>
      </div>

      <div>
        <div style={{ marginBottom:11, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <Badge tone="neutral">Na sala</Badge>
          <span style={{ fontSize:12.5, fontWeight:700, color:'var(--ink-soft)', fontFamily:'var(--font-display)' }}>{PLAYERS.length} jogadores</span>
        </div>
        <div style={{ display:'flex', gap:11, flexWrap:'wrap' }}>
          {PLAYERS.map((m,i)=>(
            <div key={m.id} style={{ textAlign:'center', width:56 }}>
              <Avatar nick={m.nick} color={m.color} size={52} tilt={i%2?4:-4} ring={m.isMe} connected={true} />
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5, color:'var(--ink)', marginTop:8 }}>{m.nick}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <Footer><Button variant="accent" full size="lg" onClick={()=>go('ask')}>Iniciar jogo <Ico name="play" size={18} /></Button></Footer>
  </div>;
}

// ════════ 2. PERGUNTA (rodada normal) ════════
function ScreenAsk({ go }) {
  const [v, setV] = React.useState('');
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={2} total={6} myCoins={7} tag="Palpite" tagTone="indigo" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'16px 18px 8px', display:'flex', flexDirection:'column' }}>
      <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', lineHeight:1.1, color:'var(--ink)', textAlign:'center' }}>Qual a altura do Cristiano Ronaldo, em cm?</div>
      <div style={{ display:'flex', justifyContent:'center', margin:'14px 0 4px' }}><RuleChip /></div>
      <div style={{ marginTop:'auto' }}><Keypad value={v} onChange={setV} unit="cm" /></div>
    </div>
    <Footer><Button variant="primary" full size="lg" disabled={!v} onClick={()=>go('wait')}>Travar palpite</Button></Footer>
  </div>;
}

// ════════ 3. ESPERA ════════
function ScreenWait({ go }) {
  const done = { bia:true, leo:true, ana:false, rafa:true, mel:false };
  const answered = Object.values(done).filter(Boolean).length;
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={2} total={6} myCoins={7} tag="Palpite" tagTone="indigo" />
    <div style={{ flex:1, overflowY:'auto', padding:'22px 20px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center' }}>
      <div style={{ display:'inline-flex', width:66, height:66, borderRadius:18, border:'2.5px solid var(--ink)', background:'var(--marigold)', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-5deg)' }}><Ico name="lock" size={30} color="var(--ink)" /></div>
      <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:30, letterSpacing:'-0.03em', color:'var(--ink)', margin:'18px 0 6px' }}>Palpite travado!</h2>
      <p style={{ fontSize:14.5, color:'var(--ink-soft)', fontWeight:500, margin:'0 0 24px', maxWidth:270, lineHeight:1.4 }}>Seu palpite: <strong style={{ color:'var(--ink)' }}>180 cm</strong>. A revelação começa quando todos travarem.</p>
      <div style={{ width:'100%', maxWidth:300 }}>
        <div style={{ display:'flex', justifyContent:'center', marginBottom:12 }}>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5, color:'var(--ink)' }}>{answered} de {PLAYERS.length} responderam</span>
        </div>
        <div style={{ display:'flex', gap:9, justifyContent:'center' }}>
          {PLAYERS.map((m)=>(<Avatar key={m.id} nick={m.nick} color={m.color} size={40} shadow={false} dim={!done[m.id]} connected={done[m.id]?true:null} />))}
        </div>
      </div>
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('reveal')}>Pular quem faltou (host) <Ico name="arrow-right" size={17} /></Button></Footer>
  </div>;
}

// ════════ 4. REVELAÇÃO ENCENADA ════════
const REVEAL = [
  { id:'leo',  guess:185, place:1, coins:5 },
  { id:'bia',  guess:180, place:2, coins:3 },
  { id:'ana',  guess:175, place:3, coins:2 },
  { id:'rafa', guess:190, bust:true, coins:0 },
  { id:'mel',  guess:200, bust:true, coins:0 },
];
const ANSWER = 187;
function ScreenReveal({ go }) {
  const [n, setN] = React.useState(0); // quantos cards revelados
  const done = n>=REVEAL.length;
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={2} total={6} myCoins={7} tag="Revelação" tagTone="tomato" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'14px 18px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--ink)', border:'2.5px solid var(--ink)', borderRadius:16, padding:'12px 16px', boxShadow:'4px 4px 0 var(--ink)', marginBottom:14 }}>
        <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--marigold)' }}>Resposta certa</span>
        <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:28, color:'var(--paper)', lineHeight:1 }}>{ANSWER} <span style={{ fontSize:16, color:'var(--paper-3)' }}>cm</span></span>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
        {REVEAL.map((r,i)=>{
          const m = byId(r.id), shown = i<n;
          if (!shown) return <div key={r.id} style={{ display:'flex', alignItems:'center', gap:11, padding:'13px 14px', border:'2.5px solid var(--ink)', borderRadius:14, background:'var(--paper-2)' }}>
            <Ico name="eye-off" size={18} color="var(--ink-faint)" />
            <span style={{ fontSize:13.5, fontWeight:600, color:'var(--ink-faint)' }}>Aguardando revelação...</span>
          </div>;
          const bg = r.bust ? 'var(--paper)' : (r.place===1 ? 'var(--marigold)' : 'var(--paper)');
          return <div key={r.id} style={{ display:'flex', alignItems:'center', gap:11, padding:'11px 13px', border:'2.5px solid var(--ink)', borderRadius:14, background:bg, boxShadow: r.place===1?'4px 4px 0 var(--ink)':'2px 2px 0 var(--ink)' }}>
            <Avatar nick={m.nick} color={m.color} size={40} shadow={false} tilt={r.place===1?-4:0} />
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:16, color:'var(--ink)' }}>{m.nick}{m.isMe?' (você)':''}</span>
                {r.place===1 && <Badge tone="paper" style={{ padding:'1px 6px' }}>1º</Badge>}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:3 }}>
                <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:19, color:'var(--ink)' }}>{r.guess}</span>
                {r.bust
                  ? <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11.5, fontWeight:700, fontFamily:'var(--font-display)', letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--tomato)' }}><Ico name="triangle-alert" size={13} color="var(--tomato)" /> Estourou</span>
                  : <span style={{ fontSize:12, fontWeight:600, color:'var(--ink-soft)' }}>a {ANSWER-r.guess} de distância</span>}
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:5, opacity:r.coins?1:0.4 }}>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, color:'var(--ink)' }}>+{r.coins}</span>
              <Coin size={17} />
            </div>
          </div>;
        })}
      </div>
    </div>
    <Footer>
      {!done
        ? <Button variant="accent" full size="lg" onClick={()=>setN(n+1)}>Revelar {byId(REVEAL[n].id).nick} <Ico name="eye" size={18} /></Button>
        : <Button variant="primary" full size="lg" onClick={()=>go('finalAsk')}>Próxima rodada <Ico name="arrow-right" size={18} /></Button>}
    </Footer>
  </div>;
}

// ════════ 5. RODADA FINAL — PALPITE ════════
function ScreenFinalAsk({ go }) {
  const [v, setV] = React.useState('');
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={6} total={6} myCoins={22} tag="Rodada final" tagTone="tomato" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'12px 18px 8px', display:'flex', flexDirection:'column' }}>
      <div style={{ display:'flex', justifyContent:'center', marginBottom:10 }}>
        <span style={{ display:'inline-flex', alignItems:'center', gap:7, background:'var(--tomato)', color:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:99, padding:'6px 14px', boxShadow:'3px 3px 0 var(--ink)', fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5 }}>
          <Ico name="flame" size={15} color="var(--paper)" /> Última pergunta — depois tem aposta
        </span>
      </div>
      <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', lineHeight:1.1, color:'var(--ink)', textAlign:'center' }}>Quantos ossos tem o corpo humano adulto?</div>
      <div style={{ display:'flex', justifyContent:'center', margin:'12px 0 4px' }}><RuleChip /></div>
      <div style={{ marginTop:'auto' }}><Keypad value={v} onChange={setV} /></div>
    </div>
    <Footer><Button variant="primary" full size="lg" disabled={!v} onClick={()=>go('bet')}>Travar e apostar <Ico name="arrow-right" size={18} /></Button></Footer>
  </div>;
}

// ════════ 6. FASE DE APOSTA ════════
function ScreenBet({ go }) {
  const MY = 22;
  const [pick, setPick] = React.useState('ana');
  const [amt, setAmt] = React.useState(10);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={6} total={6} myCoins={MY} tag="Aposta" tagTone="tomato" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'14px 18px' }}>
      <div style={{ textAlign:'center', marginBottom:16 }}>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, letterSpacing:'-0.03em', color:'var(--ink)' }}>Quem vence a final?</div>
        <p style={{ fontSize:13, color:'var(--ink-soft)', fontWeight:600, margin:'4px 0 0' }}>Palpites travados e ocultos. Aposta em qualquer um — até em você.</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:20 }}>
        {PLAYERS.map((m,i)=>{
          const on = pick===m.id;
          return <button key={m.id} type="button" onClick={()=>setPick(m.id)} style={{ display:'flex', alignItems:'center', gap:9, padding:'10px 11px', cursor:'pointer', textAlign:'left', background:on?PCOLOR[m.color]:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:on?'4px 4px 0 var(--ink)':'2px 2px 0 var(--ink)', transform:on?'translate(-1px,-1px)':'none', transition:'all .12s', gridColumn: i===4?'1 / -1':'auto' }}>
            <Avatar nick={m.nick} color={m.color} size={36} shadow={false} />
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:15.5, color:'var(--ink)' }}>{m.nick}{m.isMe?' (você)':''}</span>
          </button>;
        })}
      </div>
      <div style={{ marginBottom:9 }}><Badge tone="neutral">Quanto arriscar</Badge></div>
      <div style={{ background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:'3px 3px 0 var(--ink)', padding:'16px 15px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:9, marginBottom:14 }}>
          <Coin size={26} />
          <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:40, color:'var(--ink)', lineHeight:1 }}>{amt}</span>
        </div>
        <input type="range" min={0} max={MY} value={amt} onChange={e=>setAmt(+e.target.value)}
          style={{ width:'100%', accentColor:'var(--tomato)' }} />
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:6, fontFamily:'var(--font-display)', fontWeight:700, fontSize:11.5, color:'var(--ink-soft)' }}>
          <span>0</span>
          <span>tenho {MY}</span>
        </div>
        <div style={{ display:'flex', gap:8, marginTop:13 }}>
          {[0, Math.round(MY/2), MY].map((q,i)=>(
            <button key={i} type="button" onClick={()=>setAmt(q)} style={{ flex:1, fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5, padding:'8px 0', borderRadius:10, border:'2px solid var(--ink)', background:amt===q?'var(--ink)':'var(--paper)', color:amt===q?'var(--paper)':'var(--ink)', cursor:'pointer' }}>{i===0?'Nada':i===2?'Tudo':'Metade'}</button>
          ))}
        </div>
      </div>
      <p style={{ textAlign:'center', fontSize:12.5, color:'var(--ink-soft)', fontWeight:600, marginTop:14, lineHeight:1.4 }}>Acertou quem vence → <strong style={{ color:'var(--teal)' }}>dobra a aposta</strong>. Errou → <strong style={{ color:'var(--tomato)' }}>perde tudo que arriscou</strong>.</p>
    </div>
    <Footer><Button variant="accent" full size="lg" onClick={()=>go('finalReveal')}>Confirmar aposta em {byId(pick).nick}</Button></Footer>
  </div>;
}

// ════════ 7. REVELAÇÃO FINAL (rodada + apostas) ════════
const FINAL_ANSWER = 206;
const FINAL_WINNER = 'ana';
const BETS = [
  { by:'bia',  on:'ana', amt:10, win:true  },
  { by:'leo',  on:'leo', amt:8,  win:false },
  { by:'ana',  on:'ana', amt:15, win:true  },
  { by:'rafa', on:'bia', amt:5,  win:false },
  { by:'mel',  on:'ana', amt:6,  win:true  },
];
function ScreenFinalReveal({ go }) {
  const w = byId(FINAL_WINNER);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ModeHeader round={6} total={6} myCoins={22} tag="Revelação final" tagTone="tomato" />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'14px 18px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, background:'var(--teal)', border:'2.5px solid var(--ink)', borderRadius:16, padding:'13px 15px', boxShadow:'4px 4px 0 var(--ink)', marginBottom:8 }}>
        <Avatar nick={w.nick} color={w.color} size={44} shadow={false} tilt={-4} />
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10.5, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--paper)', opacity:0.85 }}>Venceu a final</div>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, color:'var(--paper)', lineHeight:1 }}>{w.nick} — palpitou 204</div>
        </div>
        <div style={{ textAlign:'right', color:'var(--paper)' }}>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:24, lineHeight:1 }}>{FINAL_ANSWER}</div>
          <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', opacity:0.8 }}>resposta</div>
        </div>
      </div>
      <div style={{ marginBottom:9, marginTop:16 }}><Badge tone="neutral">Apostas</Badge></div>
      <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
        {BETS.map((b,i)=>{
          const by = byId(b.by), on = byId(b.on);
          return <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 13px', border:'2.5px solid var(--ink)', borderRadius:14, background: b.win?'var(--paper)':'var(--paper-2)', boxShadow:'2px 2px 0 var(--ink)' }}>
            <Avatar nick={by.nick} color={by.color} size={34} shadow={false} />
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14.5, color:'var(--ink)' }}>{by.nick}{by.isMe?' (você)':''}</div>
              <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, color:'var(--ink-soft)', marginTop:1 }}>
                <span>apostou {b.amt}</span><Coin size={12} /><span>em <strong style={{ color:'var(--ink)' }}>{b.by===b.on?'si':on.nick}</strong></span>
              </div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, color: b.win?'var(--teal)':'var(--tomato)', lineHeight:1 }}>{b.win?`+${b.amt}`:`−${b.amt}`}</div>
              <div style={{ display:'inline-flex', alignItems:'center', gap:3, fontSize:10, fontWeight:700, fontFamily:'var(--font-display)', letterSpacing:'0.05em', textTransform:'uppercase', color: b.win?'var(--teal)':'var(--tomato)' }}>
                <Ico name={b.win?'check':'x'} size={12} color={b.win?'var(--teal)':'var(--tomato)'} />{b.win?'dobrou':'perdeu'}
              </div>
            </div>
          </div>;
        })}
      </div>
    </div>
    <Footer><Button variant="primary" full size="lg" onClick={()=>go('score')}>Ver placar final <Ico name="trophy" size={18} /></Button></Footer>
  </div>;
}

// ════════ 8. PLACAR / FIM DE JOGO ════════
const STANDINGS = [
  { id:'ana',  total:35 },
  { id:'bia',  total:34 },
  { id:'leo',  total:14 },
  { id:'mel',  total:12 },
  { id:'rafa', total:6  },
];
function ScreenScore({ go }) {
  const win = byId(STANDINGS[0].id);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <div style={{ flex:1, overflowY:'auto', padding:'22px 18px' }}>
      <div style={{ textAlign:'center', marginBottom:20 }}>
        <Badge tone="gold">Fim de jogo</Badge>
        <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:32, letterSpacing:'-0.035em', color:'var(--ink)', margin:'12px 0 0' }}>{win.nick} sabe mais!</h2>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {STANDINGS.map((r,idx)=>{
          const m = byId(r.id), lead = idx===0;
          return <div key={r.id} style={{ display:'flex', alignItems:'center', gap:13, border:'2.5px solid var(--ink)', borderRadius:16, boxShadow: lead?'5px 5px 0 var(--ink)':'2px 2px 0 var(--ink)', background: lead?'var(--marigold)':'var(--paper)', padding:'13px 15px' }}>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:24, color:'var(--ink)', width:22 }}>{idx+1}</span>
            <Avatar nick={m.nick} color={m.color} size={42} shadow={false} tilt={lead?-4:0} />
            <div style={{ flex:1, display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, color:'var(--ink)' }}>{m.nick}{m.isMe?' (você)':''}</span>
              {lead && <Ico name="crown" size={18} color="var(--ink)" />}
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <Coin size={20} />
              <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, color:'var(--ink)', lineHeight:1 }}>{r.total}</span>
            </div>
          </div>;
        })}
      </div>
      <p style={{ textAlign:'center', fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, marginTop:20 }}>Mais moedas vence. Empate no total termina empatado — sem desempate.</p>
    </div>
    <Footer>
      <div style={{ display:'flex', gap:10 }}>
        <Button variant="secondary" size="lg" onClick={()=>go('lobby')} style={{ flex:1 }}><Ico name="rotate-ccw" size={17} /> Lobby</Button>
        <Button variant="accent" size="lg" onClick={()=>go('ask')} style={{ flex:1 }}>Revanche <Ico name="dices" size={17} /></Button>
      </div>
    </Footer>
  </div>;
}

// ── app ──
const SCREENS = [['lobby','Lobby'],['ask','Pergunta'],['wait','Espera'],['reveal','Revelação'],['finalAsk','Final · palpite'],['bet','Aposta'],['finalReveal','Final · revelação'],['score','Placar']];
function App() {
  const [screen, setScreen] = React.useState('lobby');
  const go = setScreen;
  const map = { lobby:ScreenLobby, ask:ScreenAsk, wait:ScreenWait, reveal:ScreenReveal, finalAsk:ScreenFinalAsk, bet:ScreenBet, finalReveal:ScreenFinalReveal, score:ScreenScore };
  const View = map[screen];
  React.useEffect(()=>{
    const flow = document.getElementById('flow');
    flow.innerHTML = '';
    SCREENS.forEach(([id,label])=>{
      const b = document.createElement('button');
      b.textContent = label; b.dataset.on = String(screen===id);
      b.onclick = ()=>setScreen(id); flow.appendChild(b);
    });
  }, [screen]);
  return <View go={go} />;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
