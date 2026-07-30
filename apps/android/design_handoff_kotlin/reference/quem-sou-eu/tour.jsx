// ───────────────────────────────────────────────────────────────
// Camaleão — Tour (bottom sheet) do modo "Quem Sou Eu?"
// Reutiliza Ico/Badge/Button/Avatar já globais (definidos em quem-sou-eu.jsx).
// Abre sozinho na 1ª vez (localStorage) e reabre pelo botão "?" no TopBar.
// ───────────────────────────────────────────────────────────────

const TOUR_QSE = {
  id: 'quem-sou-eu',
  accent: 'plum',
  steps: [
    {
      icon: 'drama',
      tag: 'O objetivo',
      title: 'Um personagem secreto',
      body: 'Você recebe um personagem que só os outros veem — nunca você. O jogo é descobrir quem você é fazendo perguntas de sim/não em voz alta.',
      art: 'secret',
    },
    {
      icon: 'list-checks',
      tag: 'Como recebe',
      title: 'Duas formas de distribuir',
      body: 'O host escolhe: os próprios jogadores escrevem o personagem de um colega, ou o app sugere 3 opções e o grupo vota.',
      art: 'methods',
    },
    {
      icon: 'volume-2',
      tag: 'As perguntas',
      title: 'Tudo em voz alta',
      body: 'Pergunte pros seus colegas — sim ou não. O app não participa, não arbitra e não registra nada disso.',
      art: 'ask',
    },
    {
      icon: 'notebook-pen',
      tag: 'Suas pistas',
      title: 'Anotações privadas',
      body: 'Vá anotando o que descobrir sobre você mesmo. Só você vê — nem os outros jogadores, nem o servidor.',
      art: 'notes',
    },
    {
      icon: 'eye',
      tag: 'O final',
      title: 'Revelação sem placar',
      body: 'O host encerra quando achar que rendeu o suficiente. No final, todo mundo vê quem era quem — e suas próprias anotações também.',
      art: 'reveal',
    },
  ],
};

function StepArtQSE({ kind }) {
  if (kind === 'secret') {
    return <div style={{ display:'flex', justifyContent:'center' }}>
      <div style={{ position:'relative' }}>
        <Avatar nick="?" color="plum" size={72} tilt={-3} />
        <span style={{ position:'absolute', bottom:-8, left:'50%', transform:'translateX(-50%)' }}><Badge tone="plum">???</Badge></span>
      </div>
    </div>;
  }
  if (kind === 'methods') {
    return <div style={{ display:'flex', flexDirection:'column', gap:8, alignItems:'center' }}>
      <Badge tone="neutral" icon={<Ico name="pencil-line" size={13} color="var(--ink)" style={{ marginRight:2 }} />}>Jogadores escrevem</Badge>
      <Badge tone="plum" icon={<Ico name="list-checks" size={13} color="var(--paper)" style={{ marginRight:2 }} />}>Sistema + votação</Badge>
    </div>;
  }
  if (kind === 'ask') {
    return <div style={{ display:'flex', gap:10, justifyContent:'center', alignItems:'center' }}>
      <Avatar nick="Bia" color="indigo" size={44} tilt={-4} />
      <Ico name="message-circle-question" size={22} color="var(--ink-soft)" />
      <Avatar nick="Léo" color="tomato" size={44} tilt={4} />
    </div>;
  }
  if (kind === 'notes') {
    return <div style={{ maxWidth:240, margin:'0 auto', background:'var(--paper-2)', border:'2px solid var(--paper-3)', borderRadius:11, padding:'10px 12px', textAlign:'left' }}>
      <div style={{ fontSize:13, color:'var(--ink-soft)', fontWeight:500, fontStyle:'italic', lineHeight:1.4 }}>"mulher, loira, brasileira, cantora…"</div>
    </div>;
  }
  // reveal
  return <div style={{ display:'flex', gap:8, justifyContent:'center', alignItems:'center' }}>
    <Ico name="eye" size={18} color="var(--ink-soft)" />
    <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:14, color:'var(--ink)' }}>Quem era quem</span>
  </div>;
}

function TourSheetQSE({ open, onClose }) {
  const [i, setI] = React.useState(0);
  React.useEffect(()=>{ if(open) setI(0); }, [open]);
  const steps = TOUR_QSE.steps, last = i === steps.length - 1, s = steps[i];
  const finish = () => { try { localStorage.setItem('camaleao:tour:'+TOUR_QSE.id, '1'); } catch(e){} onClose(); };
  return <React.Fragment>
    <div onClick={finish} style={{ position:'absolute', inset:0, background:'rgba(33,27,20,0.5)', zIndex:50, opacity:open?1:0, pointerEvents:open?'auto':'none', transition:'opacity .26s ease' }} />
    <div style={{ position:'absolute', left:0, right:0, bottom:0, zIndex:60, background:'var(--paper)', borderTop:'3px solid var(--ink)', borderTopLeftRadius:28, borderTopRightRadius:28, display:'flex', flexDirection:'column', transform:open?'translateY(0)':'translateY(101%)', transition:'transform .32s cubic-bezier(0.2,0,0.1,1)' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px 4px', flexShrink:0 }}>
        <Badge tone={TOUR_QSE.accent}>Como jogar</Badge>
        <button onClick={finish} aria-label="Fechar" style={{ width:32, height:32, borderRadius:10, border:'2.5px solid var(--ink)', background:'var(--paper)', boxShadow:'2px 2px 0 var(--ink)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><Ico name="x" size={15} /></button>
      </div>
      <div style={{ padding:'8px 22px 4px', minHeight:300 }}>
        <div style={{ display:'flex', justifyContent:'center', marginBottom:18 }}>
          <span style={{ width:60, height:60, borderRadius:17, border:'3px solid var(--ink)', background:'var(--marigold)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'4px 4px 0 var(--ink)', transform:'rotate(-4deg)' }}>
            <Ico name={s.icon} size={28} color="var(--ink)" />
          </span>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink-soft)' }}>{s.tag}</div>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:26, letterSpacing:'-0.03em', color:'var(--ink)', margin:'6px 0 0' }}>{s.title}</h2>
          <p style={{ fontSize:14.5, fontWeight:500, lineHeight:1.45, color:'var(--ink-soft)', margin:'10px auto 20px', maxWidth:290 }}>{s.body}</p>
        </div>
        <StepArtQSE kind={s.art} />
      </div>
      <div style={{ display:'flex', gap:7, justifyContent:'center', padding:'18px 0 6px', flexShrink:0 }}>
        {steps.map((_,k)=>(
          <button key={k} onClick={()=>setI(k)} aria-label={'Passo '+(k+1)} style={{ width:k===i?26:11, height:11, borderRadius:99, border:'2px solid var(--ink)', background:k===i?'var(--ink)':'var(--paper)', cursor:'pointer', padding:0, transition:'width .2s' }} />
        ))}
      </div>
      <div style={{ display:'flex', gap:10, padding:'8px 18px 18px', flexShrink:0 }}>
        {i>0 && <Button variant="secondary" size="lg" onClick={()=>setI(i-1)}><Ico name="arrow-left" size={17} /></Button>}
        {!last
          ? <Button variant="accent" full size="lg" onClick={()=>setI(i+1)}>Próximo <Ico name="arrow-right" size={17} /></Button>
          : <Button variant="accent" full size="lg" onClick={finish}>Bora jogar! <Ico name="play" size={17} /></Button>}
      </div>
    </div>
  </React.Fragment>;
}
