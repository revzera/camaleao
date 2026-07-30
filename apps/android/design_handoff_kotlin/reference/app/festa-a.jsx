// Festa — Landing, Join, Lobby  (consumes the design-system bundle)
const DS = window.CamaleODesignSystem_e6cc17;
const { Button, Input, Avatar, Badge, Card, Icon, GameHeader, PlayerCard } = DS;
const IC = '../assets/icons';
const Ico = (p) => <Icon basePath={IC} {...p} />;

const FCOLORS = ['tomato', 'marigold', 'teal', 'indigo', 'magenta', 'sky', 'plum', 'olive'];
const FCOLOR_HEX = {
  tomato: '#E14B33', marigold: '#F4B53F', teal: '#1E8F76', indigo: '#3A47A6',
  magenta: '#C0418A', sky: '#3E8FD0', plum: '#7A4FB5', olive: '#8A9A3B',
};

// ── Landing ──────────────────────────────────────────────────
function FLanding({ go }) {
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px', position: 'relative', overflow: 'hidden' }}>
      {/* floating decorative sticker avatars, framing the content */}
      <div style={{ position: 'absolute', top: 40, left: 26 }}><Avatar nick="A" color="marigold" size={50} tilt={-12} /></div>
      <div style={{ position: 'absolute', top: 96, right: 28 }}><Avatar nick="Z" color="teal" size={44} tilt={10} /></div>
      <div style={{ position: 'absolute', bottom: 70, right: 34 }}><Avatar nick="?" color="indigo" size={40} tilt={-8} /></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <Badge tone="impostor">Jogo de impostor</Badge>
        <h1 style={{ margin: '14px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 66, lineHeight: 0.92, letterSpacing: '-0.04em', color: 'var(--ink)' }}>
          Camale<span style={{ color: 'var(--tomato)' }}>ã</span>o
        </h1>
        <p style={{ margin: '16px 0 0', fontSize: 17, lineHeight: 1.4, color: 'var(--ink-soft)', fontWeight: 500, maxWidth: 300 }}>
          Junta a galera, distribui os segredos e descobre quem está mentindo.
        </p>
      </div>

      <div style={{ position: 'relative', zIndex: 1, marginTop: 32, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input defaultValue="Bia" placeholder="Seu nome" />
        <Button variant="accent" fullWidth size="lg" onClick={() => go('lobby')}>
          Criar sala <Ico name="arrow-right" size={20} />
        </Button>
      </div>

      <div style={{ position: 'relative', zIndex: 1, marginTop: 22, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', color: 'var(--ink-soft)', fontSize: 13, fontWeight: 500 }}>
        <Ico name="link" size={15} color="var(--ink-soft)" />
        Tem um convite? Toque no link do host
      </div>
    </div>
  );
}

// ── Join ─────────────────────────────────────────────────────
function FJoin({ go }) {
  const [nick, setNick] = React.useState('');
  const [color, setColor] = React.useState('teal');
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <Badge tone="gold">Sala XK4P</Badge>
        <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 38, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          Quem é você?
        </h2>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
        <Avatar nick={nick || '?'} color={color} size={100} tilt={-4} />
      </div>

      <Input value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Seu nome" align="center" autoFocus />

      <div style={{ marginTop: 22 }}>
        <div style={{ textAlign: 'center', marginBottom: 14 }}><Badge tone="neutral">Escolha sua cor</Badge></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, justifyItems: 'center' }}>
          {FCOLORS.map((c) => {
            const on = color === c;
            return (
              <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} style={{
                width: 46, height: 46, borderRadius: 14, cursor: 'pointer',
                background: FCOLOR_HEX[c], border: '2.5px solid var(--ink)',
                boxShadow: on ? '0 0 0 3px var(--paper), 0 0 0 5.5px var(--ink)' : '3px 3px 0 var(--ink)',
                transform: on ? 'translate(-1px,-1px)' : 'none',
                transition: 'transform .12s, box-shadow .12s',
              }} />
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 28 }}>
        <Button variant="primary" fullWidth size="lg" disabled={!nick.trim()} onClick={() => go('lobby')}>Entrar na sala</Button>
      </div>
    </div>
  );
}

// ── Lobby ────────────────────────────────────────────────────
function FModeCard({ tag, name, desc, on, onClick }) {
  return (
    <Card variant={on ? 'gold' : 'default'} interactive padding={14} onClick={onClick}
      shadow style={{ boxShadow: on ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)', transform: on ? 'none' : 'translate(2px,2px)', textAlign: 'left', cursor: 'pointer' }}>
      <Badge tone={on ? 'paper' : 'neutral'}>{tag}</Badge>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, letterSpacing: '-0.02em', marginTop: 8 }}>{name}</div>
      <div style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 3, lineHeight: 1.35, fontWeight: 500 }}>{desc}</div>
    </Card>
  );
}

function FChip({ children, on, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{
      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5, cursor: 'pointer',
      padding: '8px 14px', borderRadius: 11, border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)', color: on ? 'var(--paper)' : 'var(--ink)',
      boxShadow: on ? 'none' : '2px 2px 0 var(--ink)', transform: on ? 'translate(2px,2px)' : 'none',
      transition: 'all .12s',
    }}>{children}</button>
  );
}

function FLobby({ go, players }) {
  const [mode, setMode] = React.useState('word-hint');
  const [rule, setRule] = React.useState('A');
  const [source, setSource] = React.useState('lib');
  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <GameHeader eyebrow="Sala" title="XK4P" action={
        <Button variant="secondary" size="sm"><Ico name="copy" size={16} /> Copiar</Button>
      } />

      <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* roster */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Badge tone="gold">{players.length} na sala</Badge>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: 'var(--ink-soft)' }}>
              <span style={{ width: 9, height: 9, borderRadius: 99, background: 'var(--teal)', border: '1.5px solid var(--ink)' }} /> ao vivo
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {players.map((p, i) => (
              <PlayerCard key={p.id} nick={p.nick} color={p.color} connected={p.connected} isHost={p.isHost} isMe={p.isMe} tilt={i % 2 ? 4 : -4} iconBasePath={IC} />
            ))}
          </div>
        </div>

        {/* host config */}
        <div>
          <div style={{ marginBottom: 12 }}><Badge tone="neutral">Config do host</Badge></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <FModeCard tag="Modo 1" name="Palavra & Dica" desc="Civis recebem a palavra. O impostor, só uma dica." on={mode === 'word-hint'} onClick={() => setMode('word-hint')} />
            <FModeCard tag="Modo 2" name="Impostor Disfarçado" desc="Todos recebem um nome. Um destoa — e nem sabe." on={mode === 'hidden-name'} onClick={() => setMode('hidden-name')} />
          </div>
        </div>

        <div>
          <div style={{ marginBottom: 10 }}><Badge tone="neutral">Conteúdo</Badge></div>
          <div style={{ display: 'flex', gap: 9 }}>
            <FChip on={source === 'lib'} onClick={() => setSource('lib')}>Biblioteca</FChip>
            <FChip on={source === 'host'} onClick={() => setSource('host')}>Host digita</FChip>
          </div>
        </div>

        <div>
          <div style={{ marginBottom: 10 }}><Badge tone="neutral">Regra de vitória</Badge></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
            <FChip on={rule === 'A'} onClick={() => setRule('A')}>Pegou, perdeu</FChip>
            <FChip on={rule === 'B'} onClick={() => setRule('B')}>Última chance</FChip>
            <FChip on={rule === 'C'} onClick={() => setRule('C')}>Passou batido</FChip>
            <FChip on={rule === 'D'} onClick={() => setRule('D')}>Empate</FChip>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 20px 26px' }}>
        <Button variant="accent" fullWidth size="lg" onClick={() => go('clue')}>
          Começar o jogo <Ico name="play" size={19} />
        </Button>
      </div>
    </div>
  );
}

Object.assign(window, { FLanding, FJoin, FLobby });
