// ───────────────────────────────────────────────────────────────
// Camaleão — Tours de onboarding de TODOS os modos (data-driven)
// Um registro TOURS keyed por id de modo. O componente TourSheet é o
// mesmo pra todos; só os dados mudam. Carregado por tours-modos.html.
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
  const skins = { primary:{background:'var(--ink)',color:'var(--paper)'}, accent:{background:'var(--tomato)',color:'var(--ink)'}, gold:{background:'var(--marigold)',color:'var(--ink)'}, teal:{background:'var(--teal)',color:'var(--paper)'}, secondary:{background:'var(--paper)',color:'var(--ink)'}, ghost:{background:'transparent',color:'var(--ink-soft)',border:'2.5px solid transparent',noShadow:true} };
  const sk = skins[variant]; const noSh = sk.noShadow;
  return <button type="button" disabled={disabled} onClick={onClick} onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)} onMouseLeave={()=>setP(false)}
    style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:8, width:full?'100%':'auto', fontFamily:'var(--font-display)', fontWeight:700, letterSpacing:'-0.01em', border:sk.border||'2.5px solid var(--ink)', borderRadius:14, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.45:1, boxShadow:noSh?'none':(p?'1px 1px 0 var(--ink)':'4px 4px 0 var(--ink)'), transform:(!noSh&&p)?'translate(2px,2px)':'none', transition:'transform .12s, box-shadow .12s', padding:pads[size], fontSize:fs[size], ...sk, ...style }}>{children}</button>;
}
function Badge({ children, tone='gold', style }) {
  const tones = { gold:{background:'var(--marigold)',color:'var(--ink)'}, neutral:{background:'var(--paper-3)',color:'var(--ink)'}, paper:{background:'var(--paper)',color:'var(--ink)'}, teal:{background:'var(--teal)',color:'var(--paper)'}, tomato:{background:'var(--tomato)',color:'var(--paper)'}, indigo:{background:'var(--indigo)',color:'var(--paper)'}, plum:{background:'#7A4FB5',color:'var(--paper)'} };
  return <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 9px', borderRadius:8, border:'2px solid var(--ink)', fontFamily:'var(--font-display)', fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', lineHeight:1.2, whiteSpace:'nowrap', ...tones[tone], ...style }}>{children}</span>;
}
function Avatar({ nick='?', color='tomato', size=44, shadow=true, tilt=0, ring=false }) {
  const init=(nick||'?').slice(0,1).toUpperCase(), hex=PCOLOR[color]||color, sh=Math.max(2,Math.round(size*0.07));
  return <span style={{ display:'flex', alignItems:'center', justifyContent:'center', width:size, height:size, boxSizing:'border-box', background:hex, color:'var(--ink)', border:ring?'3.5px solid var(--ink)':'2.5px solid var(--ink)', borderRadius:Math.round(size*0.32), boxShadow:shadow?`${sh}px ${sh}px 0 var(--ink)`:'none', fontFamily:'var(--font-display)', fontWeight:800, fontSize:Math.round(size*0.42), letterSpacing:'-0.02em', transform:tilt?`rotate(${tilt}deg)`:'none', flexShrink:0 }}>{init}</span>;
}
function IconBtn({ name, label, onClick }) {
  const [p,setP]=React.useState(false);
  return <button type="button" aria-label={label} onClick={onClick} onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)} onMouseLeave={()=>setP(false)}
    style={{ width:38, height:38, borderRadius:12, border:'2.5px solid var(--ink)', background:'rgba(255,255,255,0.16)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0, boxShadow:p?'1px 1px 0 var(--ink)':'2px 2px 0 var(--ink)', transform:p?'translate(1px,1px)':'none', transition:'all .12s' }}>
    <Ico name={name} size={18} color="var(--paper)" />
  </button>;
}

// ── ilustrações por passo (reutilizáveis entre modos) ──
function MiniCard({ bg='var(--paper)', fg='var(--ink)', label, value, w }) {
  return <div style={{ textAlign:'center', background:bg, border:'2.5px solid var(--ink)', borderRadius:14, boxShadow:'3px 3px 0 var(--ink)', padding:'12px 14px', minWidth:w||96 }}>
    <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', color:fg, opacity:0.7 }}>{label}</div>
    <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:17, color:fg, marginTop:4, lineHeight:1.05 }}>{value}</div>
  </div>;
}
function StepArt({ kind }) {
  if (kind === 'avatars3') return <div style={{ display:'flex', gap:10, justifyContent:'center' }}>{[['Bia','indigo',-6,true],['Léo','tomato',0,false],['Ana','teal',6,false]].map(([n,c,t,r],i)=><Avatar key={i} nick={n} color={c} size={56} tilt={t} ring={r} />)}</div>;
  if (kind === 'twocards') return <div style={{ display:'flex', gap:12, justifyContent:'center' }}><MiniCard bg="var(--marigold)" label="Civis" value="A palavra" /><MiniCard bg="var(--tomato)" fg="var(--paper)" label="Impostor" value="Só a dica" /></div>;
  if (kind === 'onecard') return <div style={{ display:'flex', justifyContent:'center' }}><MiniCard bg="var(--paper-2)" label="Você recebe" value="Um nome só" w={150} /></div>;
  if (kind === 'names') return <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap' }}>{['Messi','Messi','Messi','Neymar'].map((n,i)=><span key={i} style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, padding:'7px 12px', borderRadius:10, border:'2.5px solid var(--ink)', background:i===3?'var(--tomato)':'var(--paper)', color:i===3?'var(--paper)':'var(--ink)', boxShadow:'2px 2px 0 var(--ink)' }}>{n}</span>)}</div>;
  if (kind === 'turns') return <div style={{ display:'flex', gap:8, justifyContent:'center', alignItems:'center' }}><Avatar nick="Bia" color="indigo" size={40} /><span style={{ background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:99, padding:'6px 12px', fontFamily:'var(--font-body)', fontWeight:600, fontSize:13, boxShadow:'2px 2px 0 var(--ink)' }}>"cantora..."</span><Ico name="arrow-right" size={16} color="var(--ink-soft)" /><Avatar nick="Léo" color="tomato" size={40} /></div>;
  if (kind === 'chat') return <div style={{ display:'flex', flexDirection:'column', gap:7, alignItems:'center' }}><span style={{ background:'var(--paper)', border:'2.5px solid var(--ink)', borderRadius:'14px 14px 14px 4px', padding:'7px 12px', fontWeight:600, fontSize:13, boxShadow:'2px 2px 0 var(--ink)' }}>"Como ele joga?"</span><span style={{ background:'var(--marigold)', border:'2.5px solid var(--ink)', borderRadius:'14px 14px 4px 14px', padding:'7px 12px', fontWeight:600, fontSize:13, boxShadow:'2px 2px 0 var(--ink)' }}>"Ahn... bem?"</span></div>;
  if (kind === 'qtypes') return <div style={{ display:'flex', flexDirection:'column', gap:8, alignItems:'center' }}>{[['Sobre um colega','gold'],['Sobre o time','teal'],['Sobre um alvo','tomato']].map(([t,tone],i)=><Badge key={i} tone={tone}>{t}</Badge>)}</div>;
  if (kind === 'scoring') return <div style={{ display:'flex', gap:10, justifyContent:'center' }}><MiniCard label="2 de 3" value="+5" /><MiniCard bg="var(--marigold)" label="os 3!" value="+10" /></div>;
  if (kind === 'vote') return <div style={{ display:'flex', gap:9, justifyContent:'center', alignItems:'center' }}>{[['Léo','tomato'],['Ana','teal'],['Rafa','marigold']].map(([n,c],i)=><span key={i} style={{ position:'relative' }}><Avatar nick={n} color={c} size={i===0?52:44} ring={i===0} />{i===0 && <span style={{ position:'absolute', top:-6, right:-6, width:20, height:20, borderRadius:99, background:'var(--ink)', border:'2px solid var(--paper)', display:'flex', alignItems:'center', justifyContent:'center' }}><Ico name="check" size={11} color="var(--paper)" /></span>}</span>)}</div>;
  if (kind === 'revealAB') return <div style={{ display:'flex', gap:10, justifyContent:'center', alignItems:'center' }}><div style={{ display:'flex', alignItems:'center', gap:7, background:'var(--indigo)', border:'2.5px solid var(--ink)', borderRadius:12, boxShadow:'3px 3px 0 var(--ink)', padding:'10px 13px' }}><Ico name="eye" size={16} color="var(--paper)" /><span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, color:'var(--paper)' }}>Time A</span></div><Ico name="arrow-right" size={18} color="var(--ink-soft)" /><div style={{ display:'flex', alignItems:'center', gap:7, background:'var(--paper-2)', border:'2.5px solid var(--ink)', borderRadius:12, padding:'10px 13px' }}><Ico name="eye-off" size={16} color="var(--ink-soft)" /><span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, color:'var(--ink-soft)' }}>Time B</span></div></div>;
  if (kind === 'revealMask') return <div style={{ display:'flex', justifyContent:'center' }}><div style={{ position:'relative' }}><Avatar nick="Léo" color="tomato" size={64} tilt={-4} /><span style={{ position:'absolute', bottom:-8, left:'50%', transform:'translateX(-50%)' }}><Badge tone="tomato">Era o impostor</Badge></span></div></div>;
  if (kind === 'list10') return <div style={{ display:'flex', flexDirection:'column', gap:5, alignItems:'stretch', maxWidth:220, margin:'0 auto' }}>{[1,2,3].map(n=><div key={n} style={{ display:'flex', alignItems:'center', gap:9, background:'var(--paper)', border:'2px solid var(--ink)', borderRadius:10, padding:'6px 10px', boxShadow:'2px 2px 0 var(--ink)' }}><span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, width:16 }}>{n}</span><span style={{ height:8, borderRadius:4, background:'var(--paper-3)', flex:1 }} /></div>)}</div>;
  if (kind === 'pending') return <div style={{ display:'flex', justifyContent:'center' }}><MiniCard bg="var(--paper-2)" label="Pendente" value='"Nova Délhi?"' w={180} /></div>;
  if (kind === 'doubt') return <div style={{ display:'flex', gap:12, justifyContent:'center', alignItems:'center' }}><Avatar nick="Léo" color="tomato" size={48} /><Badge tone="tomato">Duvido!</Badge><Avatar nick="Ana" color="teal" size={48} /></div>;
  if (kind === 'lives') return <div style={{ display:'flex', gap:8, justifyContent:'center', alignItems:'center' }}><Ico name="heart" size={28} color="var(--tomato)" /><Ico name="heart" size={28} color="var(--tomato)" /><Ico name="heart" size={28} color="var(--paper-3)" /></div>;
  return null;
}

// ══════════════════════════════════════════════════════════════
// REGISTRO — um objeto por modo. Adicionar modo = adicionar entrada.
// ══════════════════════════════════════════════════════════════
const TOURS = {
  'word-hint': {
    id:'word-hint', mode:'Palavra & Dica', short:'Palavra & Dica', accent:'tomato', icon:'lightbulb',
    steps:[
      { icon:'venetian-mask', tag:'O jogo', title:'Ache o impostor', body:'Todos recebem a mesma palavra secreta — menos um. Descubram quem está blefando.', art:'twocards' },
      { icon:'eye', tag:'Seu card', title:'Palavra ou dica', body:'Civis veem a palavra. O impostor vê só uma dica vaga e precisa fingir que sabe.', art:'twocards' },
      { icon:'megaphone', tag:'As dicas', title:'Um de cada vez', body:'Em turnos, cada um dá uma dica sobre a palavra — sem entregar de graça pro impostor.', art:'turns' },
      { icon:'vote', tag:'A decisão', title:'Votem e revelem', body:'Discutam, votem em quem acham que é o impostor, e descubram se acertaram.', art:'vote' },
    ],
  },
  'hidden-name': {
    id:'hidden-name', mode:'Impostor Disfarçado', short:'Impostor Disfarçado', accent:'plum', icon:'venetian-mask',
    steps:[
      { icon:'users', tag:'O jogo', title:'Um nome destoa', body:'Todo mundo recebe um nome parecido. Um recebe o diferente — e nem sabe que é o impostor.', art:'names' },
      { icon:'id-card', tag:'Seu card', title:'Você vê um nome', body:'Pode ser o nome do grupo... ou o que destoa. Você não sabe qual dos dois é o seu caso.', art:'onecard' },
      { icon:'message-circle', tag:'A rodada', title:'Investiguem', body:'Façam perguntas sobre "seu" nome. Quem estiver perdido vai se enrolar nas respostas.', art:'chat' },
      { icon:'vote', tag:'A decisão', title:'Votem e revelem', body:'Apontem quem parece deslocado. No fim, o disfarce cai.', art:'vote' },
    ],
  },
  'quem-conhece': {
    id:'quem-conhece', mode:'Quem te Conhece Melhor', short:'Quem te Conhece', accent:'indigo', icon:'users-round',
    steps:[
      { icon:'users-round', tag:'O objetivo', title:'Pensem igual', body:'Vocês jogam em times fixos de 3. A cada pergunta, quanto mais parecidas as respostas do time, mais pontos.', art:'avatars3' },
      { icon:'layers', tag:'As perguntas', title:'Três tipos', body:'Toda rodada cai um destes tipos. O app avisa qual é com uma etiqueta colorida no topo.', art:'qtypes' },
      { icon:'scale', tag:'Pontuação', title:'O app julga sozinho', body:'Nada de voto nem juiz. O servidor compara as respostas do time e distribui os pontos.', art:'scoring' },
      { icon:'eye', tag:'A virada', title:'Revelação encenada', body:'Quando todos responderem, o host revela um time por vez — dá tempo da galera rir. Quem começa alterna a cada rodada.', art:'revealAB' },
    ],
  },
  'top10': {
    id:'top10', mode:'Top 10 & Duvido', short:'Top 10', accent:'teal', icon:'list-ordered',
    steps:[
      { icon:'eye-off', tag:'O jogo', title:'Uma lista secreta', body:'Um tema é revelado a todos (ex.: cidades mais populosas). Os 10 itens da lista só o servidor conhece.', art:'list10' },
      { icon:'megaphone', tag:'Sua vez', title:'Diga um item', body:'Em turnos, cada um fala um item que acha que está na lista. Ninguém sabe se é verdade — nem o servidor revela na hora.', art:'pending' },
      { icon:'shield-alert', tag:'Duvido!', title:'Aposte que é blefe', body:'A qualquer momento, com uma resposta pendente, alguém pode gritar "Duvido!". Errou a aposta, perde uma vida — dos dois lados.', art:'doubt' },
      { icon:'heart', tag:'As vidas', title:'Última vida, fora', body:'Cada um começa com vidas (padrão 1). Quem fica de pé vence — e no fim a lista inteira é revelada, com quem blefou e quem caiu.', art:'lives' },
    ],
  },
};
const TOUR_ORDER = ['word-hint','hidden-name','quem-conhece','top10'];

// ══════════════════════════════════════════════════════════════
// TourSheet — igual pra todos os modos
// ══════════════════════════════════════════════════════════════
function TourSheet({ open, onClose, tour }) {
  const [i, setI] = React.useState(0);
  React.useEffect(()=>{ if(open) setI(0); }, [open, tour]);
  const steps = tour.steps, last = i === steps.length - 1, s = steps[i];
  const finish = () => { try { localStorage.setItem('camaleao:tour:'+tour.id, '1'); } catch(e){} onClose(); };
  return <React.Fragment>
    <div onClick={finish} style={{ position:'absolute', inset:0, background:'rgba(33,27,20,0.5)', zIndex:50, opacity:open?1:0, pointerEvents:open?'auto':'none', transition:'opacity .26s ease' }} />
    <div style={{ position:'absolute', left:0, right:0, bottom:0, zIndex:60, background:'var(--paper)', borderTop:'3px solid var(--ink)', borderTopLeftRadius:28, borderTopRightRadius:28, display:'flex', flexDirection:'column', transform:open?'translateY(0)':'translateY(101%)', transition:'transform .32s cubic-bezier(0.2,0,0.1,1)' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px 4px', flexShrink:0 }}>
        <Badge tone={tour.accent}>{tour.draft ? 'Rascunho' : 'Como jogar'}</Badge>
        <button onClick={finish} aria-label="Fechar" style={{ width:32, height:32, borderRadius:10, border:'2.5px solid var(--ink)', background:'var(--paper)', boxShadow:'2px 2px 0 var(--ink)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><Ico name="x" size={15} /></button>
      </div>
      <div style={{ padding:'8px 22px 4px', minHeight:300 }}>
        <div style={{ display:'flex', justifyContent:'center', marginBottom:18 }}>
          <span style={{ width:60, height:60, borderRadius:17, border:'3px solid var(--ink)', background:'var(--marigold)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-4deg)' }}><Ico name={s.icon} size={28} color="var(--ink)" /></span>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink-soft)' }}>{s.tag}</div>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:28, letterSpacing:'-0.03em', color:'var(--ink)', margin:'6px 0 0' }}>{s.title}</h2>
          <p style={{ fontSize:15, fontWeight:500, lineHeight:1.45, color:'var(--ink-soft)', margin:'10px auto 20px', maxWidth:300 }}>{s.body}</p>
        </div>
        <StepArt kind={s.art} />
      </div>
      <div style={{ display:'flex', gap:7, justifyContent:'center', padding:'18px 0 6px', flexShrink:0 }}>
        {steps.map((_,k)=>(<button key={k} onClick={()=>setI(k)} aria-label={'Passo '+(k+1)} style={{ width:k===i?26:11, height:11, borderRadius:99, border:'2px solid var(--ink)', background:k===i?'var(--ink)':'var(--paper)', cursor:'pointer', padding:0, transition:'width .2s' }} />))}
      </div>
      <div style={{ display:'flex', gap:10, padding:'8px 18px 18px', flexShrink:0 }}>
        {i>0 && <Button variant="secondary" size="lg" onClick={()=>setI(i-1)}><Ico name="arrow-left" size={17} /></Button>}
        {!last
          ? <Button variant="accent" full size="lg" onClick={()=>setI(i+1)}>Próximo <Ico name="arrow-right" size={17} /></Button>
          : <Button variant="accent" full size="lg" onClick={finish}>{tour.draft ? 'Fechar' : 'Bora jogar!'} {!tour.draft && <Ico name="play" size={17} />}</Button>}
      </div>
    </div>
  </React.Fragment>;
}

// ── tela do modo (fundo) parametrizada pelo tour ──
function accentHex(a){ return { tomato:'var(--tomato)', plum:'#7A4FB5', indigo:'var(--indigo)', teal:'var(--teal)' }[a] || 'var(--tomato)'; }
function ModeScreen({ tour, autoOpen, onSeenChange }) {
  const [open, setOpen] = React.useState(autoOpen);
  React.useEffect(()=>{ setOpen(autoOpen); }, [autoOpen, tour]);
  const seen = (()=>{ try { return localStorage.getItem('camaleao:tour:'+tour.id)==='1'; } catch(e){ return false; } })();
  return <div style={{ minHeight:'100%', display:'flex', flexDirection:'column', background:'var(--paper)', position:'relative' }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px', background:accentHex(tour.accent), borderBottom:'2.5px solid var(--ink)', flexShrink:0 }}>
      <div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:10.5, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--paper)', opacity:0.85 }}>Modo</div>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:20, color:'var(--paper)', lineHeight:1.05, marginTop:1 }}>{tour.mode}</div>
      </div>
      <IconBtn name="help-circle" label="Como jogar" onClick={()=>setOpen(true)} />
    </div>
    <div className="scrollarea" style={{ flex:1, overflowY:'auto', padding:'22px 18px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center' }}>
      <span style={{ width:64, height:64, borderRadius:18, border:'3px solid var(--ink)', background:'var(--marigold)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-4deg)' }}><Ico name={tour.icon} size={30} color="var(--ink)" /></span>
      <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', color:'var(--ink)', margin:'18px 0 0' }}>{tour.mode}</h2>
      <p style={{ fontSize:14.5, color:'var(--ink-soft)', fontWeight:500, margin:'12px 0 0', maxWidth:280, lineHeight:1.45 }}>Tela do modo. O tour {seen?'já foi visto':'abre na 1ª vez'} — toque no <strong>?</strong> pra rever quando quiser.</p>
    </div>
    <div style={{ padding:'12px 18px 18px', flexShrink:0, borderTop:'2px solid var(--paper-3)' }}><Button variant="accent" full size="lg">Entrar no modo <Ico name="arrow-right" size={18} /></Button></div>
    <TourSheet open={open} onClose={()=>{ setOpen(false); onSeenChange && onSeenChange(); }} tour={tour} />
  </div>;
}

// ── app com seletor de modo ──
function App() {
  const [modeId, setModeId] = React.useState('word-hint');
  const [tick, setTick] = React.useState(0);
  const tour = TOURS[modeId];
  const seen = (()=>{ try { return localStorage.getItem('camaleao:tour:'+modeId)==='1'; } catch(e){ return false; } })();
  // ao trocar de modo, abre o tour automaticamente se ainda não foi visto
  const [autoOpen, setAutoOpen] = React.useState(!seen);
  React.useEffect(()=>{ const s=(()=>{try{return localStorage.getItem('camaleao:tour:'+modeId)==='1';}catch(e){return false;}})(); setAutoOpen(!s); }, [modeId, tick]);

  React.useEffect(()=>{
    const rail = document.getElementById('flow'); rail.innerHTML='';
    TOUR_ORDER.forEach(id=>{
      const t=TOURS[id]; const b=document.createElement('button');
      b.textContent = t.short + (t.draft?' ·rascunho':''); b.dataset.on=String(modeId===id);
      b.onclick=()=>setModeId(id); rail.appendChild(b);
    });
    const reset = document.getElementById('resetbtn');
    if (reset) reset.onclick = ()=>{ try{ localStorage.removeItem('camaleao:tour:'+modeId); }catch(e){} setTick(t=>t+1); };
  }, [modeId]);

  return <ModeScreen key={modeId+':'+tick} tour={tour} autoOpen={autoOpen} onSeenChange={()=>setTick(t=>t+1)} />;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
