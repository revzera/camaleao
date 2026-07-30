// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem te Conhece Melhor" — telas (protótipo festa)
// Componentes inline (Ico, Button, Badge, Avatar) + 8 telas do fluxo:
// Lobby · Meu time · P1 colega · P2 time · P3 alvo · Espera · Revelação · Placar.
// Carregado pelo modo-quem-conhece.html via <script type="text/babel" src>.
// Em produção (Next.js + TS), troque pelos componentes de components/ui/*.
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
  const skins = { primary:{background:'var(--ink)',color:'var(--paper)'}, accent:{background:'var(--tomato)',color:'var(--ink)'}, gold:{background:'var(--marigold)',color:'var(--ink)'}, teal:{background:'var(--teal)',color:'var(--paper)'}, secondary:{background:'var(--paper)',color:'var(--ink)'} };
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

// ── dados de exemplo ──
const TEAM_A = { id:'A', name:'Os Titãs', color:'indigo', members:[
  { id:'bia', nick:'Bia', color:'indigo', isMe:true },
  { id:'leo', nick:'Léo', color:'tomato' },
  { id:'ana', nick:'Ana', color:'teal' },
]};
const TEAM_B = { id:'B', name:'Fominhas', color:'tomato', members:[
  { id:'rafa', nick:'Rafa', color:'marigold' },
  { id:'tom',  nick:'Tom',  color:'sky' },
  { id:'mel',  nick:'Mel',  color:'magenta' },
]};
const ME = TEAM_A.members[0];

// mini scoreboard no topo das telas de jogo
function ScoreHeader({ round, total, tag, tagTone='gold', scoreA, scoreB }) {
  return <div style={{ flexShrink:0 }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 18px', background:'var(--indigo)', borderBottom:'2.5px solid var(--ink)' }}>
      <div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10.5, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--paper)', opacity:0.85 }}>Rodada {round} de {total}</div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, color:'var(--paper)', lineHeight:1.05, marginTop:1 }}>Quem te conhece melhor</div>
      </div>
      <div style={{ display:'flex', gap:7 }}>
        <ScorePill name="Titãs" v={scoreA} />
        <ScorePill name="Fominhas" v={scoreB} />
      </div>
    </div>
    <div style={{ display:'flex', justifyContent:'center', padding:'10px 0 0' }}><Badge tone={tagTone}>{tag}</Badge></div>
  </div>;
}
function ScorePill({ name, v }) {
  return <div style={{ textAlign:'center', background:'var(--paper)', border:'2px solid var(--ink)', borderRadius:9, padding:'3px 8px', minWidth:44 }}>
    <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:16, color:'var(--ink)', lineHeight:1 }}>{v}</div>
    <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:8.5, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--ink-soft)' }}>{name}</div>
  </div>;
}
function Footer({ children }) {
  return <div style={{ padding:'12px 18px 18px', flexShrink:0, borderTop:'2px solid var(--paper-3)', background:'var(--paper)' }}>{children}</div>;
}
function QPrompt({ children }) {
  return <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:27, letterSpacing:'-0.03em', lineHeight:1.08, color:'var(--ink)', textAlign:'center' }}>{children}</div>;
}

// ════════ 1. LOBBY (config do modo) ════════
function ScreenLobby({ go }) {
  const [teams, setTeams] = React.useState(2);
  const [variant, setVariant] = React.useState('mamao');
  const [rounds, setRounds] = React.useState(5);
  const need = teams * 3, have = 6, ok = have === need;
  const stepBtn = { width:34, height:34, borderRadius:10, border:'2.5px solid var(--ink)', background:'var(--paper)', boxShadow:'2px 2px 0 var(--ink)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' };
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 18px', background:'var(--indigo)', borderBottom:'2.5px solid var(--ink)', flexShrink:0 }}>
      <div><div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--paper)', opacity:0.85 }}>Sala XK4P</div>
      <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:22, color:'var(--paper)', lineHeight:1 }}>Configurar modo</div></div>
      <Badge tone="paper">Novo</Badge>
    </div>
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:18, display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:16, boxShadow:'3px 3px 0 var(--ink)', padding:15 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ width:42, height:42, borderRadius:12, border:'2.5px solid var(--ink)', background:'var(--marigold)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'2px 2px 0 var(--ink)', flexShrink:0 }}><Ico name="users-round" size={21} /></span>
          <div><div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, letterSpacing:'-0.02em', color:'var(--ink)' }}>Quem te Conhece Melhor</div>
          <div style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, marginTop:1 }}>Times fixos de 3 · julgamento automático</div></div>
        </div>
      </div>

      <div>
        <div style={{ marginBottom:11 }}><Badge tone="neutral">Times</Badge></div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, padding:'11px 14px', boxShadow:'2px 2px 0 var(--ink)' }}>
          <div><div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:15, color:'var(--ink)' }}>Quantos times</div>
          <div style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:600, marginTop:1 }}>{teams} × 3 = <span style={{ color: ok ? 'var(--teal)' : 'var(--tomato)' }}>{need} jogadores</span></div></div>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <button onClick={()=>setTeams(Math.max(2,teams-1))} style={stepBtn}><Ico name="minus" size={15} /></button>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, minWidth:14, textAlign:'center' }}>{teams}</span>
            <button onClick={()=>setTeams(Math.min(4,teams+1))} style={stepBtn}><Ico name="plus" size={15} /></button>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:10, padding:'9px 12px', borderRadius:11, border:`2px solid ${ok?'var(--teal)':'var(--tomato)'}`, background: ok ? 'rgba(30,143,118,0.1)' : 'rgba(225,75,51,0.1)' }}>
          <Ico name={ok?'circle-check-big':'triangle-alert'} size={16} color={ok?'var(--teal)':'var(--tomato)'} />
          <span style={{ fontSize:13, fontWeight:600, color: ok?'var(--teal)':'var(--tomato)' }}>{ok ? 'Números batem — pronto pra iniciar' : `Faltam ${Math.abs(need-have)} jogadores pra formar ${teams} times`}</span>
        </div>
      </div>

      <div>
        <div style={{ marginBottom:11 }}><Badge tone="neutral">Pontuação</Badge></div>
        <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
          <VariantRow name="Mamão com açúcar" desc="2 de 3 acertam → 5 pts · os 3 → 10 pts" on={variant==='mamao'} onClick={()=>setVariant('mamao')} />
          <VariantRow name="Melhores amigos" desc="Só pontua (10 pts) se os 3 baterem" on={variant==='amigos'} onClick={()=>setVariant('amigos')} />
        </div>
      </div>

      <div>
        <div style={{ marginBottom:11 }}><Badge tone="neutral">Rodadas</Badge></div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, padding:'11px 14px', boxShadow:'2px 2px 0 var(--ink)' }}>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:15 }}>Nº de rodadas</span>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <button onClick={()=>setRounds(Math.max(3,rounds-1))} style={stepBtn}><Ico name="minus" size={15} /></button>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, minWidth:14, textAlign:'center' }}>{rounds}</span>
            <button onClick={()=>setRounds(Math.min(12,rounds+1))} style={stepBtn}><Ico name="plus" size={15} /></button>
          </div>
        </div>
      </div>
    </div>
    <Footer><Button variant="accent" full size="lg" disabled={!ok} onClick={()=>go('team')}>{ok ? <React.Fragment>Iniciar jogo <Ico name="play" size={18} /></React.Fragment> : 'Aguardando jogadores'}</Button></Footer>
  </div>;
}
function VariantRow({ name, desc, on, onClick }) {
  return <button type="button" onClick={onClick} style={{ display:'flex', alignItems:'center', gap:12, width:'100%', textAlign:'left', cursor:'pointer', background:on?'var(--marigold)':'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:on?'3px 3px 0 var(--ink)':'2px 2px 0 var(--ink)', transform:on?'none':'translate(1px,1px)', padding:13, transition:'all .12s' }}>
    <span style={{ flex:1 }}><span style={{ display:'block', fontFamily:'var(--font-display)', fontWeight:800, fontSize:16 }}>{name}</span>
    <span style={{ display:'block', fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, marginTop:2 }}>{desc}</span></span>
    <span style={{ width:24, height:24, borderRadius:99, border:'2.5px solid var(--ink)', background:on?'var(--ink)':'var(--paper)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{on && <Ico name="check" size={13} color="var(--paper)" />}</span>
  </button>;
}

// ════════ 2. MEU TIME ════════
function ScreenTeam({ go }) {
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'24px 22px', textAlign:'center' }}>
      <Badge tone="indigo">Seu time</Badge>
      <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:40, letterSpacing:'-0.035em', color:'var(--ink)', margin:'14px 0 4px', lineHeight:1 }}>Os Titãs</h2>
      <p style={{ fontSize:14.5, color:'var(--ink-soft)', fontWeight:500, margin:'0 0 26px', maxWidth:280, lineHeight:1.4 }}>Vocês respondem juntos. Quanto mais parecido pensarem, mais pontos.</p>
      <div style={{ display:'flex', gap:14, justifyContent:'center' }}>
        {TEAM_A.members.map((m,i)=>(
          <div key={m.id} style={{ textAlign:'center' }}>
            <Avatar nick={m.nick} color={m.color} size={78} tilt={i===1?0:(i?6:-6)} ring={m.isMe} />
            <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:16, color:'var(--ink)', marginTop:10 }}>{m.nick}</div>
            {m.isMe && <div style={{ fontSize:12, color:'var(--ink-soft)', fontWeight:600 }}>você</div>}
          </div>
        ))}
      </div>
      <div style={{ marginTop:30, display:'inline-flex', alignItems:'center', gap:8, background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:12, padding:'10px 14px', boxShadow:'2px 2px 0 var(--ink)' }}>
        <Ico name="swords" size={16} color="var(--ink)" />
        <span style={{ fontSize:13.5, fontWeight:600, color:'var(--ink)' }}>Enfrentam <strong>Fominhas</strong> · 5 rodadas</span>
      </div>
    </div>
    <Footer><Button variant="accent" full size="lg" onClick={()=>go('q1')}>Bora! <Ico name="arrow-right" size={18} /></Button></Footer>
  </div>;
}

// ════════ 3. PERGUNTA TIPO 1 — sobre um colega ════════
function ScreenQ1({ go }) {
  const [pick, setPick] = React.useState(null);
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ScoreHeader round={1} total={5} tag="Sobre um colega" tagTone="gold" scoreA={0} scoreB={0} />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'18px' }}>
      <QPrompt>Quem do time é o mais<br/>inteligente?</QPrompt>
      <p style={{ textAlign:'center', fontSize:13, color:'var(--ink-soft)', fontWeight:600, margin:'12px 0 20px' }}>Escolha um do seu time. Pontua se o time convergir.</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        {TEAM_A.members.map((m,i)=>{
          const on = pick===m.id;
          return <button key={m.id} type="button" onClick={()=>setPick(m.id)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:11, padding:'20px 10px', cursor:'pointer', background:on?PCOLOR[m.color]:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:18, boxShadow:on?'5px 5px 0 var(--ink)':'2px 2px 0 var(--ink)', transform:on?'translate(-1px,-1px)':'translate(2px,2px)', transition:'all .12s', gridColumn: i===2?'1 / -1':'auto' }}>
            <Avatar nick={m.nick} color={m.color} size={56} shadow={!on} tilt={on?0:(i%2?5:-5)} />
            <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:18 }}>{m.nick}{m.isMe?' (você)':''}</span>
          </button>;
        })}
      </div>
    </div>
    <Footer><Button variant="primary" full size="lg" disabled={!pick} onClick={()=>go('q2')}>Confirmar resposta</Button></Footer>
  </div>;
}

// ════════ 4. PERGUNTA TIPO 2 — sobre o time ════════
function ScreenQ2({ go }) {
  const [t, setT] = React.useState('');
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ScoreHeader round={2} total={5} tag="Sobre o time" tagTone="teal" scoreA={10} scoreB={5} />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'18px', display:'flex', flexDirection:'column' }}>
      <QPrompt>Que filme o time<br/>assistiria agora?</QPrompt>
      <p style={{ textAlign:'center', fontSize:13, color:'var(--ink-soft)', fontWeight:600, margin:'12px 0 22px' }}>Resposta curta. Combina se o time escrever parecido.</p>
      <input value={t} onChange={e=>setT(e.target.value)} placeholder="Digite sua resposta..." maxLength={40}
        style={{ width:'100%', padding:'15px 16px', fontFamily:'var(--font-body)', fontWeight:600, fontSize:17, color:'var(--ink)', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:'inset 2px 2px 0 rgba(33,27,20,0.06)', outline:'none', textAlign:'center' }} />
      <div style={{ textAlign:'center', marginTop:8, fontSize:12, color:'var(--ink-faint)', fontWeight:600 }}>{t.length}/40</div>
      <div style={{ marginTop:20, display:'flex', alignItems:'center', gap:9, background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:12, padding:'11px 13px' }}>
        <Ico name="lightbulb" size={16} color="var(--ink-soft)" />
        <span style={{ fontSize:12.5, color:'var(--ink-soft)', fontWeight:500, lineHeight:1.35 }}>Pensa no que os <strong>outros dois</strong> escreveriam — não no que você quer assistir.</span>
      </div>
    </div>
    <Footer><Button variant="primary" full size="lg" disabled={!t.trim()} onClick={()=>go('q3')}>Confirmar resposta</Button></Footer>
  </div>;
}

// ════════ 5. PERGUNTA TIPO 3 — colega-alvo ════════
function ScreenQ3({ go }) {
  const [t, setT] = React.useState('');
  const target = TEAM_A.members[2]; // Ana
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ScoreHeader round={3} total={5} tag="Sobre um alvo" tagTone="tomato" scoreA={15} scoreB={15} />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'18px', display:'flex', flexDirection:'column' }}>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', marginBottom:6 }}>
        <div style={{ position:'relative' }}>
          <Avatar nick={target.nick} color={target.color} size={72} tilt={-4} />
          <span style={{ position:'absolute', bottom:-8, left:'50%', transform:'translateX(-50%)' }}><Badge tone="tomato">Alvo</Badge></span>
        </div>
      </div>
      <QPrompt style={{ marginTop:14 }}>Se a Ana sumisse agora,<br/>em que lugar estaria?</QPrompt>
      <div style={{ display:'flex', justifyContent:'center', margin:'10px 0 22px' }}>
        <span style={{ display:'inline-flex', alignItems:'center', gap:7, background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:99, padding:'5px 12px', fontSize:12.5, fontWeight:600, color:'var(--ink-soft)' }}>
          <Ico name="info" size={14} color="var(--ink-soft)" /> A própria Ana também responde sobre si
        </span>
      </div>
      <input value={t} onChange={e=>setT(e.target.value)} placeholder="Digite sua resposta..." maxLength={40}
        style={{ width:'100%', padding:'15px 16px', fontFamily:'var(--font-body)', fontWeight:600, fontSize:17, color:'var(--ink)', background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:'inset 2px 2px 0 rgba(33,27,20,0.06)', outline:'none', textAlign:'center' }} />
    </div>
    <Footer><Button variant="primary" full size="lg" disabled={!t.trim()} onClick={()=>go('wait')}>Confirmar resposta</Button></Footer>
  </div>;
}

// ════════ 6. ESPERA ════════
function ScreenWait({ go }) {
  const everyone = [...TEAM_A.members, ...TEAM_B.members];
  const done = { bia:true, leo:true, ana:false, rafa:true, tom:false, mel:true };
  const answered = Object.values(done).filter(Boolean).length;
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ScoreHeader round={3} total={5} tag="Sobre um alvo" tagTone="tomato" scoreA={15} scoreB={15} />
    <div style={{ flex:1, overflowY:'auto', padding:'22px 20px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center' }}>
      <div style={{ display:'inline-flex', width:66, height:66, borderRadius:18, border:'2.5px solid var(--ink)', background:'var(--marigold)', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-5deg)' }}><Ico name="check" size={32} color="var(--ink)" /></div>
      <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:30, letterSpacing:'-0.03em', color:'var(--ink)', margin:'18px 0 6px' }}>Resposta enviada!</h2>
      <p style={{ fontSize:14.5, color:'var(--ink-soft)', fontWeight:500, margin:'0 0 24px', maxWidth:270, lineHeight:1.4 }}>Esperando todo mundo responder. A revelação começa quando fechar.</p>
      <div style={{ width:'100%', maxWidth:300 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:12.5, color:'var(--ink)' }}>{answered} de {everyone.length} responderam</span>
        </div>
        <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
          {everyone.map((m)=>(<Avatar key={m.id} nick={m.nick} color={m.color} size={38} shadow={false} dim={!done[m.id]} connected={done[m.id]?true:null} />))}
        </div>
      </div>
    </div>
    <Footer><Button variant="secondary" full size="lg" onClick={()=>go('reveal')}>Pular espera (host) <Ico name="arrow-right" size={17} /></Button></Footer>
  </div>;
}

// ════════ 7. REVELAÇÃO ENCENADA ════════
function ScreenReveal({ go }) {
  const [step, setStep] = React.useState(0); // 0 nada, 1 time A, 2 time B
  const revA = { q:'Sobre a Ana — "que lugar?"', answers:[
    { m:TEAM_A.members[0], text:'Livraria' }, { m:TEAM_A.members[1], text:'Livraria' }, { m:TEAM_A.members[2], text:'Uma livraria' },
  ], hit:3 };
  const revB = { q:'Sobre o Tom — "que lugar?"', answers:[
    { m:TEAM_B.members[0], text:'Academia' }, { m:TEAM_B.members[1], text:'Praia' }, { m:TEAM_B.members[2], text:'Academia' },
  ], hit:2 };
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <ScoreHeader round={3} total={5} tag="Revelação" tagTone="indigo" scoreA={15} scoreB={15} />
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'16px 18px' }}>
      <div style={{ textAlign:'center', marginBottom:14 }}>
        <p style={{ fontSize:13, color:'var(--ink-soft)', fontWeight:600, margin:0 }}>{step===0?'Time A revela primeiro nesta rodada':'Reações liberadas — mostre um por vez'}</p>
      </div>
      <RevealTeam team={TEAM_A} data={revA} variantMax={10} shown={step>=1} first />
      <div style={{ height:12 }} />
      <RevealTeam team={TEAM_B} data={revB} variantMax={10} shown={step>=2} />
    </div>
    <Footer>
      {step===0 && <Button variant="accent" full size="lg" onClick={()=>setStep(1)}>Revelar Os Titãs <Ico name="eye" size={18} /></Button>}
      {step===1 && <Button variant="accent" full size="lg" onClick={()=>setStep(2)}>Revelar Fominhas <Ico name="eye" size={18} /></Button>}
      {step===2 && <Button variant="primary" full size="lg" onClick={()=>go('score')}>Ver placar <Ico name="arrow-right" size={18} /></Button>}
    </Footer>
  </div>;
}
function RevealTeam({ team, data, shown, first }) {
  const pts = data.hit===3?10:(data.hit===2?5:0);
  return <div style={{ border:'2.5px solid var(--ink)', borderRadius:18, overflow:'hidden', boxShadow:'4px 4px 0 var(--ink)', background:'var(--paper)' }}>
    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 14px', background: team.id==='A'?'var(--indigo)':'var(--tomato)', borderBottom: shown?'2.5px solid var(--ink)':'none' }}>
      <div style={{ display:'flex' }}>{team.members.map((m,i)=><span key={m.id} style={{ marginLeft:i?-10:0 }}><Avatar nick={m.nick} color={m.color} size={30} shadow={false} /></span>)}</div>
      <span style={{ flex:1, fontFamily:'var(--font-display)', fontWeight:800, fontSize:17, color:'var(--paper)' }}>{team.name}</span>
      {first && <Badge tone="paper">1º</Badge>}
    </div>
    {!shown ? (
      <div style={{ padding:'22px 14px', display:'flex', alignItems:'center', justifyContent:'center', gap:9, background:'var(--paper-2)' }}>
        <Ico name="eye-off" size={17} color="var(--ink-soft)" />
        <span style={{ fontSize:13.5, fontWeight:600, color:'var(--ink-soft)' }}>Aguardando revelação...</span>
      </div>
    ) : (
      <div style={{ padding:'12px 14px' }}>
        {data.answers.map((a,i)=>(
          <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'7px 0', borderBottom: i<2?'2px dashed var(--paper-3)':'none' }}>
            <Avatar nick={a.m.nick} color={a.m.color} size={30} shadow={false} />
            <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:13, color:'var(--ink-soft)', width:46 }}>{a.m.nick}</span>
            <span style={{ flex:1, fontSize:16, fontWeight:600, color:'var(--ink)' }}>{a.text}</span>
          </div>
        ))}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:12, padding:'10px 12px', borderRadius:12, border:'2.5px solid var(--ink)', background: pts>0?'var(--marigold)':'var(--paper-2)' }}>
          <span style={{ display:'flex', alignItems:'center', gap:7, fontFamily:'var(--font-display)', fontWeight:700, fontSize:13.5, color:'var(--ink)' }}>
            <Ico name={pts>0?'circle-check-big':'circle-x'} size={17} /> {data.hit} de 3 bateram
          </span>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:19, color:'var(--ink)' }}>+{pts}</span>
        </div>
      </div>
    )}
  </div>;
}

// ════════ 8. PLACAR ════════
function ScreenScore({ go }) {
  const rows = [
    { team:TEAM_A, pts:25, lead:true },
    { team:TEAM_B, pts:20 },
  ];
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)' }}>
    <div style={{ flex:1, overflowY:'auto', padding:'22px 18px' }}>
      <div style={{ textAlign:'center', marginBottom:20 }}>
        <Badge tone="indigo">Fim de jogo</Badge>
        <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:34, letterSpacing:'-0.035em', color:'var(--ink)', margin:'12px 0 0' }}>Os Titãs venceram!</h2>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {rows.map((r,idx)=>(
          <div key={r.team.id} style={{ border:'2.5px solid var(--ink)', borderRadius:18, boxShadow: r.lead?'5px 5px 0 var(--ink)':'3px 3px 0 var(--ink)', background: r.lead?'var(--marigold)':'var(--paper)', padding:15 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, color:'var(--ink)', width:26 }}>{idx+1}</span>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:19, color:'var(--ink)' }}>{r.team.name}</span>
                  {r.lead && <Ico name="crown" size={17} color="var(--ink)" />}
                </div>
                <div style={{ display:'flex', marginTop:7 }}>{r.team.members.map((m,i)=><span key={m.id} style={{ marginLeft:i?-9:0 }}><Avatar nick={m.nick} color={m.color} size={30} shadow={false} /></span>)}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:30, color:'var(--ink)', lineHeight:1 }}>{r.pts}</div>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink-soft)' }}>pontos</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ textAlign:'center', fontSize:13, color:'var(--ink-soft)', fontWeight:500, marginTop:20 }}>Empate é resultado válido — sem desempate.</p>
    </div>
    <Footer>
      <div style={{ display:'flex', gap:10 }}>
        <Button variant="secondary" size="lg" onClick={()=>go('lobby')} style={{ flex:1 }}><Ico name="rotate-ccw" size={17} /> Lobby</Button>
        <Button variant="accent" size="lg" onClick={()=>go('team')} style={{ flex:1 }}>Revanche <Ico name="swords" size={17} /></Button>
      </div>
    </Footer>
  </div>;
}

// ── app ──
const SCREENS = [['lobby','Lobby'],['team','Meu time'],['q1','P1 · Colega'],['q2','P2 · Time'],['q3','P3 · Alvo'],['wait','Espera'],['reveal','Revelação'],['score','Placar']];
function App() {
  const [screen, setScreen] = React.useState('lobby');
  const go = setScreen;
  const map = { lobby:ScreenLobby, team:ScreenTeam, q1:ScreenQ1, q2:ScreenQ2, q3:ScreenQ3, wait:ScreenWait, reveal:ScreenReveal, score:ScreenScore };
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
