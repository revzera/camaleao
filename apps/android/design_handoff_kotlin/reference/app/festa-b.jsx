// Festa — Clue, Discussion, Voting, Guess, Reveal  (consumes the bundle)
const DSB = window.CamaleODesignSystem_e6cc17;
const { Button: BtnB, Input: InputB, Badge: BadgeB, Card: CardB, Icon: IconB, GameHeader: HeaderB, SecretCard: SecretB, VoteOption: VoteB } = DSB;
const ICB = '../assets/icons';
const IcoB = (p) => <IconB basePath={ICB} {...p} />;

function FClueRow({ nick, color, clue, skipped }) {
  const { Avatar } = DSB;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 0', borderBottom: '2px dashed var(--paper-3)' }}>
      <Avatar nick={nick} color={color} size={30} shadow={false} />
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--ink-soft)', width: 56 }}>{nick}</span>
      <span style={{ fontSize: 16, fontWeight: 600, color: skipped ? 'var(--ink-faint)' : 'var(--ink)', fontStyle: skipped ? 'italic' : 'normal' }}>
        {skipped ? 'pulou' : clue}
      </span>
    </div>
  );
}

// ── Clue ─────────────────────────────────────────────────────
function FClue({ go, me, clues, turnNick }) {
  const [draft, setDraft] = React.useState('');
  const myTurn = turnNick === me.nick;
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', padding: '8px 20px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0 16px' }}>
        <BadgeB tone="gold">Fase · Dicas</BadgeB>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--ink-soft)' }}>Vez de {turnNick}</span>
      </div>

      <SecretB role={me.role} word={me.word} hint={me.hint} category={me.category} compact defaultRevealed iconBasePath={ICB} />

      <div style={{ marginTop: 18 }}>
        {myTurn ? (
          <div>
            <div style={{ marginBottom: 10 }}><BadgeB tone="success">Sua vez!</BadgeB></div>
            <div style={{ display: 'flex', gap: 9 }}>
              <InputB value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Sua dica..." style={{ flex: 1 }} />
              <BtnB variant="primary" onClick={() => go('discussion')}>Enviar</BtnB>
            </div>
          </div>
        ) : (
          <CardB variant="sunken" padding={13} style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <IcoB name="clock" size={16} color="var(--ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--ink-soft)', fontSize: 14.5 }}>Esperando {turnNick} dar a dica</span>
          </CardB>
        )}
      </div>

      <div style={{ marginTop: 20, flex: 1 }}>
        <div style={{ marginBottom: 6 }}><BadgeB tone="neutral">Dicas até agora</BadgeB></div>
        {clues.map((c, i) => <FClueRow key={i} {...c} />)}
      </div>

      <div style={{ padding: '12px 0 24px' }}>
        <BtnB variant="ghost" fullWidth size="sm" onClick={() => go('discussion')}>Pular quem está AFK (host)</BtnB>
      </div>
    </div>
  );
}

// ── Discussion ───────────────────────────────────────────────
function FDiscussion({ go, clues }) {
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', padding: '8px 20px 0' }}>
      <div style={{ padding: '8px 0 4px' }}><BadgeB tone="gold">Fase · Discussão</BadgeB></div>
      <div style={{ textAlign: 'center', padding: '18px 0 6px' }}>
        <div style={{ display: 'inline-flex', width: 64, height: 64, borderRadius: 18, border: 'var(--border)', background: 'var(--indigo)', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)', transform: 'rotate(-5deg)' }}>
          <IcoB name="message-circle" size={30} color="var(--paper)" />
        </div>
        <h2 style={{ margin: '18px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.03em', color: 'var(--ink)', lineHeight: 1 }}>
          Falem alto!
        </h2>
        <p style={{ margin: '12px auto 0', maxWidth: 290, fontSize: 15.5, fontWeight: 500, lineHeight: 1.42, color: 'var(--ink-soft)' }}>
          Debatam as dicas em voz alta e tentem farejar o impostor. Quando der, o host abre a votação.
        </p>
      </div>

      <CardB variant="sunken" padding={16} style={{ marginTop: 22 }}>
        <div style={{ marginBottom: 4 }}><BadgeB tone="gold">As dicas</BadgeB></div>
        {clues.map((c, i) => <FClueRow key={i} {...c} />)}
      </CardB>

      <div style={{ flex: 1 }} />
      <div style={{ padding: '16px 0 24px' }}>
        <BtnB variant="accent" fullWidth size="lg" onClick={() => go('voting')}>Abrir votação <IcoB name="vote" size={19} /></BtnB>
      </div>
    </div>
  );
}

// ── Voting ───────────────────────────────────────────────────
function FVoting({ go, others }) {
  const [pick, setPick] = React.useState(null);
  const [voted, setVoted] = React.useState(false);
  const { Avatar } = DSB;
  const total = others.length + 1;
  const count = voted ? 4 : 3;
  const picked = others.find((p) => p.id === pick);
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', padding: '8px 20px 0' }}>
      <div style={{ padding: '8px 0 14px', textAlign: 'center' }}>
        <BadgeB tone="impostor">Votação</BadgeB>
        <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          Quem é o impostor?
        </h2>
        <div style={{ marginTop: 16, display: 'flex', gap: 5, justifyContent: 'center' }}>
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} style={{ width: 26, height: 12, borderRadius: 4, border: '2px solid var(--ink)', background: i < count ? 'var(--teal)' : 'var(--paper)' }} />
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)' }}>{count} de {total} já votaram</div>
      </div>

      {voted ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Avatar nick={picked.nick} color={picked.color} size={92} tilt={-4} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)' }}>Você votou em</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, letterSpacing: '-0.02em', color: 'var(--ink)' }}>{picked.nick}</div>
          </div>
          <CardB variant="sunken" padding={11} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <IcoB name="clock" size={15} color="var(--ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--ink-soft)', fontSize: 14 }}>Esperando os outros...</span>
          </CardB>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {others.map((p, i) => (
            <VoteB key={p.id} nick={p.nick} color={p.color} selected={pick === p.id} onSelect={() => setPick(p.id)} tilt={i % 2 ? 5 : -5} />
          ))}
        </div>
      )}

      <div style={{ flex: voted ? 0 : 1 }} />
      <div style={{ padding: '14px 0 24px' }}>
        {!voted
          ? <BtnB variant="primary" fullWidth size="lg" disabled={!pick} onClick={() => setVoted(true)}>Confirmar voto</BtnB>
          : <BtnB variant="ghost" fullWidth size="sm" onClick={() => go('reveal')}>Forçar resultado (host)</BtnB>}
      </div>
    </div>
  );
}

// ── Impostor guess ───────────────────────────────────────────
function FGuess({ go, isImpostor }) {
  const [guess, setGuess] = React.useState('');
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', width: 68, height: 68, borderRadius: 20, border: 'var(--border)', background: 'var(--tomato)', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)', transform: 'rotate(-6deg)' }}>
          <IcoB name="venetian-mask" size={32} color="var(--paper)" />
        </div>
        <div style={{ marginTop: 18 }}><BadgeB tone="impostor">Última chance</BadgeB></div>
        {isImpostor ? (
          <React.Fragment>
            <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.03em', color: 'var(--ink)' }}>Você foi pego.</h2>
            <p style={{ margin: '10px auto 22px', maxWidth: 280, fontSize: 15.5, fontWeight: 500, lineHeight: 1.42, color: 'var(--ink-soft)' }}>
              Mas dá pra virar: adivinhe a palavra secreta e você ganha.
            </p>
            <InputB value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Qual era a palavra?" align="center" />
            <div style={{ marginTop: 12 }}><BtnB variant="accent" fullWidth size="lg" disabled={!guess.trim()} onClick={() => go('reveal')}>Palpitar</BtnB></div>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, letterSpacing: '-0.03em', color: 'var(--ink)' }}>O impostor foi pego</h2>
            <p style={{ margin: '10px auto 0', maxWidth: 280, fontSize: 15.5, fontWeight: 500, lineHeight: 1.42, color: 'var(--ink-soft)' }}>
              Ele está tentando adivinhar a palavra. Se acertar, vira o jogo...
            </p>
            <div style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--ink-soft)', fontWeight: 600, fontSize: 14 }}>
              <IcoB name="clock" size={15} color="var(--ink-soft)" /> Aguardando o palpite
            </div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

// ── Reveal ───────────────────────────────────────────────────
function FReveal({ go, result }) {
  const { Avatar } = DSB;
  const civ = result.winner === 'civilians';
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', padding: '8px 20px 0' }}>
      <CardB variant={civ ? 'teal' : 'accent'} padding={24} style={{ marginTop: 8, textAlign: 'center', boxShadow: 'var(--shadow-hard-lg)' }}>
        <div style={{ display: 'inline-flex', width: 54, height: 54, borderRadius: 16, border: 'var(--border)', background: 'var(--paper)', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard-sm)' }}>
          <IcoB name={civ ? 'circle-check-big' : 'venetian-mask'} size={26} color="var(--ink)" />
        </div>
        <h1 style={{ margin: '14px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 38, letterSpacing: '-0.035em', lineHeight: 0.98, color: 'var(--paper)' }}>
          {civ ? 'Civis venceram!' : 'Impostor venceu!'}
        </h1>
        <p style={{ margin: '10px auto 0', maxWidth: 280, fontSize: 14.5, fontWeight: 600, lineHeight: 1.4, color: 'var(--paper)', opacity: 0.95 }}>{result.reason}</p>
      </CardB>

      <CardB padding={14} style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
        <Avatar nick={result.impostor.nick} color={result.impostor.color} size={52} tilt={-5} />
        <div>
          <BadgeB tone="impostor">O impostor era</BadgeB>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, letterSpacing: '-0.02em', color: 'var(--ink)', marginTop: 4 }}>{result.impostor.nick}</div>
        </div>
      </CardB>

      <div style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 10 }}><BadgeB tone="neutral">Os segredos</BadgeB></div>
        <div style={{ display: 'flex', gap: 12 }}>
          <CardB variant="gold" padding={14} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink)', opacity: 0.7 }}>Palavra (civis)</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--ink)', marginTop: 6, lineHeight: 1.1 }}>{result.civilValue}</div>
          </CardB>
          <CardB variant="accent" padding={14} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--paper)', opacity: 0.85 }}>Dica (impostor)</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--paper)', marginTop: 6, lineHeight: 1.1 }}>{result.impostorValue}</div>
          </CardB>
        </div>
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ padding: '16px 0 24px' }}>
        <BtnB variant="primary" fullWidth size="lg" onClick={() => go('lobby')}><IcoB name="rotate-ccw" size={18} color="var(--paper)" /> Jogar de novo</BtnB>
      </div>
    </div>
  );
}

Object.assign(window, { FClue, FDiscussion, FVoting, FGuess, FReveal });
