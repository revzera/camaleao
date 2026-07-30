/* @ds-bundle: {"format":4,"namespace":"CamaleODesignSystem_e6cc17","components":[{"name":"Avatar","sourcePath":"components/display/Avatar.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"Card","sourcePath":"components/display/Card.jsx"},{"name":"Icon","sourcePath":"components/display/Icon.jsx"},{"name":"Button","sourcePath":"components/forms/Button.jsx"},{"name":"IconButton","sourcePath":"components/forms/IconButton.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"GameHeader","sourcePath":"components/game/GameHeader.jsx"},{"name":"PlayerCard","sourcePath":"components/game/PlayerCard.jsx"},{"name":"SecretCard","sourcePath":"components/game/SecretCard.jsx"},{"name":"VoteOption","sourcePath":"components/game/VoteOption.jsx"}],"sourceHashes":{"app/festa-a.jsx":"0b517246e38d","app/festa-b.jsx":"31402dc18332","app/ios-frame.jsx":"be3343be4b51","components/display/Avatar.jsx":"18ab028386ba","components/display/Badge.jsx":"44ecd3643a30","components/display/Card.jsx":"5fe80afb14c8","components/display/Icon.jsx":"04781cbcfdff","components/forms/Button.jsx":"c96562a527a3","components/forms/IconButton.jsx":"86919458da0d","components/forms/Input.jsx":"43b9aa796f7b","components/game/GameHeader.jsx":"8f7ca0fbfa76","components/game/PlayerCard.jsx":"cd0eb6c27d9f","components/game/SecretCard.jsx":"a7a70d22cadb","components/game/VoteOption.jsx":"7b9bf810ca06","design_handoff_festa/ui_kits/camaleao_festa/festa-a.jsx":"e9cda553b7d2","design_handoff_festa/ui_kits/camaleao_festa/festa-b.jsx":"7a2cd957f1d2","design_handoff_festa/ui_kits/camaleao_festa/ios-frame.jsx":"be3343be4b51","image-slot.js":"96b875730c74","lobby-1c/LobbyHostConfig.jsx":"1a610115734e","lobby-explorations/lobby-explorations.jsx":"eeffc5c7a325","modo-quem-conhece/modo-quem-conhece.jsx":"35a44d1e3de0","quem-sabe-mais/quem-sabe-mais.jsx":"6d7616c75cf6","quem-sou-eu/image-slot.js":"96b875730c74","quem-sou-eu/quem-sou-eu.jsx":"b00364316759","quem-sou-eu/tour.jsx":"b872a37fbc22","scratch/bg-options/background.jsx":"97ca2b6c1b18","scratch/bg-options/festa-a.jsx":"0b517246e38d","scratch/bg-options/ios-frame.jsx":"be3343be4b51","scratch/mode-carousel/ModeCarousel.jsx":"a0878ef2d996","scratch/mode-carousel/ios-frame.jsx":"be3343be4b51","tours-modos/tours-modos.jsx":"43667bc0d495"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.CamaleODesignSystem_e6cc17 = window.CamaleODesignSystem_e6cc17 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// app/festa-a.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Festa — Landing, Join, Lobby  (consumes the design-system bundle)
const DS = window.CamaleODesignSystem_e6cc17;
const {
  Button,
  Input,
  Avatar,
  Badge,
  Card,
  Icon,
  GameHeader,
  PlayerCard
} = DS;
const IC = '../assets/icons';
const Ico = p => /*#__PURE__*/React.createElement(Icon, _extends({
  basePath: IC
}, p));
const FCOLORS = ['tomato', 'marigold', 'teal', 'indigo', 'magenta', 'sky', 'plum', 'olive'];
const FCOLOR_HEX = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};

// ── Landing ──────────────────────────────────────────────────
function FLanding({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 40,
      left: 26
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "A",
    color: "marigold",
    size: 50,
    tilt: -12
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 96,
      right: 28
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "Z",
    color: "teal",
    size: 44,
    tilt: 10
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 70,
      right: 34
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "?",
    color: "indigo",
    size: 40,
    tilt: -8
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "impostor"
  }, "Jogo de impostor"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '14px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 66,
      lineHeight: 0.92,
      letterSpacing: '-0.04em',
      color: 'var(--ink)'
    }
  }, "Camale", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--tomato)'
    }
  }, "\xE3"), "o"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '16px 0 0',
      fontSize: 17,
      lineHeight: 1.4,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      maxWidth: 300
    }
  }, "Junta a galera, distribui os segredos e descobre quem est\xE1 mentindo.")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 32,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Input, {
    defaultValue: "Bia",
    placeholder: "Seu nome"
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('lobby')
  }, "Criar sala ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 20
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 22,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      justifyContent: 'center',
      color: 'var(--ink-soft)',
      fontSize: 13,
      fontWeight: 500
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "link",
    size: 15,
    color: "var(--ink-soft)"
  }), "Tem um convite? Toque no link do host"));
}

// ── Join ─────────────────────────────────────────────────────
function FJoin({
  go
}) {
  const [nick, setNick] = React.useState('');
  const [color, setColor] = React.useState('teal');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, "Sala XK4P"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem \xE9 voc\xEA?")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: nick || '?',
    color: color,
    size: 100,
    tilt: -4
  })), /*#__PURE__*/React.createElement(Input, {
    value: nick,
    onChange: e => setNick(e.target.value),
    placeholder: "Seu nome",
    align: "center",
    autoFocus: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Escolha sua cor")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      justifyItems: 'center'
    }
  }, FCOLORS.map(c => {
    const on = color === c;
    return /*#__PURE__*/React.createElement("button", {
      key: c,
      type: "button",
      onClick: () => setColor(c),
      "aria-label": c,
      style: {
        width: 46,
        height: 46,
        borderRadius: 14,
        cursor: 'pointer',
        background: FCOLOR_HEX[c],
        border: '2.5px solid var(--ink)',
        boxShadow: on ? '0 0 0 3px var(--paper), 0 0 0 5.5px var(--ink)' : '3px 3px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'none',
        transition: 'transform .12s, box-shadow .12s'
      }
    });
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 28
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    disabled: !nick.trim(),
    onClick: () => go('lobby')
  }, "Entrar na sala")));
}

// ── Lobby ────────────────────────────────────────────────────
function FModeCard({
  tag,
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement(Card, {
    variant: on ? 'gold' : 'default',
    interactive: true,
    padding: 14,
    onClick: onClick,
    shadow: true,
    style: {
      boxShadow: on ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)',
      transform: on ? 'none' : 'translate(2px,2px)',
      textAlign: 'left',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: on ? 'paper' : 'neutral'
  }, tag), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      letterSpacing: '-0.02em',
      marginTop: 8
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13.5,
      color: 'var(--ink-soft)',
      marginTop: 3,
      lineHeight: 1.35,
      fontWeight: 500
    }
  }, desc));
}
function FChip({
  children,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13.5,
      cursor: 'pointer',
      padding: '8px 14px',
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      color: on ? 'var(--paper)' : 'var(--ink)',
      boxShadow: on ? 'none' : '2px 2px 0 var(--ink)',
      transform: on ? 'translate(2px,2px)' : 'none',
      transition: 'all .12s'
    }
  }, children);
}
function FLobby({
  go,
  players
}) {
  const [mode, setMode] = React.useState('word-hint');
  const [rule, setRule] = React.useState('A');
  const [source, setSource] = React.useState('lib');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement(GameHeader, {
    eyebrow: "Sala",
    title: "XK4P",
    action: /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm"
    }, /*#__PURE__*/React.createElement(Ico, {
      name: "copy",
      size: 16
    }), " Copiar")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, players.length, " na sala"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 12.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: 99,
      background: 'var(--teal)',
      border: '1.5px solid var(--ink)'
    }
  }), " ao vivo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement(PlayerCard, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    connected: p.connected,
    isHost: p.isHost,
    isMe: p.isMe,
    tilt: i % 2 ? 4 : -4,
    iconBasePath: IC
  })))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Config do host")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 1",
    name: "Palavra & Dica",
    desc: "Civis recebem a palavra. O impostor, s\xF3 uma dica.",
    on: mode === 'word-hint',
    onClick: () => setMode('word-hint')
  }), /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 2",
    name: "Impostor Disfar\xE7ado",
    desc: "Todos recebem um nome. Um destoa \u2014 e nem sabe.",
    on: mode === 'hidden-name',
    onClick: () => setMode('hidden-name')
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Conte\xFAdo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: source === 'lib',
    onClick: () => setSource('lib')
  }, "Biblioteca"), /*#__PURE__*/React.createElement(FChip, {
    on: source === 'host',
    onClick: () => setSource('host')
  }, "Host digita"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Regra de vit\xF3ria")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'A',
    onClick: () => setRule('A')
  }, "Pegou, perdeu"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'B',
    onClick: () => setRule('B')
  }, "\xDAltima chance"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'C',
    onClick: () => setRule('C')
  }, "Passou batido"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'D',
    onClick: () => setRule('D')
  }, "Empate")))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 20px 26px'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('clue')
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 19
  }))));
}
Object.assign(window, {
  FLanding,
  FJoin,
  FLobby
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "app/festa-a.jsx", error: String((e && e.message) || e) }); }

// app/festa-b.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Festa — Clue, Discussion, Voting, Guess, Reveal  (consumes the bundle)
const DSB = window.CamaleODesignSystem_e6cc17;
const {
  Button: BtnB,
  Input: InputB,
  Badge: BadgeB,
  Card: CardB,
  Icon: IconB,
  GameHeader: HeaderB,
  SecretCard: SecretB,
  VoteOption: VoteB
} = DSB;
const ICB = '../assets/icons';
const IcoB = p => /*#__PURE__*/React.createElement(IconB, _extends({
  basePath: ICB
}, p));
function FClueRow({
  nick,
  color,
  clue,
  skipped
}) {
  const {
    Avatar
  } = DSB;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      padding: '9px 0',
      borderBottom: '2px dashed var(--paper-3)'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: nick,
    color: color,
    size: 30,
    shadow: false
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 14,
      color: 'var(--ink-soft)',
      width: 56
    }
  }, nick), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 600,
      color: skipped ? 'var(--ink-faint)' : 'var(--ink)',
      fontStyle: skipped ? 'italic' : 'normal'
    }
  }, skipped ? 'pulou' : clue));
}

// ── Clue ─────────────────────────────────────────────────────
function FClue({
  go,
  me,
  clues,
  turnNick
}) {
  const [draft, setDraft] = React.useState('');
  const myTurn = turnNick === me.nick;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 0 16px'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "Fase \xB7 Dicas"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      color: 'var(--ink-soft)'
    }
  }, "Vez de ", turnNick)), /*#__PURE__*/React.createElement(SecretB, {
    role: me.role,
    word: me.word,
    hint: me.hint,
    category: me.category,
    compact: true,
    defaultRevealed: true,
    iconBasePath: ICB
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, myTurn ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "success"
  }, "Sua vez!")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(InputB, {
    value: draft,
    onChange: e => setDraft(e.target.value),
    placeholder: "Sua dica...",
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    onClick: () => go('discussion')
  }, "Enviar"))) : /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 13,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: 'var(--ink-soft)',
      fontSize: 14.5
    }
  }, "Esperando ", turnNick, " dar a dica"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "neutral"
  }, "Dicas at\xE9 agora")), clues.map((c, i) => /*#__PURE__*/React.createElement(FClueRow, _extends({
    key: i
  }, c)))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "ghost",
    fullWidth: true,
    size: "sm",
    onClick: () => go('discussion')
  }, "Pular quem est\xE1 AFK (host)")));
}

// ── Discussion ───────────────────────────────────────────────
function FDiscussion({
  go,
  clues
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 0 4px'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "Fase \xB7 Discuss\xE3o")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      padding: '18px 0 6px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 64,
      height: 64,
      borderRadius: 18,
      border: 'var(--border)',
      background: 'var(--indigo)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard)',
      transform: 'rotate(-5deg)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "message-circle",
    size: 30,
    color: "var(--paper)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '18px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, "Falem alto!"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '12px auto 0',
      maxWidth: 290,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Debatam as dicas em voz alta e tentem farejar o impostor. Quando der, o host abre a vota\xE7\xE3o.")), /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 16,
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "As dicas")), clues.map((c, i) => /*#__PURE__*/React.createElement(FClueRow, _extends({
    key: i
  }, c)))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('voting')
  }, "Abrir vota\xE7\xE3o ", /*#__PURE__*/React.createElement(IcoB, {
    name: "vote",
    size: 19
  }))));
}

// ── Voting ───────────────────────────────────────────────────
function FVoting({
  go,
  others
}) {
  const [pick, setPick] = React.useState(null);
  const [voted, setVoted] = React.useState(false);
  const {
    Avatar
  } = DSB;
  const total = others.length + 1;
  const count = voted ? 4 : 3;
  const picked = others.find(p => p.id === pick);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 0 14px',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "Vota\xE7\xE3o"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem \xE9 o impostor?"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      display: 'flex',
      gap: 5,
      justifyContent: 'center'
    }
  }, Array.from({
    length: total
  }).map((_, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 26,
      height: 12,
      borderRadius: 4,
      border: '2px solid var(--ink)',
      background: i < count ? 'var(--teal)' : 'var(--paper)'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 13,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, count, " de ", total, " j\xE1 votaram")), voted ? /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: picked.nick,
    color: picked.color,
    size: 92,
    tilt: -4
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, "Voc\xEA votou em"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, picked.nick)), /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 11,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 15,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: 'var(--ink-soft)',
      fontSize: 14
    }
  }, "Esperando os outros..."))) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 12
    }
  }, others.map((p, i) => /*#__PURE__*/React.createElement(VoteB, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    selected: pick === p.id,
    onSelect: () => setPick(p.id),
    tilt: i % 2 ? 5 : -5
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: voted ? 0 : 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 0 24px'
    }
  }, !voted ? /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    disabled: !pick,
    onClick: () => setVoted(true)
  }, "Confirmar voto") : /*#__PURE__*/React.createElement(BtnB, {
    variant: "ghost",
    fullWidth: true,
    size: "sm",
    onClick: () => go('reveal')
  }, "For\xE7ar resultado (host)")));
}

// ── Impostor guess ───────────────────────────────────────────
function FGuess({
  go,
  isImpostor
}) {
  const [guess, setGuess] = React.useState('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 68,
      height: 68,
      borderRadius: 20,
      border: 'var(--border)',
      background: 'var(--tomato)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard)',
      transform: 'rotate(-6deg)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "venetian-mask",
    size: 32,
    color: "var(--paper)"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "\xDAltima chance")), isImpostor ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Voc\xEA foi pego."), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 22px',
      maxWidth: 280,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Mas d\xE1 pra virar: adivinhe a palavra secreta e voc\xEA ganha."), /*#__PURE__*/React.createElement(InputB, {
    value: guess,
    onChange: e => setGuess(e.target.value),
    placeholder: "Qual era a palavra?",
    align: "center"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    disabled: !guess.trim(),
    onClick: () => go('reveal')
  }, "Palpitar"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "O impostor foi pego"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 0',
      maxWidth: 280,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Ele est\xE1 tentando adivinhar a palavra. Se acertar, vira o jogo..."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      fontSize: 14
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 15,
    color: "var(--ink-soft)"
  }), " Aguardando o palpite"))));
}

// ── Reveal ───────────────────────────────────────────────────
function FReveal({
  go,
  result
}) {
  const {
    Avatar
  } = DSB;
  const civ = result.winner === 'civilians';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement(CardB, {
    variant: civ ? 'teal' : 'accent',
    padding: 24,
    style: {
      marginTop: 8,
      textAlign: 'center',
      boxShadow: 'var(--shadow-hard-lg)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 54,
      height: 54,
      borderRadius: 16,
      border: 'var(--border)',
      background: 'var(--paper)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard-sm)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: civ ? 'circle-check-big' : 'venetian-mask',
    size: 26,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '14px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: '-0.035em',
      lineHeight: 0.98,
      color: 'var(--paper)'
    }
  }, civ ? 'Civis venceram!' : 'Impostor venceu!'), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 0',
      maxWidth: 280,
      fontSize: 14.5,
      fontWeight: 600,
      lineHeight: 1.4,
      color: 'var(--paper)',
      opacity: 0.95
    }
  }, result.reason)), /*#__PURE__*/React.createElement(CardB, {
    padding: 14,
    style: {
      marginTop: 18,
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: result.impostor.nick,
    color: result.impostor.color,
    size: 52,
    tilt: -5
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "O impostor era"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 24,
      letterSpacing: '-0.02em',
      color: 'var(--ink)',
      marginTop: 4
    }
  }, result.impostor.nick))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "neutral"
  }, "Os segredos")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(CardB, {
    variant: "gold",
    padding: 14,
    style: {
      flex: 1,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--ink)',
      opacity: 0.7
    }
  }, "Palavra (civis)"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--ink)',
      marginTop: 6,
      lineHeight: 1.1
    }
  }, result.civilValue)), /*#__PURE__*/React.createElement(CardB, {
    variant: "accent",
    padding: 14,
    style: {
      flex: 1,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Dica (impostor)"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--paper)',
      marginTop: 6,
      lineHeight: 1.1
    }
  }, result.impostorValue)))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    onClick: () => go('lobby')
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "rotate-ccw",
    size: 18,
    color: "var(--paper)"
  }), " Jogar de novo")));
}
Object.assign(window, {
  FClue,
  FDiscussion,
  FVoting,
  FGuess,
  FReveal
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "app/festa-b.jsx", error: String((e && e.message) || e) }); }

// app/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "app/ios-frame.jsx", error: String((e && e.message) || e) }); }

// components/display/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const PLAYER_COLORS = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};

/**
 * Camaleão Avatar ("Festa") — a squircle "sticker" tile: a player color
 * filled behind the nick's initial, thick ink border, optional hard shadow
 * and presence dot. Identity is the initial + chosen color (no photos).
 */
function Avatar({
  nick = '?',
  size = 44,
  color = 'tomato',
  shadow = true,
  connected = null,
  ring = false,
  tilt = 0,
  style,
  ...rest
}) {
  const init = (nick || '?').slice(0, 1).toUpperCase();
  const hex = PLAYER_COLORS[color] || color || '#E14B33';
  const dot = Math.max(11, Math.round(size * 0.3));
  const sh = Math.max(2, Math.round(size * 0.07));
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      position: 'relative',
      display: 'inline-block',
      flexShrink: 0,
      width: size,
      height: size,
      transform: tilt ? `rotate(${tilt}deg)` : 'none',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      boxSizing: 'border-box',
      background: hex,
      color: 'var(--ink)',
      border: ring ? '3px solid var(--ink)' : 'var(--border)',
      borderRadius: Math.round(size * 0.32),
      boxShadow: shadow ? `${sh}px ${sh}px 0 var(--ink)` : 'none',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: Math.round(size * 0.42),
      letterSpacing: '-0.02em'
    }
  }, init), connected !== null && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: dot,
      height: dot,
      borderRadius: 'var(--radius-full)',
      background: connected ? 'var(--teal)' : 'var(--paper-3)',
      border: '2px solid var(--ink)'
    }
  }));
}
Avatar.colors = PLAYER_COLORS;
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/display/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão Badge ("Festa") — a printed-label "tag": a bordered chip with the
 * Bricolage uppercase label. Tones map to the riso-ink palette. The recurring
 * eyebrow motif (SALA, FASE, HOST, 4 NA SALA…).
 */
function Badge({
  children,
  tone = 'gold',
  icon = null,
  style,
  ...rest
}) {
  const tones = {
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    neutral: {
      background: 'var(--paper-3)',
      color: 'var(--ink)'
    },
    impostor: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    civilian: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    success: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    danger: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    info: {
      background: 'var(--indigo)',
      color: 'var(--paper)'
    },
    paper: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    }
  };
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 'var(--radius-xs)',
      border: 'var(--border-thin)',
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...tones[tone],
      ...style
    }
  }, rest), icon, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão Card ("Festa") — a bordered paper container with a hard offset
 * shadow. variant: default (paper), sunken (paper-2, lighter shadow),
 * accent (tomato), gold (marigold). Optional playful tilt.
 */
function Card({
  children,
  variant = 'default',
  interactive = false,
  padding = 16,
  tilt = 0,
  shadow,
  style,
  onClick,
  ...rest
}) {
  const [pressed, setPressed] = React.useState(false);
  const variants = {
    default: {
      background: 'var(--paper)',
      color: 'var(--ink)',
      shadow: 'var(--shadow-hard)'
    },
    sunken: {
      background: 'var(--paper-2)',
      color: 'var(--ink)',
      shadow: 'var(--shadow-hard-sm)'
    },
    accent: {
      background: 'var(--tomato)',
      color: 'var(--paper)',
      shadow: 'var(--shadow-hard)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)',
      shadow: 'var(--shadow-hard)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)',
      shadow: 'var(--shadow-hard)'
    }
  };
  const v = variants[variant] || variants.default;
  const resolvedShadow = shadow === false ? 'none' : v.shadow;
  return /*#__PURE__*/React.createElement("div", _extends({
    onClick: onClick,
    onMouseDown: () => interactive && setPressed(true),
    onMouseUp: () => setPressed(false),
    onMouseLeave: () => setPressed(false),
    style: {
      background: v.background,
      color: v.color,
      border: 'var(--border)',
      borderRadius: 'var(--radius-card)',
      boxShadow: pressed && interactive ? 'var(--shadow-pressed)' : resolvedShadow,
      transform: `${tilt ? `rotate(${tilt}deg)` : ''} ${pressed && interactive ? 'var(--press-shift)' : ''}`.trim() || 'none',
      padding,
      boxSizing: 'border-box',
      cursor: interactive ? 'pointer' : 'default',
      transition: 'transform var(--dur-press) var(--ease), box-shadow var(--dur-press) var(--ease)',
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Card.jsx", error: String((e && e.message) || e) }); }

// components/display/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão Icon — renders a Lucide SVG from assets/icons via CSS mask so it
 * tints to `color` (defaults to currentColor / ink). Monochrome, stroke-style.
 * `name` matches a file in assets/icons (e.g. "crown", "venetian-mask").
 */
function Icon({
  name,
  size = 20,
  color = 'currentColor',
  basePath = '../../assets/icons',
  style,
  ...rest
}) {
  const url = `url(${basePath}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", _extends({
    role: "img",
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Icon.jsx", error: String((e && e.message) || e) }); }

// components/forms/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão Button ("Festa") — a chunky tactile button: thick ink border,
 * hard offset shadow, and a press that pushes it into its shadow.
 * Variants map to the riso-ink palette.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  type = 'button',
  onClick,
  style,
  ...rest
}) {
  const [pressed, setPressed] = React.useState(false);
  const sizes = {
    sm: {
      padding: '8px 16px',
      fontSize: 14,
      minHeight: 38
    },
    md: {
      padding: '13px 22px',
      fontSize: 16,
      minHeight: 46
    },
    lg: {
      padding: '16px 26px',
      fontSize: 18,
      minHeight: 54
    }
  };
  const skins = {
    primary: {
      background: 'var(--ink)',
      color: 'var(--paper)'
    },
    accent: {
      background: 'var(--tomato)',
      color: 'var(--ink)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    secondary: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--ink-soft)',
      border: '2.5px solid transparent',
      noShadow: true
    }
  };
  const skin = skins[variant] || skins.primary;
  const isDisabled = disabled || loading;
  const showShadow = !skin.noShadow;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: isDisabled,
    onClick: onClick,
    onMouseDown: () => setPressed(true),
    onMouseUp: () => setPressed(false),
    onMouseLeave: () => setPressed(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: fullWidth ? '100%' : 'auto',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      border: skin.border || 'var(--border)',
      borderRadius: 'var(--radius-btn)',
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.45 : 1,
      boxShadow: showShadow ? pressed && !isDisabled ? 'var(--shadow-pressed)' : 'var(--shadow-hard)' : 'none',
      transform: pressed && !isDisabled && showShadow ? 'var(--press-shift)' : 'none',
      transition: 'transform var(--dur-press) var(--ease), box-shadow var(--dur-press) var(--ease)',
      boxSizing: 'border-box',
      WebkitTapHighlightColor: 'transparent',
      ...sizes[size],
      ...skin,
      ...style
    }
  }, rest), loading ? 'Carregando...' : children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Button.jsx", error: String((e && e.message) || e) }); }

// components/forms/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão IconButton ("Festa") — a squircle icon action with a thick ink
 * border + hard shadow that presses inward. Pass the icon as children.
 */
function IconButton({
  children,
  variant = 'surface',
  size = 46,
  disabled = false,
  label,
  onClick,
  style,
  ...rest
}) {
  const [pressed, setPressed] = React.useState(false);
  const variants = {
    surface: {
      background: 'var(--paper)',
      border: 'var(--border)',
      shadow: true
    },
    accent: {
      background: 'var(--tomato)',
      border: 'var(--border)',
      shadow: true
    },
    ghost: {
      background: 'transparent',
      border: '2.5px solid transparent',
      shadow: false
    }
  };
  const v = variants[variant] || variants.surface;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": label,
    disabled: disabled,
    onClick: onClick,
    onMouseDown: () => setPressed(true),
    onMouseUp: () => setPressed(false),
    onMouseLeave: () => setPressed(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      flexShrink: 0,
      color: 'var(--ink)',
      background: v.background,
      border: v.border,
      borderRadius: Math.round(size * 0.3),
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      boxShadow: v.shadow ? pressed && !disabled ? 'var(--shadow-pressed)' : 'var(--shadow-hard-sm)' : 'none',
      transform: pressed && !disabled && v.shadow ? 'var(--press-shift)' : 'none',
      transition: 'transform var(--dur-press) var(--ease), box-shadow var(--dur-press) var(--ease)',
      WebkitTapHighlightColor: 'transparent',
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão Input ("Festa") — a "sunken paper" text field: thick ink border,
 * inset shadow at rest, hard offset shadow on focus.
 */
function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength,
  disabled = false,
  error = false,
  autoFocus = false,
  align = 'left',
  style,
  ...rest
}) {
  const [focused, setFocused] = React.useState(false);
  return /*#__PURE__*/React.createElement("input", _extends({
    type: type,
    value: value,
    onChange: onChange,
    placeholder: placeholder,
    maxLength: maxLength,
    disabled: disabled,
    autoFocus: autoFocus,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: {
      width: '100%',
      boxSizing: 'border-box',
      background: 'var(--paper)',
      color: 'var(--ink)',
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 16,
      textAlign: align,
      padding: '13px 16px',
      borderRadius: 'var(--radius-input)',
      border: `2.5px solid ${error ? 'var(--tomato)' : 'var(--ink)'}`,
      boxShadow: focused ? 'var(--shadow-hard)' : 'var(--shadow-inset)',
      outline: 'none',
      opacity: disabled ? 0.5 : 1,
      transition: 'box-shadow var(--dur-press) var(--ease)',
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/game/GameHeader.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão GameHeader ("Festa") — a bold colored header band with an ink
 * bottom border: an uppercase eyebrow over a chunky display value, with an
 * optional trailing action. Used atop room/game screens.
 */
function GameHeader({
  eyebrow = 'Sala',
  title,
  action = null,
  phase = null,
  color = 'var(--tomato)',
  onColor = 'var(--paper)',
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("header", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: '14px 20px',
      background: color,
      borderBottom: 'var(--border)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: onColor,
      opacity: 0.85
    }
  }, eyebrow), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 30,
      fontWeight: 800,
      letterSpacing: '-0.01em',
      color: onColor,
      lineHeight: 1
    }
  }, title)), phase && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 13,
      fontWeight: 700,
      color: onColor,
      opacity: 0.9
    }
  }, phase), action);
}
Object.assign(__ds_scope, { GameHeader });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/game/GameHeader.jsx", error: String((e && e.message) || e) }); }

// components/game/PlayerCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Camaleão PlayerCard ("Festa") — a roster row: a sticker avatar, the nick,
 * and host/turn/badge markers, on a bordered paper card with a hard shadow.
 */
function PlayerCard({
  nick,
  color = 'tomato',
  connected = true,
  isHost = false,
  isMe = false,
  isTurn = false,
  badge = null,
  tilt = 0,
  iconBasePath = '../../assets/icons',
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: isTurn ? 'var(--marigold)' : 'var(--paper)',
      border: 'var(--border)',
      borderRadius: 'var(--radius-card)',
      boxShadow: isTurn ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)',
      padding: 11,
      boxSizing: 'border-box',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Avatar, {
    nick: nick,
    color: color,
    size: 40,
    shadow: false,
    connected: connected,
    tilt: tilt
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 17,
      letterSpacing: '-0.01em',
      color: 'var(--ink)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, nick, isMe && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--ink-soft)',
      fontWeight: 600,
      fontSize: 14
    }
  }, " \xB7 voc\xEA")), isHost && /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    tone: "gold",
    icon: /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: "crown",
      size: 11,
      color: "var(--ink)",
      basePath: iconBasePath
    })
  }, "Host"), badge);
}
Object.assign(__ds_scope, { PlayerCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/game/PlayerCard.jsx", error: String((e && e.message) || e) }); }

// components/game/SecretCard.jsx
try { (() => {
/**
 * Camaleão SecretCard ("Festa") — the full-screen role card styled as a
 * printed playing card (corner indices, thick border, hard shadow). A
 * tap-to-reveal cover guards against shoulder-peeking; revealing shows the
 * word (civilian, paper) or the hint + warning (impostor, tomato).
 */
function SecretCard({
  role = 'civilian',
  word = '',
  hint = '',
  category = '',
  defaultRevealed = false,
  compact = false,
  iconBasePath = '../../assets/icons',
  style
}) {
  const [revealed, setRevealed] = React.useState(defaultRevealed);
  const isImpostor = role === 'impostor';
  const shell = {
    position: 'relative',
    width: '100%',
    boxSizing: 'border-box',
    borderRadius: 'var(--radius-lg)',
    border: 'var(--border)',
    boxShadow: 'var(--shadow-hard-lg)',
    overflow: 'hidden',
    padding: compact ? '22px 20px' : '34px 24px',
    textAlign: 'center',
    cursor: revealed ? 'default' : 'pointer',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    ...style
  };
  const cornerStyle = flip => ({
    position: 'absolute',
    [flip ? 'bottom' : 'top']: flip ? 10 : 12,
    [flip ? 'right' : 'left']: 14,
    transform: flip ? 'rotate(180deg)' : 'none',
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 18
  });
  if (!revealed) {
    return /*#__PURE__*/React.createElement("div", {
      onClick: () => setRevealed(true),
      style: {
        ...shell,
        background: 'var(--paper-2)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...cornerStyle(false),
        color: 'var(--ink)'
      }
    }, "?"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...cornerStyle(true),
        color: 'var(--ink)'
      }
    }, "?"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'center',
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 50,
        height: 50,
        borderRadius: 14,
        border: 'var(--border)',
        background: 'var(--marigold)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: 'var(--shadow-hard-sm)'
      }
    }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: "eye",
      size: 24,
      color: "var(--ink)",
      basePath: iconBasePath
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: '-0.02em',
        color: 'var(--ink)'
      }
    }, "Toque para revelar"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        fontWeight: 600,
        color: 'var(--ink-soft)',
        marginTop: 8,
        lineHeight: 1.4,
        maxWidth: 240,
        marginLeft: 'auto',
        marginRight: 'auto'
      }
    }, "S\xF3 voc\xEA pode ver. Esconda dos outros jogadores."));
  }
  const fg = isImpostor ? 'var(--paper)' : 'var(--ink)';
  const soft = isImpostor ? 'var(--paper)' : 'var(--ink-soft)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      ...shell,
      background: isImpostor ? 'var(--tomato)' : 'var(--paper)',
      color: fg
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      ...cornerStyle(false),
      color: fg
    }
  }, isImpostor ? '?' : 'A'), /*#__PURE__*/React.createElement("span", {
    style: {
      ...cornerStyle(true),
      color: fg
    }
  }, isImpostor ? '?' : 'A'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 50,
      height: 50,
      borderRadius: 14,
      border: 'var(--border)',
      background: isImpostor ? 'var(--paper)' : 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard-sm)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: isImpostor ? 'venetian-mask' : 'user',
    size: 24,
    color: "var(--ink)",
    basePath: iconBasePath
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: soft
    }
  }, isImpostor ? 'Você é o impostor' : category || 'Sua palavra'), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: compact ? 28 : 34,
      letterSpacing: '-0.03em',
      lineHeight: 1.04,
      marginTop: 8,
      color: fg
    }
  }, isImpostor ? hint : word), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 600,
      marginTop: 14,
      color: soft,
      lineHeight: 1.4
    }
  }, isImpostor ? 'Finja que sabe a palavra. Não se entregue.' : 'Dê uma dica sem entregar de graça.'));
}
Object.assign(__ds_scope, { SecretCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/game/SecretCard.jsx", error: String((e && e.message) || e) }); }

// components/game/VoteOption.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const PLAYER_COLORS = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};

/**
 * Camaleão VoteOption ("Festa") — a big selectable candidate tile for the
 * voting grid: a sticker avatar over the nick. Selected fills with the
 * player's color and presses into a deeper shadow.
 */
function VoteOption({
  nick,
  color = 'tomato',
  selected = false,
  votes = null,
  disabled = false,
  onSelect,
  tilt = 0,
  style,
  ...rest
}) {
  const hex = PLAYER_COLORS[color] || color;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    disabled: disabled,
    onClick: onSelect,
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 11,
      width: '100%',
      padding: '20px 10px',
      background: selected ? hex : 'var(--paper)',
      border: 'var(--border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: selected ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard-sm)',
      transform: selected ? 'translate(-1px, -1px)' : 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      fontFamily: 'var(--font-display)',
      transition: 'transform var(--dur-press) var(--ease), box-shadow var(--dur-press) var(--ease), background var(--dur-press) var(--ease)',
      WebkitTapHighlightColor: 'transparent',
      boxSizing: 'border-box',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Avatar, {
    nick: nick,
    color: color,
    size: 56,
    shadow: !selected,
    tilt: tilt
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.01em',
      color: 'var(--ink)'
    }
  }, nick), votes !== null && votes > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      color: 'var(--ink)'
    }
  }, votes, " voto", votes !== 1 ? 's' : ''));
}
Object.assign(__ds_scope, { VoteOption });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/game/VoteOption.jsx", error: String((e && e.message) || e) }); }

// design_handoff_festa/ui_kits/camaleao_festa/festa-a.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Festa — Landing, Join, Lobby  (consumes the design-system bundle)
const DS = window.CamaleODesignSystem_e6cc17;
const {
  Button,
  Input,
  Avatar,
  Badge,
  Card,
  Icon,
  GameHeader,
  PlayerCard
} = DS;
const IC = '../../assets/icons';
const Ico = p => /*#__PURE__*/React.createElement(Icon, _extends({
  basePath: IC
}, p));
const FCOLORS = ['tomato', 'marigold', 'teal', 'indigo', 'magenta', 'sky', 'plum', 'olive'];
const FCOLOR_HEX = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};

// ── Landing ──────────────────────────────────────────────────
function FLanding({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 40,
      left: 26
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "A",
    color: "marigold",
    size: 50,
    tilt: -12
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 96,
      right: 28
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "Z",
    color: "teal",
    size: 44,
    tilt: 10
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 70,
      right: 34
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "?",
    color: "indigo",
    size: 40,
    tilt: -8
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "impostor"
  }, "Jogo de impostor"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '14px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 66,
      lineHeight: 0.92,
      letterSpacing: '-0.04em',
      color: 'var(--ink)'
    }
  }, "Camale", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--tomato)'
    }
  }, "\xE3"), "o"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '16px 0 0',
      fontSize: 17,
      lineHeight: 1.4,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      maxWidth: 300
    }
  }, "Junta a galera, distribui os segredos e descobre quem est\xE1 mentindo.")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 32,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Input, {
    defaultValue: "Bia",
    placeholder: "Seu nome"
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('lobby')
  }, "Criar sala ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 20
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 22,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      justifyContent: 'center',
      color: 'var(--ink-soft)',
      fontSize: 13,
      fontWeight: 500
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "link",
    size: 15,
    color: "var(--ink-soft)"
  }), "Tem um convite? Toque no link do host"));
}

// ── Join ─────────────────────────────────────────────────────
function FJoin({
  go
}) {
  const [nick, setNick] = React.useState('');
  const [color, setColor] = React.useState('teal');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, "Sala XK4P"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem \xE9 voc\xEA?")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: nick || '?',
    color: color,
    size: 100,
    tilt: -4
  })), /*#__PURE__*/React.createElement(Input, {
    value: nick,
    onChange: e => setNick(e.target.value),
    placeholder: "Seu nome",
    align: "center",
    autoFocus: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Escolha sua cor")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      justifyItems: 'center'
    }
  }, FCOLORS.map(c => {
    const on = color === c;
    return /*#__PURE__*/React.createElement("button", {
      key: c,
      type: "button",
      onClick: () => setColor(c),
      "aria-label": c,
      style: {
        width: 46,
        height: 46,
        borderRadius: 14,
        cursor: 'pointer',
        background: FCOLOR_HEX[c],
        border: '2.5px solid var(--ink)',
        boxShadow: on ? '0 0 0 3px var(--paper), 0 0 0 5.5px var(--ink)' : '3px 3px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'none',
        transition: 'transform .12s, box-shadow .12s'
      }
    });
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 28
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    disabled: !nick.trim(),
    onClick: () => go('lobby')
  }, "Entrar na sala")));
}

// ── Lobby ────────────────────────────────────────────────────
function FModeCard({
  tag,
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement(Card, {
    variant: on ? 'gold' : 'default',
    interactive: true,
    padding: 14,
    onClick: onClick,
    shadow: true,
    style: {
      boxShadow: on ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)',
      transform: on ? 'none' : 'translate(2px,2px)',
      textAlign: 'left',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: on ? 'paper' : 'neutral'
  }, tag), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      letterSpacing: '-0.02em',
      marginTop: 8
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13.5,
      color: 'var(--ink-soft)',
      marginTop: 3,
      lineHeight: 1.35,
      fontWeight: 500
    }
  }, desc));
}
function FChip({
  children,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13.5,
      cursor: 'pointer',
      padding: '8px 14px',
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      color: on ? 'var(--paper)' : 'var(--ink)',
      boxShadow: on ? 'none' : '2px 2px 0 var(--ink)',
      transform: on ? 'translate(2px,2px)' : 'none',
      transition: 'all .12s'
    }
  }, children);
}
function FLobby({
  go,
  players
}) {
  const [mode, setMode] = React.useState('word-hint');
  const [rule, setRule] = React.useState('A');
  const [source, setSource] = React.useState('lib');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement(GameHeader, {
    eyebrow: "Sala",
    title: "XK4P",
    action: /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm"
    }, /*#__PURE__*/React.createElement(Ico, {
      name: "copy",
      size: 16
    }), " Copiar")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, players.length, " na sala"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 12.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: 99,
      background: 'var(--teal)',
      border: '1.5px solid var(--ink)'
    }
  }), " ao vivo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement(PlayerCard, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    connected: p.connected,
    isHost: p.isHost,
    isMe: p.isMe,
    tilt: i % 2 ? 4 : -4,
    iconBasePath: IC
  })))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Config do host")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 1",
    name: "Palavra & Dica",
    desc: "Civis recebem a palavra. O impostor, s\xF3 uma dica.",
    on: mode === 'word-hint',
    onClick: () => setMode('word-hint')
  }), /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 2",
    name: "Impostor Disfar\xE7ado",
    desc: "Todos recebem um nome. Um destoa \u2014 e nem sabe.",
    on: mode === 'hidden-name',
    onClick: () => setMode('hidden-name')
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Conte\xFAdo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: source === 'lib',
    onClick: () => setSource('lib')
  }, "Biblioteca"), /*#__PURE__*/React.createElement(FChip, {
    on: source === 'host',
    onClick: () => setSource('host')
  }, "Host digita"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Regra de vit\xF3ria")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'A',
    onClick: () => setRule('A')
  }, "Pegou, perdeu"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'B',
    onClick: () => setRule('B')
  }, "\xDAltima chance"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'C',
    onClick: () => setRule('C')
  }, "Passou batido"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'D',
    onClick: () => setRule('D')
  }, "Empate")))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 20px 26px'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('clue')
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 19
  }))));
}
Object.assign(window, {
  FLanding,
  FJoin,
  FLobby
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "design_handoff_festa/ui_kits/camaleao_festa/festa-a.jsx", error: String((e && e.message) || e) }); }

// design_handoff_festa/ui_kits/camaleao_festa/festa-b.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Festa — Clue, Discussion, Voting, Guess, Reveal  (consumes the bundle)
const DSB = window.CamaleODesignSystem_e6cc17;
const {
  Button: BtnB,
  Input: InputB,
  Badge: BadgeB,
  Card: CardB,
  Icon: IconB,
  GameHeader: HeaderB,
  SecretCard: SecretB,
  VoteOption: VoteB
} = DSB;
const ICB = '../../assets/icons';
const IcoB = p => /*#__PURE__*/React.createElement(IconB, _extends({
  basePath: ICB
}, p));
function FClueRow({
  nick,
  color,
  clue,
  skipped
}) {
  const {
    Avatar
  } = DSB;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      padding: '9px 0',
      borderBottom: '2px dashed var(--paper-3)'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: nick,
    color: color,
    size: 30,
    shadow: false
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 14,
      color: 'var(--ink-soft)',
      width: 56
    }
  }, nick), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 600,
      color: skipped ? 'var(--ink-faint)' : 'var(--ink)',
      fontStyle: skipped ? 'italic' : 'normal'
    }
  }, skipped ? 'pulou' : clue));
}

// ── Clue ─────────────────────────────────────────────────────
function FClue({
  go,
  me,
  clues,
  turnNick
}) {
  const [draft, setDraft] = React.useState('');
  const myTurn = turnNick === me.nick;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 0 16px'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "Fase \xB7 Dicas"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      color: 'var(--ink-soft)'
    }
  }, "Vez de ", turnNick)), /*#__PURE__*/React.createElement(SecretB, {
    role: me.role,
    word: me.word,
    hint: me.hint,
    category: me.category,
    compact: true,
    defaultRevealed: true,
    iconBasePath: ICB
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, myTurn ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "success"
  }, "Sua vez!")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(InputB, {
    value: draft,
    onChange: e => setDraft(e.target.value),
    placeholder: "Sua dica...",
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    onClick: () => go('discussion')
  }, "Enviar"))) : /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 13,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: 'var(--ink-soft)',
      fontSize: 14.5
    }
  }, "Esperando ", turnNick, " dar a dica"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "neutral"
  }, "Dicas at\xE9 agora")), clues.map((c, i) => /*#__PURE__*/React.createElement(FClueRow, _extends({
    key: i
  }, c)))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "ghost",
    fullWidth: true,
    size: "sm",
    onClick: () => go('discussion')
  }, "Pular quem est\xE1 AFK (host)")));
}

// ── Discussion ───────────────────────────────────────────────
function FDiscussion({
  go,
  clues
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 0 4px'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "Fase \xB7 Discuss\xE3o")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      padding: '18px 0 6px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 64,
      height: 64,
      borderRadius: 18,
      border: 'var(--border)',
      background: 'var(--indigo)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard)',
      transform: 'rotate(-5deg)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "message-circle",
    size: 30,
    color: "var(--paper)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '18px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, "Falem alto!"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '12px auto 0',
      maxWidth: 290,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Debatam as dicas em voz alta e tentem farejar o impostor. Quando der, o host abre a vota\xE7\xE3o.")), /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 16,
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "gold"
  }, "As dicas")), clues.map((c, i) => /*#__PURE__*/React.createElement(FClueRow, _extends({
    key: i
  }, c)))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('voting')
  }, "Abrir vota\xE7\xE3o ", /*#__PURE__*/React.createElement(IcoB, {
    name: "vote",
    size: 19
  }))));
}

// ── Voting ───────────────────────────────────────────────────
function FVoting({
  go,
  others
}) {
  const [pick, setPick] = React.useState(null);
  const [voted, setVoted] = React.useState(false);
  const {
    Avatar
  } = DSB;
  const total = others.length + 1;
  const count = voted ? 4 : 3;
  const picked = others.find(p => p.id === pick);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 0 14px',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "Vota\xE7\xE3o"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem \xE9 o impostor?"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      display: 'flex',
      gap: 5,
      justifyContent: 'center'
    }
  }, Array.from({
    length: total
  }).map((_, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 26,
      height: 12,
      borderRadius: 4,
      border: '2px solid var(--ink)',
      background: i < count ? 'var(--teal)' : 'var(--paper)'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 13,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, count, " de ", total, " j\xE1 votaram")), voted ? /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: picked.nick,
    color: picked.color,
    size: 92,
    tilt: -4
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, "Voc\xEA votou em"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, picked.nick)), /*#__PURE__*/React.createElement(CardB, {
    variant: "sunken",
    padding: 11,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 15,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: 'var(--ink-soft)',
      fontSize: 14
    }
  }, "Esperando os outros..."))) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 12
    }
  }, others.map((p, i) => /*#__PURE__*/React.createElement(VoteB, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    selected: pick === p.id,
    onSelect: () => setPick(p.id),
    tilt: i % 2 ? 5 : -5
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: voted ? 0 : 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 0 24px'
    }
  }, !voted ? /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    disabled: !pick,
    onClick: () => setVoted(true)
  }, "Confirmar voto") : /*#__PURE__*/React.createElement(BtnB, {
    variant: "ghost",
    fullWidth: true,
    size: "sm",
    onClick: () => go('reveal')
  }, "For\xE7ar resultado (host)")));
}

// ── Impostor guess ───────────────────────────────────────────
function FGuess({
  go,
  isImpostor
}) {
  const [guess, setGuess] = React.useState('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 68,
      height: 68,
      borderRadius: 20,
      border: 'var(--border)',
      background: 'var(--tomato)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard)',
      transform: 'rotate(-6deg)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "venetian-mask",
    size: 32,
    color: "var(--paper)"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "\xDAltima chance")), isImpostor ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Voc\xEA foi pego."), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 22px',
      maxWidth: 280,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Mas d\xE1 pra virar: adivinhe a palavra secreta e voc\xEA ganha."), /*#__PURE__*/React.createElement(InputB, {
    value: guess,
    onChange: e => setGuess(e.target.value),
    placeholder: "Qual era a palavra?",
    align: "center"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    disabled: !guess.trim(),
    onClick: () => go('reveal')
  }, "Palpitar"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "O impostor foi pego"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 0',
      maxWidth: 280,
      fontSize: 15.5,
      fontWeight: 500,
      lineHeight: 1.42,
      color: 'var(--ink-soft)'
    }
  }, "Ele est\xE1 tentando adivinhar a palavra. Se acertar, vira o jogo..."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      fontSize: 14
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "clock",
    size: 15,
    color: "var(--ink-soft)"
  }), " Aguardando o palpite"))));
}

// ── Reveal ───────────────────────────────────────────────────
function FReveal({
  go,
  result
}) {
  const {
    Avatar
  } = DSB;
  const civ = result.winner === 'civilians';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 20px 0'
    }
  }, /*#__PURE__*/React.createElement(CardB, {
    variant: civ ? 'teal' : 'accent',
    padding: 24,
    style: {
      marginTop: 8,
      textAlign: 'center',
      boxShadow: 'var(--shadow-hard-lg)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 54,
      height: 54,
      borderRadius: 16,
      border: 'var(--border)',
      background: 'var(--paper)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-hard-sm)'
    }
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: civ ? 'circle-check-big' : 'venetian-mask',
    size: 26,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '14px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: '-0.035em',
      lineHeight: 0.98,
      color: 'var(--paper)'
    }
  }, civ ? 'Civis venceram!' : 'Impostor venceu!'), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px auto 0',
      maxWidth: 280,
      fontSize: 14.5,
      fontWeight: 600,
      lineHeight: 1.4,
      color: 'var(--paper)',
      opacity: 0.95
    }
  }, result.reason)), /*#__PURE__*/React.createElement(CardB, {
    padding: 14,
    style: {
      marginTop: 18,
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: result.impostor.nick,
    color: result.impostor.color,
    size: 52,
    tilt: -5
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "impostor"
  }, "O impostor era"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 24,
      letterSpacing: '-0.02em',
      color: 'var(--ink)',
      marginTop: 4
    }
  }, result.impostor.nick))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(BadgeB, {
    tone: "neutral"
  }, "Os segredos")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(CardB, {
    variant: "gold",
    padding: 14,
    style: {
      flex: 1,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--ink)',
      opacity: 0.7
    }
  }, "Palavra (civis)"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--ink)',
      marginTop: 6,
      lineHeight: 1.1
    }
  }, result.civilValue)), /*#__PURE__*/React.createElement(CardB, {
    variant: "accent",
    padding: 14,
    style: {
      flex: 1,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Dica (impostor)"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--paper)',
      marginTop: 6,
      lineHeight: 1.1
    }
  }, result.impostorValue)))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px 0 24px'
    }
  }, /*#__PURE__*/React.createElement(BtnB, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    onClick: () => go('lobby')
  }, /*#__PURE__*/React.createElement(IcoB, {
    name: "rotate-ccw",
    size: 18,
    color: "var(--paper)"
  }), " Jogar de novo")));
}
Object.assign(window, {
  FClue,
  FDiscussion,
  FVoting,
  FGuess,
  FReveal
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "design_handoff_festa/ui_kits/camaleao_festa/festa-b.jsx", error: String((e && e.message) || e) }); }

// design_handoff_festa/ui_kits/camaleao_festa/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "design_handoff_festa/ui_kits/camaleao_festa/ios-frame.jsx", error: String((e && e.message) || e) }); }

// image-slot.js
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)
/* BEGIN USAGE */
/**
 * <image-slot> — user-fillable image placeholder.
 *
 * Drop this into a deck, mockup, or page wherever a design needs an image.
 * You control the slot's shape; it sizes to its container by default. When the search_stock_photos tool
 * is available, prefill the slot by default — write the photo's URL into
 * src (with credit/credit-href); the user can still fill or replace it
 * by dragging an image file onto it (or clicking to browse). The dropped
 * image persists across reloads via a .image-slots.state.json sidecar —
 * same read-via-fetch / write-via-window.omelette pattern as
 * design_canvas.jsx, so the filled slot shows on share links, downloaded
 * zips, and PPTX export. Outside the omelette runtime the slot is read-only.
 *
 * The sidecar is a SIBLING of the HTML file that uses this component: the
 * read is a document-relative fetch, and the host resolves the bridge's
 * sidecar writes into the previewed file's directory to match (same
 * contract as design_canvas.jsx). Pages in the same directory share one
 * sidecar; keep slot ids distinct across them.
 *
 * Attributes:
 *   id           Persistence key. REQUIRED for the drop to survive reload —
 *                every slot on the page needs a distinct id.
 *   shape        'rect' | 'rounded' | 'circle' | 'pill'   (default 'rounded')
 *                'circle' applies 50% border-radius; on a non-square slot
 *                that's an ellipse — set equal width and height for a true
 *                circle.
 *   radius       Corner radius in px for 'rounded'.       (default 12)
 *   mask         Any CSS clip-path value. Overrides `shape` — use this for
 *                hexagons, blobs, arbitrary polygons.
 *   fit          Initial framing baseline: cover | contain.   (default 'cover')
 *                cover starts the image filling the frame (overflow cropped);
 *                contain starts it fully visible (letterboxed). Either way the
 *                user can always pan/scale from there — double-click, or the
 *                Edit control, enters reframe mode (drag to move, scroll or
 *                corner-handles to scale; Escape / click-out commits). The
 *                crop persists alongside the image in the sidecar.
 *   placeholder  Empty-state caption.                      (default 'Drop an image')
 *   src          Optional initial/fallback image URL. Prefill it with a real
 *                photo via search_stock_photos when that tool is available
 *                (set credit/credit-href from the result). A user drop
 *                overrides it; clearing the drop reveals src again.
 *   credit       Attribution text shown as a small overlay at the
 *                bottom-left of the filled slot. REQUIRED whenever src
 *                points at any Unsplash host (images.unsplash.com,
 *                plus.unsplash.com, …): an Unsplash src with no credit
 *                renders an error tile INSTEAD of the photo (Unsplash
 *                terms forbid showing their photos unattributed). Use the
 *                exact form 'Photo by {photographer name} on Unsplash' —
 *                the overlay then links the name to credit-href and
 *                'Unsplash' to the Unsplash homepage, and links back to
 *                unsplash.com automatically get the required utm referral
 *                params appended at render time. The credit belongs to
 *                the src image, so it only shows while src is what's
 *                displayed — a user-dropped image hides it.
 *   credit-href  Link for the photographer's name in the credit overlay
 *                (their Unsplash profile URL from the stock-photo search
 *                results). http(s) URLs only — anything else renders the
 *                name as plain text.
 *
 * Sizing: the slot fills its container by default (width/height 100%).
 * Put it in a sized wrapper — absolutely positioned, a grid cell, a fixed
 * frame — and it takes exactly that box. When the parent's height is
 * indefinite (ordinary flow), it falls back to full width at a 3:2 aspect
 * ratio instead of collapsing. In a shrink-to-fit parent (a float,
 * width:max-content, an unsized absolute wrapper), percentages have
 * nothing to resolve against — size the slot or its wrapper explicitly
 * there. For a fixed-size slot, set
 * width/height on the element itself (inline style), which overrides the
 * default. When
 * layering content above a slot (full-bleed layouts), make the overlay
 * click-through — pointer-events: none on scrims/text plates, re-enabled
 * on interactive children — so the slot's hover controls stay reachable.
 * Keep the slot's bottom-left corner visually clear as well: the credit
 * overlay renders there, and a dark fade or text plate covering it hides
 * the attribution Unsplash's terms require — end the fade above that
 * corner, or keep it nearly transparent where the credit sits.
 *
 * Usage:
 *   <div style="position:relative;width:100%;height:100%">      <!-- full-bleed: -->
 *     <image-slot id="bg" shape="rect"></image-slot>            <!-- fills the wrapper -->
 *   </div>
 *   <image-slot id="hero"   style="width:800px;height:450px" shape="rounded" radius="20"
 *               placeholder="Drop a hero image"></image-slot>
 *   <image-slot id="avatar" style="width:120px;height:120px" shape="circle"></image-slot>
 *   <image-slot id="kite"   style="width:300px;height:300px"
 *               mask="polygon(50% 0, 100% 50%, 50% 100%, 0 50%)"></image-slot>
 */
/* END USAGE */

(() => {
  const STATE_FILE = '.image-slots.state.json';

  // Unsplash terms require visible attribution wherever their photos
  // display, and every link back to unsplash.com must carry utm referral
  // params. Two render-time rules enforce that here:
  //  - an Unsplash-src slot with NO credit attribute renders an error
  //    tile INSTEAD of the photo (an uncredited Unsplash photo on screen
  //    is itself the terms violation, so it never renders bare);
  //  - rendered credit links pointing at unsplash.com get the referral
  //    params appended when absent (credit-href values live in page
  //    content that can't be edited after the fact).
  // Keep the utm_source value in sync with UTM_SOURCE in
  // platform/web-agent/unsplash.ts — this file is a project-local
  // artifact and cannot import it (equality is pinned by tests).
  const UNSPLASH_HOMEPAGE_HREF = 'https://unsplash.com/?utm_source=claude_design&utm_medium=referral';
  // Host rule mirrors the hotlink validator that admits Unsplash srcs into
  // pages in the first place (cdn$ in unsplash.ts: apex or any subdomain)
  // — Unsplash+ results serve from plus.unsplash.com, not just images.*,
  // and an admitted-but-uncredited photo must error whatever unsplash
  // host it rides on.
  // Trailing-dot FQDNs (images.unsplash.com.) are the same host to the
  // browser but would miss the regex — strip one dot so the check fails
  // CLOSED (unrecognized-but-real Unsplash srcs must error, not render).
  const isUnsplashHost = u => {
    try {
      return /(^|\.)unsplash\.com$/.test(new URL(u, document.baseURI).hostname.replace(/\.$/, ''));
    } catch {
      return false;
    }
  };
  // Render-time referral normalization for links back to Unsplash:
  // appends utm_source/utm_medium when absent, preserves every existing
  // query param, never overwrites an existing utm_source, and passes
  // non-Unsplash URLs through untouched. Input is an ABSOLUTE validated
  // http(s) URL (the credit render funnel resolves + validates first).
  const withReferral = href => {
    try {
      const u = new URL(href);
      if (!/(^|\.)unsplash\.com$/.test(u.hostname.replace(/\.$/, ''))) {
        return href;
      }
      if (!u.searchParams.has('utm_source')) {
        u.searchParams.set('utm_source', 'claude_design');
      }
      if (!u.searchParams.has('utm_medium')) {
        u.searchParams.set('utm_medium', 'referral');
      }
      return u.toString();
    } catch (e) {
      return href;
    }
  };
  // 2× a ~600px slot in a 1920-wide deck — retina-sharp without making the
  // sidecar enormous. A 1200px WebP at q=0.85 is ~150-300KB.
  const MAX_DIM = 1200;
  // Raster formats only. SVG is excluded (can carry script; createImageBitmap
  // on SVG blobs is inconsistent). GIF is excluded because the canvas
  // re-encode keeps only the first frame, so an animated GIF would silently
  // go still — better to reject than surprise.
  const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];

  // ── Shared sidecar store ────────────────────────────────────────────────
  // One fetch + immediate write-on-change for every <image-slot> on the
  // page. Reads via fetch() so viewing works anywhere the HTML and sidecar
  // are served together; writes go through window.omelette.writeFile, which
  // the host allowlists to *.state.json basenames only.
  const subs = new Set();
  let slots = {};
  // ids explicitly cleared before the sidecar fetch resolved — otherwise
  // the merge below can't tell "never set" from "just deleted" and would
  // resurrect the sidecar's stale value.
  const tombstones = new Set();
  let loaded = false;
  let loadP = null;
  function load() {
    if (loadP) return loadP;
    loadP = fetch(STATE_FILE).then(r => r.ok ? r.json() : null).then(j => {
      // Merge: sidecar loses to any in-memory change that raced ahead of
      // the fetch (drop or clear) so neither is clobbered by hydration.
      if (j && typeof j === 'object') {
        const merged = Object.assign({}, j, slots);
        // A framing-only write that raced ahead of hydration must not
        // drop a user image that's only on disk — inherit u from the
        // sidecar for any in-memory entry that lacks one.
        for (const k in slots) {
          if (merged[k] && !merged[k].u && j[k]) {
            merged[k].u = typeof j[k] === 'string' ? j[k] : j[k].u;
          }
        }
        for (const id of tombstones) delete merged[id];
        slots = merged;
      }
      tombstones.clear();
    }).catch(() => {}).then(() => {
      loaded = true;
      subs.forEach(fn => fn());
    });
    return loadP;
  }

  // Serialize writes so two near-simultaneous drops on different slots
  // can't reorder at the backend and leave the sidecar with only the
  // first. A save requested mid-flight just marks dirty and re-fires on
  // completion with the then-current slots.
  let saving = false;
  let saveDirty = false;
  // Unload-time flush: save()'s serialization defers a mid-RTT re-fire to a
  // .then that never runs in an unloading document, silently dropping a
  // pagehide commit. Post the current slots immediately instead — content
  // is a superset snapshot of any in-flight save's, the write is a
  // whole-file last-writer-wins replace, and postMessage FIFO delivers it
  // to the host after the in-flight one, so a backend-side reorder at
  // worst reproduces the dropped-commit outcome this flush improves on.
  // Guarded on the initial sidecar read: pre-hydration slots can miss
  // other slots' persisted entries, and flushing it would clobber them —
  // that narrow case stays best-effort (the in-memory merge in load()
  // cannot happen in an unloading document anyway).
  function flushNow() {
    if (!loaded) return;
    const w = window.omelette && window.omelette.writeFile;
    if (!w) return;
    try {
      Promise.resolve(w(STATE_FILE, JSON.stringify(slots))).catch(() => {});
    } catch (e) {}
  }
  function save() {
    if (saving) {
      saveDirty = true;
      return;
    }
    const w = window.omelette && window.omelette.writeFile;
    if (!w) return;
    saving = true;
    Promise.resolve(w(STATE_FILE, JSON.stringify(slots))).catch(() => {}).then(() => {
      saving = false;
      if (saveDirty) {
        saveDirty = false;
        save();
      }
    });
  }
  const S_MAX = 5;
  const clampS = s => Math.max(1, Math.min(S_MAX, s));

  // Normalize a stored slot value. Pre-reframe sidecars stored a bare
  // data-URL string; newer ones store {u, s, x, y}. Either shape is valid.
  function getSlot(id) {
    const v = slots[id];
    if (!v) return null;
    return typeof v === 'string' ? {
      u: v,
      s: 1,
      x: 0,
      y: 0
    } : v;
  }
  function setSlot(id, val) {
    if (!id) return;
    if (val) {
      slots[id] = val;
      tombstones.delete(id);
    } else {
      delete slots[id];
      if (!loaded) tombstones.add(id);
    }
    subs.forEach(fn => fn());
    // A drop is rare + high-value — write immediately so nav-away can't lose
    // it. Gate on the initial read so we don't overwrite a sidecar we haven't
    // merged yet; the merge in load() keeps this change once the read lands.
    if (loaded) save();else load().then(save);
  }

  // ── Image downscale ─────────────────────────────────────────────────────
  // Encode through a canvas so the sidecar carries resized bytes, not the
  // raw upload. Longest side is capped at 2× the slot's rendered width
  // (retina) and at MAX_DIM. WebP keeps alpha and is ~10× smaller than PNG
  // for photos, so there's no need for per-image format picking.
  async function toDataUrl(file, targetW) {
    const bitmap = await createImageBitmap(file);
    try {
      const cap = Math.min(MAX_DIM, Math.max(1, Math.round(targetW * 2)) || MAX_DIM);
      const scale = Math.min(1, cap / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
      return canvas.toDataURL('image/webp', 0.85);
    } finally {
      bitmap.close && bitmap.close();
    }
  }

  // ── Custom element ──────────────────────────────────────────────────────
  const stylesheet =
  // Fill the container by default: slots are usually placed inside a
  // sized wrapper (a hero frame, a grid cell, an inset:0 layer) and are
  // expected to take that box — a fixed intrinsic size would render as
  // a small tile in the corner of a full-bleed wrapper instead.
  // aspect-ratio is the companion fallback that keeps a bare slot
  // visible when the parent's height is indefinite: height:100%
  // resolves to auto there, and the ratio then derives height from
  // width instead of letting the slot collapse to zero height.
  // Explicit width/height on the element override all of this.
  ':host{display:block;position:relative;' + '  font:13px/1.3 system-ui,-apple-system,sans-serif;color:rgba(0,0,0,.55);' + '  width:100%;height:100%;aspect-ratio:3/2}' + '.frame{position:absolute;inset:0;overflow:hidden;background:rgba(0,0,0,.04)}' +
  // .frame img (clipped) and .spill (unclipped ghost + handles) share the
  // same left/top/width/height in frame-%, computed by _applyView(), so the
  // inside-mask crop and the outside-mask spill stay pixel-aligned.
  '.frame img{position:absolute;max-width:none;transform:translate(-50%,-50%);' + '  -webkit-user-drag:none;user-select:none;touch-action:none}' +
  // Reframe mode (double-click): the full image spills past the mask. The
  // spill layer is sized to the IMAGE bounds so its corners are where the
  // resize handles belong. The ghost <img> inside is translucent; the real
  // clipped <img> underneath shows the opaque in-mask crop.
  // popover=manual promotes the spill to the top layer on reframe, so it is
  // not clipped by any overflow:hidden / clip-path / scroll-container
  // ancestor (a plain z-index can't escape overflow clipping). UA popover
  // defaults (inset:0;margin:auto) are reset; _applyView sets viewport px.
  '.spill{position:fixed;margin:0;inset:auto;border:0;padding:0;background:transparent;' + '  overflow:visible;transform:translate(-50%,-50%);z-index:1;cursor:grab;touch-action:none}' + ':host([data-panning]) .spill{cursor:grabbing}' + '.spill .ghost{position:absolute;inset:0;width:100%;height:100%;opacity:.35;' + '  pointer-events:none;-webkit-user-drag:none;user-select:none;' + '  box-shadow:0 0 0 1px rgba(0,0,0,.2),0 12px 32px rgba(0,0,0,.2)}' + '.spill .handle{position:absolute;width:12px;height:12px;border-radius:50%;' + '  background:#fff;box-shadow:0 0 0 1.5px #c96442,0 1px 3px rgba(0,0,0,.3);' + '  transform:translate(-50%,-50%)}' + '.spill .handle[data-c=nw]{left:0;top:0;cursor:nwse-resize}' + '.spill .handle[data-c=ne]{left:100%;top:0;cursor:nesw-resize}' + '.spill .handle[data-c=sw]{left:0;top:100%;cursor:nesw-resize}' + '.spill .handle[data-c=se]{left:100%;top:100%;cursor:nwse-resize}' + ':host([data-reframe]){z-index:10}' + ':host([data-reframe]) .frame{box-shadow:0 0 0 2px #c96442}' + '.empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;' + '  justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box;' + '  cursor:pointer;user-select:none}' + '.empty svg{opacity:.45}' + '.empty .cap{max-width:90%;font-weight:500;letter-spacing:.01em}' + '.empty .sub{font-size:11px}' + '.empty .sub u{text-underline-offset:2px;text-decoration-color:rgba(0,0,0,.25)}' + '.empty:hover .sub u{color:rgba(0,0,0,.75);text-decoration-color:currentColor}' + ':host([data-over]) .frame{outline:2px solid #c96442;outline-offset:-2px;' + '  background:rgba(201,100,66,.10)}' + '.ring{position:absolute;inset:0;pointer-events:none;border:1.5px dashed rgba(0,0,0,.25);' + '  transition:border-color .12s}' + ':host([data-over]) .ring{border-color:#c96442}' + ':host([data-filled]) .ring{display:none}' +
  // Controls overlay INSIDE the frame, pinned to the top-right corner, so
  // a full-bleed slot in an overflow:hidden container still shows them
  // (the old below-mask placement got clipped). Credit sits bottom-left,
  // so top-right avoids collision. The blurred pill background keeps them
  // legible over the image.
  // The UA [popover] base rule styles the element in EVERY state (only
  // display:none is gated on :not(:popover-open), and the display:flex
  // below overrides that) — so the UA resets live HERE, like .spill's,
  // or the ordinary hover-state strip renders as a bordered Canvas box
  // centered by margin:auto. inset:auto precedes top/right (shorthand).
  '.ctl{position:absolute;inset:auto;top:8px;right:8px;margin:0;border:0;padding:0;' + '  background:transparent;overflow:visible;' + '  display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .12s;z-index:2;' + '  white-space:nowrap}' +
  // While reframing, the spill owns the top layer and would swallow every
  // click on the in-frame controls. Promoting .ctl into the top layer
  // ABOVE the spill (shown after it — later popovers stack higher) keeps
  // Edit-as-toggle and Replace clickable mid-reframe. _applyView pins it
  // to the frame's top-right in viewport px (translateX(-100%)
  // right-aligns against the computed left edge); inset:auto clears the
  // base rule's top/right so the inline left/top position it alone.
  '.ctl:popover-open{position:fixed;inset:auto;transform:translateX(-100%)}' + ':host([data-filled][data-editable]:hover) .ctl,:host([data-reframe]) .ctl' + '  {opacity:1;pointer-events:auto}' + '.ctl button{appearance:none;border:0;border-radius:6px;padding:5px 10px;cursor:pointer;' + '  background:rgba(0,0,0,.65);color:#fff;font:11px/1 system-ui,-apple-system,sans-serif;' + '  backdrop-filter:blur(6px)}' + '.ctl button:hover{background:rgba(0,0,0,.8)}' + '.err{position:absolute;left:8px;bottom:8px;right:8px;color:#b3261e;font-size:11px;' + '  background:rgba(255,255,255,.85);padding:4px 6px;border-radius:5px;pointer-events:none}' + '.credit{position:absolute;left:6px;bottom:6px;max-width:calc(100% - 12px);display:none;' + '  padding:3px 7px;border-radius:5px;background:rgba(0,0,0,.55);color:#fff;' + '  font:10px/1.2 system-ui,-apple-system,sans-serif;text-decoration:none;' + '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;backdrop-filter:blur(6px)}' +
  // The credit is a SPAN holding one or two <a>s (Unsplash's prescribed
  // form links the photographer AND Unsplash) — anchors style inline so
  // the overlay reads as one line of text.
  '.credit a{color:inherit;text-decoration:none}' + '.credit a:hover,.credit a:focus-visible{text-decoration:underline}' + ':host([data-filled][data-credit]) .credit{display:block}' +
  // Exports must ship JUST the image — no hover controls, no credit chip
  // (the host marks <html data-om-exporting> for the capture window; the
  // page-level hide script can't reach shadow DOM, this rule can).
  ':host-context([data-om-exporting]) .ctl,' + ':host-context([data-om-exporting]) .credit{display:none !important}' +
  // Attribution error tile: REPLACES the photo when an Unsplash src has
  // no credit attribute — rendering the photo uncredited is the terms
  // violation, so the photo must not appear at all.
  // Calm and neutral on purpose (review feedback): the tile informs the
  // user; the fix instructions are machine-facing (usage docblock, tool
  // description, and the turn-end scan's bounce copy name the attributes
  // for the agent).
  '.attr-error{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' + '  justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box;' + '  background:#f2f1ef;color:#6e6c66;user-select:none;' + '  font:13px/1.45 system-ui,-apple-system,sans-serif}' + '.attr-error svg{opacity:.55}' + '.attr-error .cap{max-width:92%;font-weight:500;letter-spacing:.01em}' + ':host([data-attribution-error]) .attr-error{display:flex}' + ':host([data-attribution-error]) .ring{display:none}';
  const icon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>' + '<path d="m21 15-5-5L5 21"/></svg>';
  const warnIcon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>' + '<path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
  class ImageSlot extends HTMLElement {
    static get observedAttributes() {
      return ['shape', 'radius', 'mask', 'fit', 'placeholder', 'src', 'id', 'credit', 'credit-href'];
    }

    /** Duplicate-slide hook (called by deck-stage, see its
     *  _remintDuplicateIds): copy this id's stored image, if any, under a
     *  freshly minted key and return that key — so a duplicated slide's
     *  slot keeps its dropped photo instead of reverting to the
     *  placeholder. 'isFree' is the caller's uniqueness check (document
     *  ids); candidates must ALSO be unused in the sidecar, which can
     *  hold keys from other pages sharing the project root. (An EMPTY
     *  slot on another page leaves no sidecar entry, so its id is not
     *  detectable here — a minted key can collide with it and that slot
     *  would show this photo. Same blast radius as two pages reusing an
     *  id by hand, which the shared sidecar already permits.) Returns null
     *  when no id could be minted (caller strips the id, today's
     *  behavior). */
    static cloneSlot(fromId, isFree) {
      if (typeof fromId !== 'string' || !fromId) return null;
      // Pre-hydration the store can't veto candidates or source the copy
      // — degrade to the strip (today's behavior) rather than mint
      // against keys we can't see yet. Any rendered (= droppable) slot
      // means load() has already settled.
      if (!loaded) return null;
      const stem = fromId.replace(/-\d+$/, '') || fromId;
      for (let n = 2; n < 100; n++) {
        const toId = stem + '-' + n;
        if (toId === fromId) continue;
        if (slots[toId] !== undefined) {
          // Reuse a key holding this exact value (bytes AND crop) if no
          // live element here owns it — a duplicate op the host refused
          // after minting leaves such a key behind, and reusing keeps
          // refused retries from accumulating one orphaned copy per
          // attempt. Full equality (not just bytes) so a byte-identical
          // key another PAGE owns with its own crop is stepped past, not
          // adopted or rewritten. (Entries without .u never match.)
          const prev = getSlot(toId);
          const cur = getSlot(fromId);
          if (!(prev && cur && prev.u && prev.u === cur.u && prev.s === cur.s && prev.x === cur.x && prev.y === cur.y && (typeof isFree !== 'function' || isFree(toId)))) continue;
          return toId;
        }
        if (typeof isFree === 'function' && !isFree(toId)) continue;
        const v = getSlot(fromId);
        if (v) setSlot(toId, Object.assign({}, v));
        return toId;
      }
      return null;
    }
    constructor() {
      super();
      // clonable: rail thumbnails deep-clone slides and carry this shadow
      // along; reuse an already-cloned root so upgrade-after-clone works.
      // (Deliberately NOT serializable — a getHTML consumer would embed
      // multi-MB sidecar data-URLs into serialized page HTML.)
      const root = this.shadowRoot || this.attachShadow({
        mode: 'open',
        clonable: true
      });
      // .spill and .ctl sit OUTSIDE .frame so overflow:hidden + border-radius
      // on the frame (circle, pill, rounded) can't clip them.
      root.innerHTML = '<style>' + stylesheet + '</style>' + '<div class="frame" part="frame">' + '  <img part="image" alt="" draggable="false" style="display:none">' + '  <div class="empty" part="empty">' + icon + '    <div class="cap"></div>' + '    <div class="sub">or <u>browse files</u></div></div>' + '  <div class="attr-error" part="attribution-error">' + warnIcon + '    <div class="cap">This photo needs attribution</div></div>' + '  <div class="ring" part="ring"></div>' + '</div>' +
      // Outside .frame, like .spill/.ctl — the frame's overflow:hidden +
      // border-radius/clip-path would cut the credit off on circle/pill/mask.
      // A SPAN, not an <a>: the prescribed Unsplash credit holds two links
      // (photographer + Unsplash), built per-render in _render().
      '<span class="credit" part="credit"></span>' + '<div class="spill" popover="manual" data-dc-edit-transparent>' + '  <img class="ghost" alt="" draggable="false">' + '  <div class="handle" data-c="nw"></div><div class="handle" data-c="ne"></div>' + '  <div class="handle" data-c="sw"></div><div class="handle" data-c="se"></div>' + '</div>' +
      // data-dc-edit-transparent: the DC editor's edit-mode picker lets
      // clicks through for chrome marked with it (EDIT_TRANSPARENT_SEL)
      // — without it, Replace/Edit clicks in Edit mode are swallowed by
      // element selection and the controls look dead.
      '<div class="ctl" popover="manual" data-dc-edit-transparent><button data-act="replace" title="Replace image">Replace</button>' + '  <button data-act="edit" title="Reframe image">Edit</button></div>' + '<input type="file" accept="' + ACCEPT.join(',') + '" hidden>';
      this._frame = root.querySelector('.frame');
      this._ring = root.querySelector('.ring');
      this._img = root.querySelector('.frame img');
      this._empty = root.querySelector('.empty');
      this._cap = root.querySelector('.cap');
      this._sub = root.querySelector('.sub');
      this._spill = root.querySelector('.spill');
      this._ctl = root.querySelector('.ctl');
      this._credit = root.querySelector('.credit');
      this._attrError = root.querySelector('.attr-error');
      // Credit clicks open the link, not browse/reframe.
      this._credit.addEventListener('click', e => e.stopPropagation());
      this._credit.addEventListener('dblclick', e => e.stopPropagation());
      this._ghost = root.querySelector('.ghost');
      this._err = null;
      this._input = root.querySelector('input');
      this._depth = 0;
      this._gen = 0;
      this._view = {
        s: 1,
        x: 0,
        y: 0
      };
      this._subFn = () => this._render();
      // Shadow-DOM listeners live with the shadow DOM — bound once here so
      // disconnect/reconnect (e.g. React remount) doesn't stack handlers.
      this._empty.addEventListener('click', () => this._input.click());
      root.addEventListener('click', e => {
        const act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
        if (!act) return;
        // The hidden controls are opacity-0 but still tabbable — without
        // this gate a keyboard user could drive them on a read-only share
        // link (mirrors the dblclick handler's editable gate).
        if (!this.hasAttribute('data-editable')) return;
        if (act === 'replace') {
          this._exitReframe(true);
          // Host-owned picker (Unsplash modal; it also offers local import).
          this.dispatchEvent(new CustomEvent('image-slot:pick', {
            bubbles: true,
            composed: true,
            detail: {
              id: this.id || null
            }
          }));
        }
        if (act === 'edit') {
          if (!this._reframes()) return;
          if (this.hasAttribute('data-reframe')) this._exitReframe(true);else this._enterReframe();
        }
      });
      this._input.addEventListener('change', () => {
        const f = this._input.files && this._input.files[0];
        if (f) this._ingest(f);
        this._input.value = '';
      });
      // naturalWidth/Height aren't known until load — re-apply so the cover
      // baseline is computed from real dimensions, not the 100%×100% fallback.
      this._img.addEventListener('load', () => this._applyView());
      // Gated only on editable — any filled slot can be repositioned/scaled,
      // regardless of fit. Share links (no writeFile) stay static.
      this.addEventListener('dblclick', e => {
        if (!this.hasAttribute('data-editable') || !this._reframes()) return;
        e.preventDefault();
        if (this.hasAttribute('data-reframe')) this._exitReframe(true);else this._enterReframe();
      });
      // Pan + resize both originate on the spill layer. A handle pointerdown
      // drives an aspect-locked resize anchored at the opposite corner; any
      // other pointerdown on the spill pans. Offsets are frame-% so a
      // reframed slot survives responsive resize / PPTX export.
      this._spill.addEventListener('pointerdown', e => {
        if (e.button !== 0 || !this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        e.stopPropagation();
        this._spill.setPointerCapture(e.pointerId);
        const rect = this.getBoundingClientRect();
        const fw = rect.width || 1,
          fh = rect.height || 1;
        const corner = e.target.getAttribute && e.target.getAttribute('data-c');
        let move;
        if (corner) {
          // Resize about the OPPOSITE corner. Viewport-px throughout (rect
          // fw/fh, not clientWidth) so the math survives a transform:scale()
          // ancestor — deck_stage renders slides scaled-to-fit.
          const iw = this._img.naturalWidth || 1,
            ih = this._img.naturalHeight || 1;
          const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
          const base = contain ? Math.min(fw / iw, fh / ih) : Math.max(fw / iw, fh / ih);
          const sx = corner.includes('e') ? 1 : -1;
          const sy = corner.includes('s') ? 1 : -1;
          const s0 = this._view.s;
          const w0 = iw * base * s0,
            h0 = ih * base * s0;
          const cx0 = (50 + this._view.x) / 100 * fw;
          const cy0 = (50 + this._view.y) / 100 * fh;
          const ox = cx0 - sx * w0 / 2,
            oy = cy0 - sy * h0 / 2;
          const diag0 = Math.hypot(w0, h0);
          const ux = sx * w0 / diag0,
            uy = sy * h0 / diag0;
          move = ev => {
            const proj = (ev.clientX - rect.left - ox) * ux + (ev.clientY - rect.top - oy) * uy;
            const s = clampS(s0 * proj / diag0);
            const d = diag0 * s / s0;
            this._view.s = s;
            this._view.x = (ox + ux * d / 2) / fw * 100 - 50;
            this._view.y = (oy + uy * d / 2) / fh * 100 - 50;
            this._clampView();
            this._applyView();
          };
        } else {
          this.setAttribute('data-panning', '');
          const start = {
            px: e.clientX,
            py: e.clientY,
            x: this._view.x,
            y: this._view.y
          };
          move = ev => {
            this._view.x = start.x + (ev.clientX - start.px) / fw * 100;
            this._view.y = start.y + (ev.clientY - start.py) / fh * 100;
            this._clampView();
            this._applyView();
          };
        }
        const up = () => {
          try {
            this._spill.releasePointerCapture(e.pointerId);
          } catch {}
          this._spill.removeEventListener('pointermove', move);
          this._spill.removeEventListener('pointerup', up);
          this._spill.removeEventListener('pointercancel', up);
          this.removeAttribute('data-panning');
          this._dragUp = null;
        };
        // Stashed so _exitReframe (Escape / outside-click mid-drag) can
        // tear the capture + listeners down synchronously.
        this._dragUp = up;
        this._spill.addEventListener('pointermove', move);
        this._spill.addEventListener('pointerup', up);
        this._spill.addEventListener('pointercancel', up);
      });
      // Wheel zoom stays available inside reframe mode as a trackpad nicety —
      // zooms toward the cursor (offset' = cursor·(1-k) + offset·k).
      this.addEventListener('wheel', e => {
        if (!this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        const r = this.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width * 100 - 50;
        const cy = (e.clientY - r.top) / r.height * 100 - 50;
        const prev = this._view.s;
        const next = clampS(prev * Math.pow(1.0015, -e.deltaY));
        if (next === prev) return;
        const k = next / prev;
        this._view.s = next;
        this._view.x = cx * (1 - k) + this._view.x * k;
        this._view.y = cy * (1 - k) + this._view.y * k;
        this._clampView();
        this._applyView();
      }, {
        passive: false
      });
    }
    connectedCallback() {
      // Warn once per page — an id-less slot works for the session but
      // cannot persist, and two id-less slots would share nothing.
      if (!this.id && !ImageSlot._warned) {
        ImageSlot._warned = true;
        console.warn('<image-slot> without an id will not persist its dropped image.');
      }
      this.addEventListener('dragenter', this);
      this.addEventListener('dragover', this);
      this.addEventListener('dragleave', this);
      this.addEventListener('drop', this);
      subs.add(this._subFn);
      // The host may inject window.omelette.writeFile AFTER the first render;
      // re-render on hover so the editable-gated controls reliably appear.
      this.addEventListener('pointerenter', this._subFn);
      // width%/height% in _applyView encode the frame aspect at call time —
      // a host resize (responsive grid, pane divider) would stretch the
      // image until the next _render. Re-render on size change: _render()
      // re-seeds _view from stored before clamp/apply, so a shrink→grow
      // cycle round-trips instead of ratcheting x/y toward the narrower
      // frame's clamp range.
      this._ro = new ResizeObserver(() => this._render());
      this._ro.observe(this);
      load();
      this._render();
    }
    disconnectedCallback() {
      subs.delete(this._subFn);
      this.removeEventListener('pointerenter', this._subFn);
      this.removeEventListener('dragenter', this);
      this.removeEventListener('dragover', this);
      this.removeEventListener('dragleave', this);
      this.removeEventListener('drop', this);
      if (this._ro) {
        this._ro.disconnect();
        this._ro = null;
      }
      // commit=false: a disconnect is not a user intent — committing here
      // would persist whatever half-finished drag a React remount or DOM
      // splice happened to interrupt. Deliberate exits commit on their own
      // paths (Escape/click-out/toggle), and unloads commit via pagehide.
      this._exitReframe(false);
    }
    _enterReframe() {
      if (this.hasAttribute('data-reframe')) return;
      this.setAttribute('data-reframe', '');
      this._signalReframe(true);
      // Best-effort commit when the document unloads mid-reframe (a host
      // navigation racing the enter signal, a manual reload, tab close):
      // the sidecar write rides the host bridge, which outlives this
      // document, so the crop survives even though the mode dies with the
      // DOM. Held on the instance so _exitReframe detaches exactly what
      // was attached.
      this._pagehide = () => {
        this._exitReframe(true);
        flushNow();
      };
      window.addEventListener('pagehide', this._pagehide);
      // Promote spill to the top layer, then keep it pinned over the frame:
      // scroll/resize cover the common cases, and a per-frame rect check
      // catches layout shifts that fire neither (an image above finishing
      // load, streamed DOM pushing the slot down, an ancestor transform
      // change) so the overlay can't detach from the frame.
      try {
        this._spill.showPopover();
      } catch {}
      // After the spill, so the controls stack above it in the top layer.
      try {
        this._ctl.showPopover();
      } catch {}
      this._reposition = () => {
        if (this.hasAttribute('data-reframe')) this._applyView();
      };
      window.addEventListener('scroll', this._reposition, true);
      window.addEventListener('resize', this._reposition);
      this._lastRect = '';
      this._watch = () => {
        if (!this.hasAttribute('data-reframe')) return;
        const r = this.getBoundingClientRect();
        const key = r.left + ',' + r.top + ',' + r.width + ',' + r.height;
        if (key !== this._lastRect) {
          this._lastRect = key;
          this._applyView();
        }
        this._watchId = requestAnimationFrame(this._watch);
      };
      this._watchId = requestAnimationFrame(this._watch);
      this._applyView();
      // Close on click outside (the spill handler stopPropagation()s so
      // in-image drags don't reach this) and on Escape. Listeners are held
      // on the instance so _exitReframe / disconnectedCallback can detach
      // exactly what was attached.
      this._outside = e => {
        if (e.composedPath && e.composedPath().includes(this)) return;
        this._exitReframe(true);
      };
      this._esc = e => {
        if (e.key === 'Escape') this._exitReframe(true);
      };
      document.addEventListener('pointerdown', this._outside, true);
      document.addEventListener('keydown', this._esc, true);
    }
    _exitReframe(commit) {
      if (!this.hasAttribute('data-reframe')) return;
      if (this._dragUp) this._dragUp();
      this.removeAttribute('data-reframe');
      this.removeAttribute('data-panning');
      if (this._outside) document.removeEventListener('pointerdown', this._outside, true);
      if (this._esc) document.removeEventListener('keydown', this._esc, true);
      this._outside = this._esc = null;
      if (this._reposition) {
        window.removeEventListener('scroll', this._reposition, true);
        window.removeEventListener('resize', this._reposition);
        this._reposition = null;
      }
      if (this._watchId) {
        cancelAnimationFrame(this._watchId);
        this._watchId = 0;
      }
      if (this._pagehide) {
        window.removeEventListener('pagehide', this._pagehide);
        this._pagehide = null;
      }
      try {
        this._spill.hidePopover();
      } catch {}
      try {
        this._ctl.hidePopover();
      } catch {}
      this._ctl.style.left = '';
      this._ctl.style.top = '';
      if (commit) this._commitView();
      this._signalReframe(false);
    }

    // Reframe state lives only in this DOM until commit, invisible to the
    // host's dirty signals — announce enter/exit so the host can hold
    // auto-reloads for exactly the gesture (the guest bundle forwards
    // image-slot:reframe to the host as imageSlotReframe). Dispatched on
    // the element (composed, so it escapes shadow roots) while connected;
    // a disconnected exit (disconnectedCallback) falls back to document so
    // the host still hears it.
    _signalReframe(active) {
      const target = this.isConnected ? this : document;
      target.dispatchEvent(new CustomEvent('image-slot:reframe', {
        bubbles: true,
        composed: true,
        detail: {
          active: active,
          id: this.id || null
        }
      }));
    }

    // Public: host's "Import from computer" calls this to run local browse.
    openFilePicker() {
      this._exitReframe(true);
      this._input.click();
    }
    attributeChangedCallback() {
      if (this.shadowRoot) this._render();
    }

    // handleEvent — one listener object for all four drag events keeps the
    // add/remove symmetric and the depth counter correct.
    handleEvent(e) {
      if (e.type === 'dragenter' || e.type === 'dragover') {
        // Without preventDefault the browser never fires 'drop'.
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        if (e.type === 'dragenter') this._depth++;
        this.setAttribute('data-over', '');
      } else if (e.type === 'dragleave') {
        // dragenter/leave fire for every descendant crossing — count depth
        // so hovering the icon inside the empty state doesn't flicker.
        if (--this._depth <= 0) {
          this._depth = 0;
          this.removeAttribute('data-over');
        }
      } else if (e.type === 'drop') {
        e.preventDefault();
        e.stopPropagation();
        this._depth = 0;
        this.removeAttribute('data-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this._ingest(f);
      }
    }
    async _ingest(file) {
      this._setError(null);
      if (!file || ACCEPT.indexOf(file.type) < 0) {
        this._setError('Drop a PNG, JPEG, WebP, or AVIF image.');
        return;
      }
      // toDataUrl can take hundreds of ms on a large photo. A Clear or a
      // newer drop during that window would be clobbered when this await
      // resumes — bump + capture a generation so stale encodes bail.
      const gen = ++this._gen;
      try {
        const w = this.clientWidth || this.offsetWidth || MAX_DIM;
        const url = await toDataUrl(file, w);
        if (gen !== this._gen) return;
        // Only exit reframe once the new image is in hand — a rejected type
        // or decode failure leaves the in-progress crop untouched.
        this._exitReframe(false);
        const val = {
          u: url,
          s: 1,
          x: 0,
          y: 0
        };
        setSlot(this.id || '', val);
        // Keep a session-local copy for id-less slots so the drop still
        // shows, even though it cannot persist.
        if (!this.id) {
          this._local = val;
          this._render();
        }
      } catch (err) {
        if (gen !== this._gen) return;
        this._setError('Could not read that image.');
        console.warn('<image-slot> ingest failed:', err);
      }
    }
    _setError(msg) {
      if (this._err) {
        this._err.remove();
        this._err = null;
      }
      if (!msg) return;
      const d = document.createElement('div');
      d.className = 'err';
      d.textContent = msg;
      this.shadowRoot.appendChild(d);
      this._err = d;
      setTimeout(() => {
        if (this._err === d) {
          d.remove();
          this._err = null;
        }
      }, 3000);
    }

    // Reframing (pan/resize) is available on any filled slot — the user can
    // always reposition/scale. `fit` only sets the initial baseline (see
    // _geom): contain starts fully-visible, cover starts frame-filling.
    _reframes() {
      return this.hasAttribute('data-filled');
    }

    // Baseline geometry, shared by clamp/apply/resize. `base` is the scale at
    // view-scale s=1: cover = fill the frame (overflow on the looser axis),
    // contain = fit fully inside (letterboxed). Zooming a contain image past
    // s where it overflows naturally becomes a crop. Null until the img has
    // loaded (naturalWidth is 0 before that) or when the slot has no layout
    // box — ResizeObserver fires with a 0×0 rect under display:none, and
    // clamping against a degenerate 1×1 frame would silently pull the stored
    // pan toward zero.
    _geom() {
      const iw = this._img.naturalWidth,
        ih = this._img.naturalHeight;
      const fw = this.clientWidth,
        fh = this.clientHeight;
      if (!iw || !ih || !fw || !fh) return null;
      const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
      const base = contain ? Math.min(fw / iw, fh / ih) : Math.max(fw / iw, fh / ih);
      return {
        iw,
        ih,
        fw,
        fh,
        base
      };
    }
    _clampView() {
      // Pan range on each axis is half the overflow past the frame edge.
      const g = this._geom();
      if (!g) return;
      const mx = Math.max(0, (g.iw * g.base * this._view.s / g.fw - 1) * 50);
      const my = Math.max(0, (g.ih * g.base * this._view.s / g.fh - 1) * 50);
      this._view.x = Math.max(-mx, Math.min(mx, this._view.x));
      this._view.y = Math.max(-my, Math.min(my, this._view.y));
    }
    _applyView() {
      const g = this._geom();
      // Top-layer controls: pin to the frame's top-right in viewport px
      // (the same 8px inset as the in-frame layout; unscaled — top-layer UI
      // reads as chrome, not page content). BEFORE the geometry branch:
      // placement needs only the frame rect, and a not-yet-loaded or broken
      // src must not leave the promoted strip floating unpositioned. Gated
      // on the popover actually being open: without the Popover API,
      // showPopover() threw (swallowed in _enterReframe), .ctl stays in
      // its in-frame absolute layout, and viewport-px coordinates would
      // shove it off-frame — and matches(':popover-open') itself throws
      // there (unknown pseudo-class), hence the try/catch.
      if (this.hasAttribute('data-reframe')) {
        let onTop = false;
        try {
          onTop = this._ctl.matches(':popover-open');
        } catch {}
        if (onTop) {
          const r = this.getBoundingClientRect();
          this._ctl.style.left = r.right - 8 + 'px';
          this._ctl.style.top = r.top + 8 + 'px';
        }
      }
      if (!g) {
        // Dimensions not known yet (before img load) — centered fit so there
        // is no flash of an unpositioned image before the geometry lands.
        const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
        this._img.style.width = '100%';
        this._img.style.height = '100%';
        this._img.style.left = '50%';
        this._img.style.top = '50%';
        this._img.style.objectFit = contain ? 'contain' : 'cover';
        return;
      }
      // Baseline (cover-fill or contain-fit) × view scale. Width/height and
      // left/top are all frame-% — depends only on the frame aspect ratio, so
      // a responsive resize keeps the same crop. The spill layer mirrors the
      // same box so its corners = image corners.
      const k = g.base * this._view.s;
      const w = g.iw * k / g.fw * 100 + '%';
      const h = g.ih * k / g.fh * 100 + '%';
      const l = 50 + this._view.x + '%';
      const t = 50 + this._view.y + '%';
      this._img.style.width = w;
      this._img.style.height = h;
      this._img.style.left = l;
      this._img.style.top = t;
      this._img.style.objectFit = '';
      if (this.hasAttribute('data-reframe')) {
        // Top-layer spill: position in viewport px over the frame. The top
        // layer escapes ancestor transforms entirely, so EVERY term must be
        // in viewport units: getBoundingClientRect gives the frame's scaled
        // origin AND size, and the rect/layout ratio rescales the ghost —
        // sizing from layout px alone renders it 1/scale too large under a
        // scaled deck slide. Inner ghost + handles stay box-relative.
        const r = this.getBoundingClientRect();
        const sx = g.fw ? r.width / g.fw : 1;
        const sy = g.fh ? r.height / g.fh : 1;
        this._spill.style.width = g.iw * k * sx + 'px';
        this._spill.style.height = g.ih * k * sy + 'px';
        this._spill.style.left = r.left + (50 + this._view.x) / 100 * r.width + 'px';
        this._spill.style.top = r.top + (50 + this._view.y) / 100 * r.height + 'px';
      }
    }
    _commitView() {
      const v = {
        s: this._view.s,
        x: this._view.x,
        y: this._view.y
      };
      if (this._userUrl) v.u = this._userUrl;
      // Framing-only (no u) persists too so an author-src slot remembers its
      // crop; clearing the sidecar still falls through to src=.
      if (this.id) setSlot(this.id, v);else {
        this._local = v;
      }
    }
    _render() {
      // Shape / mask. Presets use border-radius so the dashed ring can
      // follow the rounded outline; clip-path is only applied for an
      // explicit `mask` (the ring is hidden there since a rectangle
      // dashed border chopped by an arbitrary polygon looks broken).
      const mask = this.getAttribute('mask');
      const shape = (this.getAttribute('shape') || 'rounded').toLowerCase();
      let radius = '';
      if (shape === 'circle') radius = '50%';else if (shape === 'pill') radius = '9999px';else if (shape === 'rounded') {
        const n = parseFloat(this.getAttribute('radius'));
        radius = (Number.isFinite(n) ? n : 12) + 'px';
      }
      this._frame.style.borderRadius = mask ? '' : radius;
      this._frame.style.clipPath = mask || '';
      this._ring.style.borderRadius = mask ? '' : radius;
      this._ring.style.display = mask ? 'none' : '';

      // Controls and reframe entry gate on this so share links stay read-only.
      const editable = !!(window.omelette && window.omelette.writeFile);
      this.toggleAttribute('data-editable', editable);
      this._sub.style.display = editable ? '' : 'none';

      // Content. The sidecar is also writable by the agent's write_file
      // tool, so its value isn't guaranteed canvas-originated — only accept
      // data:image/ URLs from it. The `src` attribute is author-controlled
      // (Claude wrote it into the HTML) so it passes through unchanged.
      let stored = this.id ? getSlot(this.id) : this._local;
      if (stored && stored.u && !/^data:image\//i.test(stored.u)) stored = null;
      const srcAttr = this.getAttribute('src') || '';
      this._userUrl = stored && stored.u || null;
      const url = this._userUrl || srcAttr;
      // Don't clobber an in-flight reframe with a store-triggered re-render.
      if (!this.hasAttribute('data-reframe')) {
        this._view = {
          s: stored && Number.isFinite(stored.s) ? clampS(stored.s) : 1,
          x: stored && Number.isFinite(stored.x) ? stored.x : 0,
          y: stored && Number.isFinite(stored.y) ? stored.y : 0
        };
      }
      this._cap.textContent = this.getAttribute('placeholder') || 'Drop an image';
      // Toggle via style.display — the [hidden] attribute alone loses to
      // the display:flex / display:block rules in the stylesheet above.
      // An Unsplash src with no credit attribute must NOT render — showing
      // the photo uncredited is the Unsplash-terms violation itself. The
      // error tile replaces the photo until the credit is written. A
      // user-dropped image is the user's own content and always renders.
      // Trimmed: credit is agent/user-editable content, and a whitespace-
      // only value must count as missing — otherwise it would suppress the
      // error tile AND render an empty credit box (no text, no links),
      // exactly the unattributed state this gate exists to prevent.
      const credit = (this.getAttribute('credit') || '').trim();
      const attrError = !!(!credit && !this._userUrl && srcAttr && isUnsplashHost(srcAttr));
      this.toggleAttribute('data-attribution-error', attrError);
      if (url && !attrError) {
        if (this._img.getAttribute('src') !== url) {
          this._img.src = url;
          this._ghost.src = url;
        }
        this._img.style.display = 'block';
        this._empty.style.display = 'none';
        this.setAttribute('data-filled', '');
        this._clampView();
        this._applyView();
      } else {
        this._img.style.display = 'none';
        this._img.removeAttribute('src');
        this._ghost.removeAttribute('src');
        // The error tile owns the blocked-photo state; .empty stays for
        // the genuinely-empty slot.
        this._empty.style.display = attrError ? 'none' : 'flex';
        this.removeAttribute('data-filled');
      }

      // Credit belongs to the author src, so a user drop hides it.
      // textContent + the http(s)-only funnel keep external strings inert.
      const showCredit = !!(url && credit && !this._userUrl && !attrError);
      this._credit.textContent = '';
      if (showCredit) {
        // Validate once (resolved against the document, http(s) only),
        // then append the terms-required utm referral params to links
        // that point back at unsplash.com.
        let href = '';
        const rawHref = this.getAttribute('credit-href') || '';
        if (rawHref) {
          try {
            const u = new URL(rawHref, document.baseURI);
            if (u.protocol === 'http:' || u.protocol === 'https:') {
              href = withReferral(u.href);
            }
          } catch {}
        }
        const mkLink = (text, linkHref) => {
          const a = document.createElement('a');
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
          a.setAttribute('href', linkHref);
          a.textContent = text;
          return a;
        };
        // Unsplash's prescribed credit is TWO links — the photographer's
        // name to their profile (credit-href) and 'Unsplash' to the
        // homepage. Render that split whenever the text has the canonical
        // shape; other text keeps the legacy single-link rendering.
        const m = /^Photo by (.+) on Unsplash$/.exec(credit);
        if (m) {
          this._credit.appendChild(document.createTextNode('Photo by '));
          this._credit.appendChild(href ? mkLink(m[1], href) : document.createTextNode(m[1]));
          this._credit.appendChild(document.createTextNode(' on '));
          this._credit.appendChild(mkLink('Unsplash', UNSPLASH_HOMEPAGE_HREF));
        } else if (href) {
          this._credit.appendChild(mkLink(credit, href));
        } else {
          this._credit.textContent = credit;
        }
      }
      this.toggleAttribute('data-credit', showCredit);
    }
  }
  if (!customElements.get('image-slot')) {
    customElements.define('image-slot', ImageSlot);
  }
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "image-slot.js", error: String((e && e.message) || e) }); }

// lobby-1c/LobbyHostConfig.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// ───────────────────────────────────────────────────────────────
// Camaleão — Lobby "1c": linhas de configuração + pickers focados
// Padrão Ajustes-do-iOS: cada regra/modo é uma linha que abre um
// picker dedicado. A altura do lobby NÃO cresce com novos modos/regras.
//
// Consome os componentes do design system (window.CamaleODesignSystem_e6cc17):
//   Button, Badge, Avatar, Icon
// Em produção (Next.js + TS), troque pelos imports de components/ui/* e
// pelos ícones de lucide-react. Veja a versão TSX no handoff.
// ───────────────────────────────────────────────────────────────

const DS = window.CamaleODesignSystem_e6cc17;
const {
  Button,
  Badge,
  Avatar,
  Icon
} = DS;
const IC = '../assets/icons';
const Ico = p => /*#__PURE__*/React.createElement(Icon, _extends({
  basePath: IC
}, p));

// ── dados (viriam do servidor / config da sala) ─────────────────
const MODES = [{
  id: 'word-hint',
  name: 'Palavra & Dica',
  desc: 'Civis recebem a palavra. O impostor, só uma dica.'
}, {
  id: 'hidden-name',
  name: 'Impostor Disfarçado',
  desc: 'Todos recebem um nome. Um destoa — e nem sabe.'
}, {
  id: 'theme',
  name: 'Tema Secreto',
  desc: 'Civis sabem o tema. O impostor improvisa.'
}];
const RULES = [{
  id: 'A',
  name: 'Pegou, perdeu',
  desc: 'Impostor mais votado perde na hora.'
}, {
  id: 'B',
  name: 'Última chance',
  desc: 'Pego, o impostor pode adivinhar a palavra e virar.'
}, {
  id: 'C',
  name: 'Passou batido',
  desc: 'Impostor vence se não for o mais votado.'
}, {
  id: 'D',
  name: 'Empate',
  desc: 'Empate na votação → ninguém sai, revota.'
}];
const CONTENT = [{
  id: 'lib',
  name: 'Biblioteca',
  desc: 'Sorteado da biblioteca do app.'
}, {
  id: 'host',
  name: 'Host digita',
  desc: 'O host digita palavra e dica.'
}];
const byId = (list, id) => list.find(x => x.id === id);
const PLAYERS = [{
  id: 'me',
  nick: 'Bia',
  color: 'indigo',
  isHost: true,
  isMe: true,
  connected: true
}, {
  id: 'leo',
  nick: 'Léo',
  color: 'tomato',
  connected: true
}, {
  id: 'ana',
  nick: 'Ana',
  color: 'teal',
  connected: true
}, {
  id: 'rafa',
  nick: 'Rafa',
  color: 'marigold',
  connected: true
}, {
  id: 'duda',
  nick: 'Duda',
  color: 'plum',
  connected: false
}, {
  id: 'tom',
  nick: 'Tom',
  color: 'sky',
  connected: true
}, {
  id: 'mel',
  nick: 'Mel',
  color: 'magenta',
  connected: true
}];

// ── bottom sheet reutilizável ───────────────────────────────────
function Sheet({
  open,
  onClose,
  title,
  children,
  maxHeight = '72%'
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: onClose,
    style: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(33,27,20,0.45)',
      zIndex: 30,
      opacity: open ? 1 : 0,
      pointerEvents: open ? 'auto' : 'none',
      transition: 'opacity .26s ease'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 40,
      maxHeight,
      background: 'var(--paper)',
      borderTop: '3px solid var(--ink)',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      display: 'flex',
      flexDirection: 'column',
      transform: open ? 'translateY(0)' : 'translateY(101%)',
      transition: 'transform .3s cubic-bezier(0.2,0,0.1,1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      paddingTop: 10,
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 44,
      height: 5,
      borderRadius: 99,
      background: 'var(--paper-3)',
      border: '1.5px solid var(--ink)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px 8px',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, title), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "Fechar",
    style: {
      width: 36,
      height: 36,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      boxShadow: '2px 2px 0 var(--ink)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "x",
    size: 17,
    color: "var(--ink)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowY: 'auto',
      padding: '4px 18px 20px'
    }
  }, children)));
}

// ── linha de ajuste (label + valor atual + chevron) ─────────────
function SettingRow({
  icon,
  label,
  value,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 13,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 15,
      boxShadow: '2px 2px 0 var(--ink)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper-2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: icon,
    size: 17,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15.5,
      color: 'var(--ink)'
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 14,
      color: 'var(--ink-soft)',
      maxWidth: 120,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, value), /*#__PURE__*/React.createElement(Ico, {
    name: "chevron-right",
    size: 18,
    color: "var(--ink-soft)"
  })));
}

// ── opção dentro de um picker (radio com descrição) ─────────────
function PickerRow({
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: on ? 'var(--marigold)' : 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: on ? '3px 3px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: on ? 'none' : 'translate(1px,1px)',
      padding: 13,
      transition: 'all .12s'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16,
      color: 'var(--ink)'
    }
  }, name), desc && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 2,
      lineHeight: 1.35
    }
  }, desc)), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 24,
      height: 24,
      borderRadius: 99,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, on && /*#__PURE__*/React.createElement(Ico, {
    name: "check",
    size: 13,
    color: "var(--paper)"
  })));
}
function Stepper({
  value,
  set,
  min = 1,
  max = 3
}) {
  const btn = {
    width: 34,
    height: 34,
    borderRadius: 10,
    border: '2.5px solid var(--ink)',
    background: 'var(--paper)',
    boxShadow: '2px 2px 0 var(--ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => set(Math.max(min, value - 1)),
    style: btn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "minus",
    size: 15,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--ink)',
      minWidth: 14,
      textAlign: 'center'
    }
  }, value), /*#__PURE__*/React.createElement("button", {
    onClick: () => set(Math.min(max, value + 1)),
    style: btn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "plus",
    size: 15,
    color: "var(--ink)"
  })));
}

// tira horizontal de avatares (roster compacto — resolve o crescimento de jogadores)
function RosterStrip({
  players
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      overflowX: 'auto',
      paddingBottom: 4
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement("div", {
    key: p.id,
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      flexShrink: 0,
      width: 54
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: p.nick,
    color: p.color,
    size: 48,
    connected: p.connected,
    tilt: i % 2 ? 5 : -5
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12,
      color: 'var(--ink)',
      maxWidth: 54,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, p.nick, p.isMe ? '*' : ''))));
}
function SectionLabel({
  children,
  right
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, children), right);
}

// ── carrossel horizontal de modos (snap) ────────────────────────
// Um card por modo. Altura fixa; adicionar modos só estende o scroll
// lateral — o lobby nunca cresce pra baixo.
const MODE_ICON = {
  'word-hint': 'lightbulb',
  'hidden-name': 'venetian-mask',
  theme: 'sparkles'
};
function ModeCarousel({
  modes,
  value,
  onSelect
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      overflowX: 'auto',
      paddingBottom: 6,
      margin: '0 -18px',
      padding: '2px 18px 8px',
      scrollSnapType: 'x mandatory',
      WebkitOverflowScrolling: 'touch'
    }
  }, modes.map((m, i) => {
    const on = value === m.id;
    return /*#__PURE__*/React.createElement("button", {
      key: m.id,
      type: "button",
      onClick: () => onSelect(m.id),
      style: {
        flex: '0 0 auto',
        width: 208,
        scrollSnapAlign: 'start',
        textAlign: 'left',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        background: on ? 'var(--marigold)' : 'var(--paper)',
        color: 'var(--ink)',
        border: '2.5px solid var(--ink)',
        borderRadius: 18,
        boxShadow: on ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
        transform: on ? 'none' : 'translate(2px,2px)',
        padding: 15,
        transition: 'all .14s'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 42,
        height: 42,
        borderRadius: 12,
        border: '2.5px solid var(--ink)',
        background: on ? 'var(--paper)' : 'var(--paper-2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '2px 2px 0 var(--ink)'
      }
    }, /*#__PURE__*/React.createElement(Ico, {
      name: MODE_ICON[m.id] || 'lightbulb',
      size: 20,
      color: "var(--ink)"
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 24,
        height: 24,
        borderRadius: 99,
        border: '2.5px solid var(--ink)',
        background: on ? 'var(--ink)' : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }
    }, on && /*#__PURE__*/React.createElement(Ico, {
      name: "check",
      size: 13,
      color: "var(--paper)"
    }))), /*#__PURE__*/React.createElement(Badge, {
      tone: on ? 'paper' : 'neutral'
    }, `Modo ${i + 1}`), /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 18,
        letterSpacing: '-0.02em',
        marginTop: 8,
        lineHeight: 1.05
      }
    }, m.name), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: 'var(--ink-soft)',
        marginTop: 5,
        lineHeight: 1.35,
        fontWeight: 500
      }
    }, m.desc));
  }));
}

// ════════════════════════════════════════════════════════════════
// Lobby 1c
// ════════════════════════════════════════════════════════════════
function LobbyHostConfig({
  players = PLAYERS,
  isHost = true,
  onStart = () => {}
}) {
  const [cfg, setCfg] = React.useState({
    mode: 'word-hint',
    rule: 'A',
    content: 'lib',
    impostors: 1
  });
  const set = patch => setCfg(c => ({
    ...c,
    ...patch
  }));
  const [picker, setPicker] = React.useState(null); // 'mode' | 'rule' | 'content' | 'impostors' | null

  // pickers de lista (mode/rule/content) compartilham a mesma UI
  const listPickers = {
    rule: {
      title: 'Regra de vitória',
      items: RULES,
      key: 'rule'
    },
    content: {
      title: 'Conteúdo',
      items: CONTENT,
      key: 'content'
    }
  };
  const cur = picker && listPickers[picker] ? listPickers[picker] : null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--tomato)',
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Sala"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 28,
      letterSpacing: '0.01em',
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, "XK4P")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "copy",
    size: 15
  }), " Copiar")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 18
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, {
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 12,
        color: 'var(--ink-soft)'
      }
    }, players.length, " na sala")
  }, "Jogadores"), /*#__PURE__*/React.createElement(RosterStrip, {
    players: players
  }), isHost && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 24
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, {
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 12,
        color: 'var(--ink-soft)'
      }
    }, "arraste \u2192")
  }, "Modo de jogo"), /*#__PURE__*/React.createElement(ModeCarousel, {
    modes: MODES,
    value: cfg.mode,
    onSelect: id => set({
      mode: id
    })
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, null, "Ajustes da partida"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(SettingRow, {
    icon: "venetian-mask",
    label: "Regra",
    value: byId(RULES, cfg.rule).name,
    onClick: () => setPicker('rule')
  }), /*#__PURE__*/React.createElement(SettingRow, {
    icon: "link",
    label: "Conte\xFAdo",
    value: byId(CONTENT, cfg.content).name,
    onClick: () => setPicker('content')
  }), /*#__PURE__*/React.createElement(SettingRow, {
    icon: "users",
    label: "Impostores",
    value: String(cfg.impostors),
    onClick: () => setPicker('impostors')
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: onStart
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  }))), /*#__PURE__*/React.createElement(Sheet, {
    open: !!cur,
    onClose: () => setPicker(null),
    title: cur ? cur.title : ''
  }, cur && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, cur.items.map(it => /*#__PURE__*/React.createElement(PickerRow, {
    key: it.id,
    name: it.name,
    desc: it.desc,
    on: cfg[cur.key] === it.id,
    onClick: () => {
      set({
        [cur.key]: it.id
      });
      setPicker(null);
    }
  })))), /*#__PURE__*/React.createElement(Sheet, {
    open: picker === 'impostors',
    onClose: () => setPicker(null),
    title: "Impostores",
    maxHeight: "44%"
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--font-body)',
      fontSize: 14,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 16px',
      lineHeight: 1.4
    }
  }, "Quantos impostores nesta partida? (m\xE1x. depende do n\xBA de jogadores)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '14px 16px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--ink)'
    }
  }, cfg.impostors), /*#__PURE__*/React.createElement(Stepper, {
    value: cfg.impostors,
    set: v => set({
      impostors: v
    })
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    onClick: () => setPicker(null)
  }, "Pronto"))));
}

// exporta pro escopo global (consistente com o resto do kit)
Object.assign(window, {
  LobbyHostConfig
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "lobby-1c/LobbyHostConfig.jsx", error: String((e && e.message) || e) }); }

// lobby-explorations/lobby-explorations.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Camaleão — Lobby density explorations (3 interactive options)
const DS = window.CamaleODesignSystem_e6cc17;
const {
  Button,
  Card,
  Badge,
  Avatar,
  Icon
} = DS;
const IC = '../assets/icons';
const Ico = p => /*#__PURE__*/React.createElement(Icon, _extends({
  basePath: IC
}, p));

// ── shared data ──────────────────────────────────────────────
const PLAYERS = [{
  id: 'me',
  nick: 'Bia',
  color: 'indigo',
  isHost: true,
  isMe: true,
  connected: true
}, {
  id: 'leo',
  nick: 'Léo',
  color: 'tomato',
  connected: true
}, {
  id: 'ana',
  nick: 'Ana',
  color: 'teal',
  connected: true
}, {
  id: 'rafa',
  nick: 'Rafa',
  color: 'marigold',
  connected: true
}, {
  id: 'duda',
  nick: 'Duda',
  color: 'plum',
  connected: false
}, {
  id: 'tom',
  nick: 'Tom',
  color: 'sky',
  connected: true
}, {
  id: 'mel',
  nick: 'Mel',
  color: 'magenta',
  connected: true
}];
const MODES = [{
  id: 'word-hint',
  tag: 'Modo 1',
  name: 'Palavra & Dica',
  desc: 'Civis recebem a palavra. O impostor, só uma dica.'
}, {
  id: 'hidden-name',
  tag: 'Modo 2',
  name: 'Impostor Disfarçado',
  desc: 'Todos recebem um nome. Um destoa — e nem sabe.'
}, {
  id: 'theme',
  tag: 'Modo 3',
  name: 'Tema Secreto',
  desc: 'Civis sabem o tema. O impostor improvisa.'
}];
const RULES = [{
  id: 'A',
  name: 'Pegou, perdeu',
  desc: 'Impostor mais votado perde na hora.'
}, {
  id: 'B',
  name: 'Última chance',
  desc: 'Pego, o impostor pode adivinhar a palavra e virar.'
}, {
  id: 'C',
  name: 'Passou batido',
  desc: 'Impostor vence se não for o mais votado.'
}, {
  id: 'D',
  name: 'Empate',
  desc: 'Empate na votação → ninguém sai, revota.'
}];
const CONTENT = [{
  id: 'lib',
  name: 'Biblioteca'
}, {
  id: 'host',
  name: 'Host digita'
}];
const modeName = id => MODES.find(m => m.id === id).name;
const ruleName = id => RULES.find(r => r.id === id).name;
const contentName = id => CONTENT.find(c => c.id === id).name;

// ── shared chrome ────────────────────────────────────────────
function StatusBar() {
  return /*#__PURE__*/React.createElement("div", {
    className: "statusbar"
  }, /*#__PURE__*/React.createElement("span", null, "21:04"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "users",
    size: 14,
    color: "var(--ink)"
  })));
}
function HeaderBand({
  count
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--tomato)',
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Sala"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 28,
      letterSpacing: '0.01em',
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, "XK4P")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "copy",
    size: 15
  }), " Copiar"));
}
function Footer({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      background: 'var(--paper)',
      borderTop: '2px solid var(--paper-3)'
    }
  }, children);
}
function SectionLabel({
  children,
  right
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, children), right);
}

// horizontal avatar strip (compact roster) — addresses player growth
function RosterStrip({
  players
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      overflowX: 'auto',
      paddingBottom: 4
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement("div", {
    key: p.id,
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      flexShrink: 0,
      width: 54
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: p.nick,
    color: p.color,
    size: 48,
    connected: p.connected,
    tilt: i % 2 ? 5 : -5
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12,
      color: 'var(--ink)',
      maxWidth: 54,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, p.nick, p.isMe ? '*' : ''))));
}
function RosterList({
  players
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement("div", {
    key: p.id,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 10,
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: p.nick,
    color: p.color,
    size: 36,
    shadow: false,
    connected: p.connected,
    tilt: i % 2 ? 4 : -4
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 16,
      color: 'var(--ink)'
    }
  }, p.nick, p.isMe && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--ink-soft)',
      fontWeight: 600,
      fontSize: 13
    }
  }, " \xB7 voc\xEA")), p.isHost && /*#__PURE__*/React.createElement(Badge, {
    tone: "gold",
    icon: /*#__PURE__*/React.createElement(Ico, {
      name: "crown",
      size: 11,
      color: "var(--ink)"
    })
  }, "Host"))));
}

// ── Bottom sheet (used by A and C) ───────────────────────────
function Sheet({
  open,
  onClose,
  title,
  children,
  maxHeight = '80%'
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: onClose,
    style: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(33,27,20,0.45)',
      zIndex: 30,
      opacity: open ? 1 : 0,
      pointerEvents: open ? 'auto' : 'none',
      transition: 'opacity .26s ease'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 40,
      maxHeight,
      background: 'var(--paper)',
      borderTop: '3px solid var(--ink)',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      boxShadow: '0 -6px 0 rgba(33,27,20,0.08)',
      display: 'flex',
      flexDirection: 'column',
      transform: open ? 'translateY(0)' : 'translateY(101%)',
      transition: 'transform .3s cubic-bezier(0.2,0,0.1,1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 10,
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 44,
      height: 5,
      borderRadius: 99,
      background: 'var(--paper-3)',
      border: '1.5px solid var(--ink)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px 8px',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, title), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "Fechar",
    style: {
      width: 36,
      height: 36,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      boxShadow: '2px 2px 0 var(--ink)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "x",
    size: 17,
    color: "var(--ink)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowY: 'auto',
      padding: '4px 18px 20px'
    }
  }, children)));
}

// ── shared config controls ───────────────────────────────────
function ModeCard({
  mode,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'block',
      textAlign: 'left',
      width: '100%',
      cursor: 'pointer',
      background: on ? 'var(--marigold)' : 'var(--paper)',
      color: 'var(--ink)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: on ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: on ? 'none' : 'translate(2px,2px)',
      padding: 13,
      transition: 'all .12s'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: on ? 'paper' : 'neutral'
  }, mode.tag), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      marginTop: 7
    }
  }, mode.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--ink-soft)',
      marginTop: 2,
      lineHeight: 1.35,
      fontWeight: 500
    }
  }, mode.desc));
}
function Chip({
  children,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13.5,
      cursor: 'pointer',
      padding: '8px 14px',
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      color: on ? 'var(--paper)' : 'var(--ink)',
      boxShadow: on ? 'none' : '2px 2px 0 var(--ink)',
      transform: on ? 'translate(2px,2px)' : 'none',
      transition: 'all .12s'
    }
  }, children);
}
function Stepper({
  value,
  set,
  min = 1,
  max = 3
}) {
  const btn = {
    width: 34,
    height: 34,
    borderRadius: 10,
    border: '2.5px solid var(--ink)',
    background: 'var(--paper)',
    boxShadow: '2px 2px 0 var(--ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => set(Math.max(min, value - 1)),
    style: btn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "minus",
    size: 15,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--ink)',
      minWidth: 14,
      textAlign: 'center'
    }
  }, value), /*#__PURE__*/React.createElement("button", {
    onClick: () => set(Math.min(max, value + 1)),
    style: btn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "plus",
    size: 15,
    color: "var(--ink)"
  })));
}

// full config body (shared by A's sheet and B's tab)
function ConfigBody({
  cfg,
  set
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Modo de jogo"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, MODES.map(m => /*#__PURE__*/React.createElement(ModeCard, {
    key: m.id,
    mode: m,
    on: cfg.mode === m.id,
    onClick: () => set({
      mode: m.id
    })
  })))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Conte\xFAdo"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, CONTENT.map(c => /*#__PURE__*/React.createElement(Chip, {
    key: c.id,
    on: cfg.content === c.id,
    onClick: () => set({
      content: c.id
    })
  }, c.name)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Regra de vit\xF3ria"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 9
    }
  }, RULES.map(r => /*#__PURE__*/React.createElement(Chip, {
    key: r.id,
    on: cfg.rule === r.id,
    onClick: () => set({
      rule: r.id
    })
  }, r.name)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '11px 14px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15,
      color: 'var(--ink)'
    }
  }, "Impostores"), /*#__PURE__*/React.createElement(Stepper, {
    value: cfg.impostors,
    set: v => set({
      impostors: v
    })
  })));
}
function useConfig() {
  const [cfg, setCfg] = React.useState({
    mode: 'word-hint',
    rule: 'A',
    content: 'lib',
    impostors: 1
  });
  const set = patch => setCfg(c => ({
    ...c,
    ...patch
  }));
  return [cfg, set];
}

// ════════════════════════════════════════════════════════════
// OPTION A — Bottom sheet
// ════════════════════════════════════════════════════════════
function OptionA() {
  const [cfg, set] = useConfig();
  const [open, setOpen] = React.useState(false);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(StatusBar, null), /*#__PURE__*/React.createElement(HeaderBand, null), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      padding: 18
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, {
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 12,
        color: 'var(--ink-soft)'
      }
    }, PLAYERS.length, " na sala")
  }, "Jogadores"), /*#__PURE__*/React.createElement(RosterStrip, {
    players: PLAYERS
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, null, "Partida"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setOpen(true),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 18,
      boxShadow: '4px 4px 0 var(--ink)',
      padding: 15
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 44,
      height: 44,
      borderRadius: 13,
      border: '2.5px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "settings-2",
    size: 21,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 17,
      color: 'var(--ink)'
    }
  }, "Configurar partida"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 5,
      marginTop: 7
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, modeName(cfg.mode)), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, ruleName(cfg.rule)), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, cfg.impostors, " impostor", cfg.impostors > 1 ? 'es' : ''))), /*#__PURE__*/React.createElement(Ico, {
    name: "chevron-right",
    size: 20,
    color: "var(--ink-soft)"
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--font-body)',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '10px 4px 0',
      lineHeight: 1.4
    }
  }, "S\xF3 o host v\xEA este bot\xE3o. As regras abrem numa folha por cima \u2014 o lobby fica curtinho."))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => {}
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  }))), /*#__PURE__*/React.createElement(Sheet, {
    open: open,
    onClose: () => setOpen(false),
    title: "Configurar partida"
  }, /*#__PURE__*/React.createElement(ConfigBody, {
    cfg: cfg,
    set: set
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    onClick: () => setOpen(false)
  }, "Pronto"))));
}

// ════════════════════════════════════════════════════════════
// OPTION B — Segmented tabs
// ════════════════════════════════════════════════════════════
function OptionB() {
  const [cfg, set] = useConfig();
  const [tab, setTab] = React.useState('players');
  const seg = (id, label) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setTab(id),
    style: {
      flex: 1,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 14.5,
      cursor: 'pointer',
      padding: '9px 0',
      borderRadius: 11,
      border: 'none',
      background: tab === id ? 'var(--ink)' : 'transparent',
      color: tab === id ? 'var(--paper)' : 'var(--ink-soft)',
      transition: 'all .14s'
    }
  }, label);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(StatusBar, null), /*#__PURE__*/React.createElement(HeaderBand, null), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 18px 0',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4,
      padding: 4,
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, seg('players', `Jogadores · ${PLAYERS.length}`), seg('match', 'Partida'))), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      padding: 18
    }
  }, tab === 'players' ? /*#__PURE__*/React.createElement(RosterList, {
    players: PLAYERS
  }) : /*#__PURE__*/React.createElement(ConfigBody, {
    cfg: cfg,
    set: set
  })), /*#__PURE__*/React.createElement(Footer, null, tab === 'players' ? /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    fullWidth: true,
    size: "lg",
    onClick: () => setTab('match')
  }, "Ajustar partida ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  })) : /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg"
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  }))));
}

// ════════════════════════════════════════════════════════════
// OPTION C — Settings rows + focused pickers
// ════════════════════════════════════════════════════════════
function SettingRow({
  icon,
  label,
  value,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 13,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 15,
      boxShadow: '2px 2px 0 var(--ink)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper-2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: icon,
    size: 17,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15.5,
      color: 'var(--ink)'
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 14,
      color: 'var(--ink-soft)',
      maxWidth: 120,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, value), /*#__PURE__*/React.createElement(Ico, {
    name: "chevron-right",
    size: 18,
    color: "var(--ink-soft)"
  })));
}
function PickerRow({
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: on ? 'var(--marigold)' : 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: on ? '3px 3px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: on ? 'none' : 'translate(1px,1px)',
      padding: 13,
      transition: 'all .12s'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16,
      color: 'var(--ink)'
    }
  }, name), desc && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 2,
      lineHeight: 1.35
    }
  }, desc)), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 24,
      height: 24,
      borderRadius: 99,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, on && /*#__PURE__*/React.createElement(Ico, {
    name: "check",
    size: 13,
    color: "var(--paper)"
  })));
}
function OptionC() {
  const [cfg, set] = useConfig();
  const [picker, setPicker] = React.useState(null); // 'mode' | 'rule' | 'content' | 'impostors'

  const pickers = {
    mode: {
      title: 'Modo de jogo',
      items: MODES.map(m => ({
        id: m.id,
        name: m.name,
        desc: m.desc
      })),
      val: cfg.mode,
      key: 'mode'
    },
    rule: {
      title: 'Regra de vitória',
      items: RULES.map(r => ({
        id: r.id,
        name: r.name,
        desc: r.desc
      })),
      val: cfg.rule,
      key: 'rule'
    },
    content: {
      title: 'Conteúdo',
      items: CONTENT.map(c => ({
        id: c.id,
        name: c.name,
        desc: c.id === 'lib' ? 'Sorteado da biblioteca do app.' : 'O host digita palavra e dica.'
      })),
      val: cfg.content,
      key: 'content'
    }
  };
  const cur = picker && picker !== 'impostors' ? pickers[picker] : null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(StatusBar, null), /*#__PURE__*/React.createElement(HeaderBand, null), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      padding: 18
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, {
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 12,
        color: 'var(--ink-soft)'
      }
    }, PLAYERS.length, " na sala")
  }, "Jogadores"), /*#__PURE__*/React.createElement(RosterStrip, {
    players: PLAYERS
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, null, "Configura\xE7\xE3o do host"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(SettingRow, {
    icon: "lightbulb",
    label: "Modo",
    value: modeName(cfg.mode),
    onClick: () => setPicker('mode')
  }), /*#__PURE__*/React.createElement(SettingRow, {
    icon: "venetian-mask",
    label: "Regra",
    value: ruleName(cfg.rule),
    onClick: () => setPicker('rule')
  }), /*#__PURE__*/React.createElement(SettingRow, {
    icon: "link",
    label: "Conte\xFAdo",
    value: contentName(cfg.content),
    onClick: () => setPicker('content')
  }), /*#__PURE__*/React.createElement(SettingRow, {
    icon: "users",
    label: "Impostores",
    value: String(cfg.impostors),
    onClick: () => setPicker('impostors')
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--font-body)',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '10px 4px 0',
      lineHeight: 1.4
    }
  }, "Cada ajuste abre um picker focado. Novos modos/regras viram s\xF3 mais uma op\xE7\xE3o \u2014 a altura nunca muda."))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg"
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  }))), /*#__PURE__*/React.createElement(Sheet, {
    open: !!cur,
    onClose: () => setPicker(null),
    title: cur ? cur.title : '',
    maxHeight: "72%"
  }, cur && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, cur.items.map(it => /*#__PURE__*/React.createElement(PickerRow, {
    key: it.id,
    name: it.name,
    desc: it.desc,
    on: cur.val === it.id,
    onClick: () => {
      set({
        [cur.key]: it.id
      });
      setPicker(null);
    }
  })))), /*#__PURE__*/React.createElement(Sheet, {
    open: picker === 'impostors',
    onClose: () => setPicker(null),
    title: "Impostores",
    maxHeight: "44%"
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--font-body)',
      fontSize: 14,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 16px',
      lineHeight: 1.4
    }
  }, "Quantos impostores nesta partida? (m\xE1x. depende do n\xBA de jogadores)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '14px 16px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--ink)'
    }
  }, cfg.impostors), /*#__PURE__*/React.createElement(Stepper, {
    value: cfg.impostors,
    set: v => set({
      impostors: v
    })
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    onClick: () => setPicker(null)
  }, "Pronto"))));
}

// ── mount ────────────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('rootA')).render(/*#__PURE__*/React.createElement(OptionA, null));
ReactDOM.createRoot(document.getElementById('rootB')).render(/*#__PURE__*/React.createElement(OptionB, null));
ReactDOM.createRoot(document.getElementById('rootC')).render(/*#__PURE__*/React.createElement(OptionC, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "lobby-explorations/lobby-explorations.jsx", error: String((e && e.message) || e) }); }

// modo-quem-conhece/modo-quem-conhece.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem te Conhece Melhor" — telas (protótipo festa)
// Componentes inline (Ico, Button, Badge, Avatar) + 8 telas do fluxo:
// Lobby · Meu time · P1 colega · P2 time · P3 alvo · Espera · Revelação · Placar.
// Carregado pelo modo-quem-conhece.html via <script type="text/babel" src>.
// Em produção (Next.js + TS), troque pelos componentes de components/ui/*.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({
  name,
  size = 20,
  color = 'var(--ink)',
  style
}) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  });
}
const PCOLOR = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};
function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  onClick,
  style
}) {
  const [p, setP] = React.useState(false);
  const pads = {
      sm: '8px 16px',
      md: '13px 22px',
      lg: '16px 26px'
    },
    fs = {
      sm: 14,
      md: 16,
      lg: 18
    };
  const skins = {
    primary: {
      background: 'var(--ink)',
      color: 'var(--paper)'
    },
    accent: {
      background: 'var(--tomato)',
      color: 'var(--ink)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    secondary: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    }
  };
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    onClick: onClick,
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    onMouseLeave: () => setP(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: full ? '100%' : 'auto',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      boxShadow: p ? '1px 1px 0 var(--ink)' : '4px 4px 0 var(--ink)',
      transform: p ? 'translate(2px,2px)' : 'none',
      transition: 'transform .12s, box-shadow .12s',
      padding: pads[size],
      fontSize: fs[size],
      ...skins[variant],
      ...style
    }
  }, children);
}
function Badge({
  children,
  tone = 'gold',
  icon = null,
  style
}) {
  const tones = {
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    neutral: {
      background: 'var(--paper-3)',
      color: 'var(--ink)'
    },
    paper: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    tomato: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    indigo: {
      background: 'var(--indigo)',
      color: 'var(--paper)'
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 8,
      border: '2px solid var(--ink)',
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...tones[tone],
      ...style
    }
  }, icon, children);
}
function Avatar({
  nick = '?',
  color = 'tomato',
  size = 44,
  shadow = true,
  connected = null,
  tilt = 0,
  ring = false,
  dim = false
}) {
  const init = (nick || '?').slice(0, 1).toUpperCase(),
    hex = PCOLOR[color] || color;
  const dot = Math.max(11, Math.round(size * 0.3)),
    sh = Math.max(2, Math.round(size * 0.07));
  return /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'inline-block',
      flexShrink: 0,
      width: size,
      height: size,
      transform: tilt ? `rotate(${tilt}deg)` : 'none',
      opacity: dim ? 0.4 : 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      boxSizing: 'border-box',
      background: hex,
      color: 'var(--ink)',
      border: ring ? '3.5px solid var(--ink)' : '2.5px solid var(--ink)',
      borderRadius: Math.round(size * 0.32),
      boxShadow: shadow ? `${sh}px ${sh}px 0 var(--ink)` : 'none',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: Math.round(size * 0.42),
      letterSpacing: '-0.02em'
    }
  }, init), connected !== null && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: dot,
      height: dot,
      borderRadius: 9999,
      background: connected ? 'var(--teal)' : 'var(--paper-3)',
      border: '2px solid var(--ink)'
    }
  }));
}

// ── dados de exemplo ──
const TEAM_A = {
  id: 'A',
  name: 'Os Titãs',
  color: 'indigo',
  members: [{
    id: 'bia',
    nick: 'Bia',
    color: 'indigo',
    isMe: true
  }, {
    id: 'leo',
    nick: 'Léo',
    color: 'tomato'
  }, {
    id: 'ana',
    nick: 'Ana',
    color: 'teal'
  }]
};
const TEAM_B = {
  id: 'B',
  name: 'Fominhas',
  color: 'tomato',
  members: [{
    id: 'rafa',
    nick: 'Rafa',
    color: 'marigold'
  }, {
    id: 'tom',
    nick: 'Tom',
    color: 'sky'
  }, {
    id: 'mel',
    nick: 'Mel',
    color: 'magenta'
  }]
};
const ME = TEAM_A.members[0];

// mini scoreboard no topo das telas de jogo
function ScoreHeader({
  round,
  total,
  tag,
  tagTone = 'gold',
  scoreA,
  scoreB
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--indigo)',
      borderBottom: '2.5px solid var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Rodada ", round, " de ", total), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 20,
      color: 'var(--paper)',
      lineHeight: 1.05,
      marginTop: 1
    }
  }, "Quem te conhece melhor")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement(ScorePill, {
    name: "Tit\xE3s",
    v: scoreA
  }), /*#__PURE__*/React.createElement(ScorePill, {
    name: "Fominhas",
    v: scoreB
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      padding: '10px 0 0'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: tagTone
  }, tag)));
}
function ScorePill({
  name,
  v
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      background: 'var(--paper)',
      border: '2px solid var(--ink)',
      borderRadius: 9,
      padding: '3px 8px',
      minWidth: 44
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, v), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 8.5,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      color: 'var(--ink-soft)'
    }
  }, name));
}
function Footer({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)',
      background: 'var(--paper)'
    }
  }, children);
}
function QPrompt({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 27,
      letterSpacing: '-0.03em',
      lineHeight: 1.08,
      color: 'var(--ink)',
      textAlign: 'center'
    }
  }, children);
}

// ════════ 1. LOBBY (config do modo) ════════
function ScreenLobby({
  go
}) {
  const [teams, setTeams] = React.useState(2);
  const [variant, setVariant] = React.useState('mamao');
  const [rounds, setRounds] = React.useState(5);
  const need = teams * 3,
    have = 6,
    ok = have === need;
  const stepBtn = {
    width: 34,
    height: 34,
    borderRadius: 10,
    border: '2.5px solid var(--ink)',
    background: 'var(--paper)',
    boxShadow: '2px 2px 0 var(--ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--indigo)',
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Sala XK4P"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, "Configurar modo")), /*#__PURE__*/React.createElement(Badge, {
    tone: "paper"
  }, "Novo")), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: 15
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 42,
      height: 42,
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '2px 2px 0 var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "users-round",
    size: 21
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, "Quem te Conhece Melhor"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 1
    }
  }, "Times fixos de 3 \xB7 julgamento autom\xE1tico")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Times")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '11px 14px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15,
      color: 'var(--ink)'
    }
  }, "Quantos times"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      marginTop: 1
    }
  }, teams, " \xD7 3 = ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: ok ? 'var(--teal)' : 'var(--tomato)'
    }
  }, need, " jogadores"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setTeams(Math.max(2, teams - 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "minus",
    size: 15
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      minWidth: 14,
      textAlign: 'center'
    }
  }, teams), /*#__PURE__*/React.createElement("button", {
    onClick: () => setTeams(Math.min(4, teams + 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "plus",
    size: 15
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 10,
      padding: '9px 12px',
      borderRadius: 11,
      border: `2px solid ${ok ? 'var(--teal)' : 'var(--tomato)'}`,
      background: ok ? 'rgba(30,143,118,0.1)' : 'rgba(225,75,51,0.1)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: ok ? 'circle-check-big' : 'triangle-alert',
    size: 16,
    color: ok ? 'var(--teal)' : 'var(--tomato)'
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: ok ? 'var(--teal)' : 'var(--tomato)'
    }
  }, ok ? 'Números batem — pronto pra iniciar' : `Faltam ${Math.abs(need - have)} jogadores pra formar ${teams} times`))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Pontua\xE7\xE3o")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(VariantRow, {
    name: "Mam\xE3o com a\xE7\xFAcar",
    desc: "2 de 3 acertam \u2192 5 pts \xB7 os 3 \u2192 10 pts",
    on: variant === 'mamao',
    onClick: () => setVariant('mamao')
  }), /*#__PURE__*/React.createElement(VariantRow, {
    name: "Melhores amigos",
    desc: "S\xF3 pontua (10 pts) se os 3 baterem",
    on: variant === 'amigos',
    onClick: () => setVariant('amigos')
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Rodadas")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '11px 14px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15
    }
  }, "N\xBA de rodadas"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setRounds(Math.max(3, rounds - 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "minus",
    size: 15
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      minWidth: 14,
      textAlign: 'center'
    }
  }, rounds), /*#__PURE__*/React.createElement("button", {
    onClick: () => setRounds(Math.min(12, rounds + 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "plus",
    size: 15
  })))))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    disabled: !ok,
    onClick: () => go('team')
  }, ok ? /*#__PURE__*/React.createElement(React.Fragment, null, "Iniciar jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  })) : 'Aguardando jogadores')));
}
function VariantRow({
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      background: on ? 'var(--marigold)' : 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: on ? '3px 3px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: on ? 'none' : 'translate(1px,1px)',
      padding: 13,
      transition: 'all .12s'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16
    }
  }, name), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 2
    }
  }, desc)), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 24,
      height: 24,
      borderRadius: 99,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, on && /*#__PURE__*/React.createElement(Ico, {
    name: "check",
    size: 13,
    color: "var(--paper)"
  })));
}

// ════════ 2. MEU TIME ════════
function ScreenTeam({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 22px',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "indigo"
  }, "Seu time"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 40,
      letterSpacing: '-0.035em',
      color: 'var(--ink)',
      margin: '14px 0 4px',
      lineHeight: 1
    }
  }, "Os Tit\xE3s"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 26px',
      maxWidth: 280,
      lineHeight: 1.4
    }
  }, "Voc\xEAs respondem juntos. Quanto mais parecido pensarem, mais pontos."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14,
      justifyContent: 'center'
    }
  }, TEAM_A.members.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: m.id,
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: m.nick,
    color: m.color,
    size: 78,
    tilt: i === 1 ? 0 : i ? 6 : -6,
    ring: m.isMe
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16,
      color: 'var(--ink)',
      marginTop: 10
    }
  }, m.nick), m.isMe && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--ink-soft)',
      fontWeight: 600
    }
  }, "voc\xEA")))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 30,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 12,
      padding: '10px 14px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "swords",
    size: 16,
    color: "var(--ink)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13.5,
      fontWeight: 600,
      color: 'var(--ink)'
    }
  }, "Enfrentam ", /*#__PURE__*/React.createElement("strong", null, "Fominhas"), " \xB7 5 rodadas"))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => go('q1')
  }, "Bora! ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18
  }))));
}

// ════════ 3. PERGUNTA TIPO 1 — sobre um colega ════════
function ScreenQ1({
  go
}) {
  const [pick, setPick] = React.useState(null);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ScoreHeader, {
    round: 1,
    total: 5,
    tag: "Sobre um colega",
    tagTone: "gold",
    scoreA: 0,
    scoreB: 0
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '18px'
    }
  }, /*#__PURE__*/React.createElement(QPrompt, null, "Quem do time \xE9 o mais", /*#__PURE__*/React.createElement("br", null), "inteligente?"), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      margin: '12px 0 20px'
    }
  }, "Escolha um do seu time. Pontua se o time convergir."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 12
    }
  }, TEAM_A.members.map((m, i) => {
    const on = pick === m.id;
    return /*#__PURE__*/React.createElement("button", {
      key: m.id,
      type: "button",
      onClick: () => setPick(m.id),
      style: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 11,
        padding: '20px 10px',
        cursor: 'pointer',
        background: on ? PCOLOR[m.color] : 'var(--paper)',
        border: '2.5px solid var(--ink)',
        borderRadius: 18,
        boxShadow: on ? '5px 5px 0 var(--ink)' : '2px 2px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'translate(2px,2px)',
        transition: 'all .12s',
        gridColumn: i === 2 ? '1 / -1' : 'auto'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: m.nick,
      color: m.color,
      size: 56,
      shadow: !on,
      tilt: on ? 0 : i % 2 ? 5 : -5
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 18
      }
    }, m.nick, m.isMe ? ' (você)' : ''));
  }))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    disabled: !pick,
    onClick: () => go('q2')
  }, "Confirmar resposta")));
}

// ════════ 4. PERGUNTA TIPO 2 — sobre o time ════════
function ScreenQ2({
  go
}) {
  const [t, setT] = React.useState('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ScoreHeader, {
    round: 2,
    total: 5,
    tag: "Sobre o time",
    tagTone: "teal",
    scoreA: 10,
    scoreB: 5
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '18px',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement(QPrompt, null, "Que filme o time", /*#__PURE__*/React.createElement("br", null), "assistiria agora?"), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      margin: '12px 0 22px'
    }
  }, "Resposta curta. Combina se o time escrever parecido."), /*#__PURE__*/React.createElement("input", {
    value: t,
    onChange: e => setT(e.target.value),
    placeholder: "Digite sua resposta...",
    maxLength: 40,
    style: {
      width: '100%',
      padding: '15px 16px',
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 17,
      color: 'var(--ink)',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: 'inset 2px 2px 0 rgba(33,27,20,0.06)',
      outline: 'none',
      textAlign: 'center'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginTop: 8,
      fontSize: 12,
      color: 'var(--ink-faint)',
      fontWeight: 600
    }
  }, t.length, "/40"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      background: 'var(--paper-2)',
      border: '2px solid var(--paper-3)',
      borderRadius: 12,
      padding: '11px 13px'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "lightbulb",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      lineHeight: 1.35
    }
  }, "Pensa no que os ", /*#__PURE__*/React.createElement("strong", null, "outros dois"), " escreveriam \u2014 n\xE3o no que voc\xEA quer assistir."))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    disabled: !t.trim(),
    onClick: () => go('q3')
  }, "Confirmar resposta")));
}

// ════════ 5. PERGUNTA TIPO 3 — colega-alvo ════════
function ScreenQ3({
  go
}) {
  const [t, setT] = React.useState('');
  const target = TEAM_A.members[2]; // Ana
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ScoreHeader, {
    round: 3,
    total: 5,
    tag: "Sobre um alvo",
    tagTone: "tomato",
    scoreA: 15,
    scoreB: 15
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '18px',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: target.nick,
    color: target.color,
    size: 72,
    tilt: -4
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      bottom: -8,
      left: '50%',
      transform: 'translateX(-50%)'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "tomato"
  }, "Alvo")))), /*#__PURE__*/React.createElement(QPrompt, {
    style: {
      marginTop: 14
    }
  }, "Se a Ana sumisse agora,", /*#__PURE__*/React.createElement("br", null), "em que lugar estaria?"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      margin: '10px 0 22px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      background: 'var(--paper-2)',
      border: '2px solid var(--paper-3)',
      borderRadius: 99,
      padding: '5px 12px',
      fontSize: 12.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "info",
    size: 14,
    color: "var(--ink-soft)"
  }), " A pr\xF3pria Ana tamb\xE9m responde sobre si")), /*#__PURE__*/React.createElement("input", {
    value: t,
    onChange: e => setT(e.target.value),
    placeholder: "Digite sua resposta...",
    maxLength: 40,
    style: {
      width: '100%',
      padding: '15px 16px',
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 17,
      color: 'var(--ink)',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: 'inset 2px 2px 0 rgba(33,27,20,0.06)',
      outline: 'none',
      textAlign: 'center'
    }
  })), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    disabled: !t.trim(),
    onClick: () => go('wait')
  }, "Confirmar resposta")));
}

// ════════ 6. ESPERA ════════
function ScreenWait({
  go
}) {
  const everyone = [...TEAM_A.members, ...TEAM_B.members];
  const done = {
    bia: true,
    leo: true,
    ana: false,
    rafa: true,
    tom: false,
    mel: true
  };
  const answered = Object.values(done).filter(Boolean).length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ScoreHeader, {
    round: 3,
    total: 5,
    tag: "Sobre um alvo",
    tagTone: "tomato",
    scoreA: 15,
    scoreB: 15
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 66,
      height: 66,
      borderRadius: 18,
      border: '2.5px solid var(--ink)',
      background: 'var(--marigold)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-5deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "check",
    size: 32,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '18px 0 6px'
    }
  }, "Resposta enviada!"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 24px',
      maxWidth: 270,
      lineHeight: 1.4
    }
  }, "Esperando todo mundo responder. A revela\xE7\xE3o come\xE7a quando fechar."), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      maxWidth: 300
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5,
      color: 'var(--ink)'
    }
  }, answered, " de ", everyone.length, " responderam")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center'
    }
  }, everyone.map(m => /*#__PURE__*/React.createElement(Avatar, {
    key: m.id,
    nick: m.nick,
    color: m.color,
    size: 38,
    shadow: false,
    dim: !done[m.id],
    connected: done[m.id] ? true : null
  }))))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('reveal')
  }, "Pular espera (host) ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  }))));
}

// ════════ 7. REVELAÇÃO ENCENADA ════════
function ScreenReveal({
  go
}) {
  const [step, setStep] = React.useState(0); // 0 nada, 1 time A, 2 time B
  const revA = {
    q: 'Sobre a Ana — "que lugar?"',
    answers: [{
      m: TEAM_A.members[0],
      text: 'Livraria'
    }, {
      m: TEAM_A.members[1],
      text: 'Livraria'
    }, {
      m: TEAM_A.members[2],
      text: 'Uma livraria'
    }],
    hit: 3
  };
  const revB = {
    q: 'Sobre o Tom — "que lugar?"',
    answers: [{
      m: TEAM_B.members[0],
      text: 'Academia'
    }, {
      m: TEAM_B.members[1],
      text: 'Praia'
    }, {
      m: TEAM_B.members[2],
      text: 'Academia'
    }],
    hit: 2
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ScoreHeader, {
    round: 3,
    total: 5,
    tag: "Revela\xE7\xE3o",
    tagTone: "indigo",
    scoreA: 15,
    scoreB: 15
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      margin: 0
    }
  }, step === 0 ? 'Time A revela primeiro nesta rodada' : 'Reações liberadas — mostre um por vez')), /*#__PURE__*/React.createElement(RevealTeam, {
    team: TEAM_A,
    data: revA,
    variantMax: 10,
    shown: step >= 1,
    first: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 12
    }
  }), /*#__PURE__*/React.createElement(RevealTeam, {
    team: TEAM_B,
    data: revB,
    variantMax: 10,
    shown: step >= 2
  })), /*#__PURE__*/React.createElement(Footer, null, step === 0 && /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setStep(1)
  }, "Revelar Os Tit\xE3s ", /*#__PURE__*/React.createElement(Ico, {
    name: "eye",
    size: 18
  })), step === 1 && /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setStep(2)
  }, "Revelar Fominhas ", /*#__PURE__*/React.createElement(Ico, {
    name: "eye",
    size: 18
  })), step === 2 && /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    onClick: () => go('score')
  }, "Ver placar ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18
  }))));
}
function RevealTeam({
  team,
  data,
  shown,
  first
}) {
  const pts = data.hit === 3 ? 10 : data.hit === 2 ? 5 : 0;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      border: '2.5px solid var(--ink)',
      borderRadius: 18,
      overflow: 'hidden',
      boxShadow: '4px 4px 0 var(--ink)',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '11px 14px',
      background: team.id === 'A' ? 'var(--indigo)' : 'var(--tomato)',
      borderBottom: shown ? '2.5px solid var(--ink)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex'
    }
  }, team.members.map((m, i) => /*#__PURE__*/React.createElement("span", {
    key: m.id,
    style: {
      marginLeft: i ? -10 : 0
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: m.nick,
    color: m.color,
    size: 30,
    shadow: false
  })))), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 17,
      color: 'var(--paper)'
    }
  }, team.name), first && /*#__PURE__*/React.createElement(Badge, {
    tone: "paper"
  }, "1\xBA")), !shown ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '22px 14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      background: 'var(--paper-2)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "eye-off",
    size: 17,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, "Aguardando revela\xE7\xE3o...")) : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 14px'
    }
  }, data.answers.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '7px 0',
      borderBottom: i < 2 ? '2px dashed var(--paper-3)' : 'none'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: a.m.nick,
    color: a.m.color,
    size: 30,
    shadow: false
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      color: 'var(--ink-soft)',
      width: 46
    }
  }, a.m.nick), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 16,
      fontWeight: 600,
      color: 'var(--ink)'
    }
  }, a.text))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
      padding: '10px 12px',
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      background: pts > 0 ? 'var(--marigold)' : 'var(--paper-2)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13.5,
      color: 'var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: pts > 0 ? 'circle-check-big' : 'circle-x',
    size: 17
  }), " ", data.hit, " de 3 bateram"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      color: 'var(--ink)'
    }
  }, "+", pts))));
}

// ════════ 8. PLACAR ════════
function ScreenScore({
  go
}) {
  const rows = [{
    team: TEAM_A,
    pts: 25,
    lead: true
  }, {
    team: TEAM_B,
    pts: 20
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "indigo"
  }, "Fim de jogo"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 34,
      letterSpacing: '-0.035em',
      color: 'var(--ink)',
      margin: '12px 0 0'
    }
  }, "Os Tit\xE3s venceram!")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, rows.map((r, idx) => /*#__PURE__*/React.createElement("div", {
    key: r.team.id,
    style: {
      border: '2.5px solid var(--ink)',
      borderRadius: 18,
      boxShadow: r.lead ? '5px 5px 0 var(--ink)' : '3px 3px 0 var(--ink)',
      background: r.lead ? 'var(--marigold)' : 'var(--paper)',
      padding: 15
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      color: 'var(--ink)',
      width: 26
    }
  }, idx + 1), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      color: 'var(--ink)'
    }
  }, r.team.name), r.lead && /*#__PURE__*/React.createElement(Ico, {
    name: "crown",
    size: 17,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      marginTop: 7
    }
  }, r.team.members.map((m, i) => /*#__PURE__*/React.createElement("span", {
    key: m.id,
    style: {
      marginLeft: i ? -9 : 0
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: m.nick,
    color: m.color,
    size: 30,
    shadow: false
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'right'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, r.pts), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color: 'var(--ink-soft)'
    }
  }, "pontos")))))), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 20
    }
  }, "Empate \xE9 resultado v\xE1lido \u2014 sem desempate.")), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg",
    onClick: () => go('lobby'),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "rotate-ccw",
    size: 17
  }), " Lobby"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    size: "lg",
    onClick: () => go('team'),
    style: {
      flex: 1
    }
  }, "Revanche ", /*#__PURE__*/React.createElement(Ico, {
    name: "swords",
    size: 17
  })))));
}

// ── app ──
const SCREENS = [['lobby', 'Lobby'], ['team', 'Meu time'], ['q1', 'P1 · Colega'], ['q2', 'P2 · Time'], ['q3', 'P3 · Alvo'], ['wait', 'Espera'], ['reveal', 'Revelação'], ['score', 'Placar']];
function App() {
  const [screen, setScreen] = React.useState('lobby');
  const go = setScreen;
  const map = {
    lobby: ScreenLobby,
    team: ScreenTeam,
    q1: ScreenQ1,
    q2: ScreenQ2,
    q3: ScreenQ3,
    wait: ScreenWait,
    reveal: ScreenReveal,
    score: ScreenScore
  };
  const View = map[screen];
  React.useEffect(() => {
    const flow = document.getElementById('flow');
    flow.innerHTML = '';
    SCREENS.forEach(([id, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.dataset.on = String(screen === id);
      b.onclick = () => setScreen(id);
      flow.appendChild(b);
    });
  }, [screen]);
  return /*#__PURE__*/React.createElement(View, {
    go: go
  });
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "modo-quem-conhece/modo-quem-conhece.jsx", error: String((e && e.message) || e) }); }

// quem-sabe-mais/quem-sabe-mais.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem Sabe Mais?" — telas (protótipo festa)
// Palpite Certo / The Price Is Right: pergunta numérica, mais perto
// sem estourar, moedas acumulam, rodada final com aposta.
// Componentes inline (Ico, Button, Badge, Avatar, Coin) + 8 telas:
// Lobby · Pergunta · Espera · Revelação · Final(palpite) · Aposta
// · Revelação final · Placar. Carregado por quem-sabe-mais.html.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({
  name,
  size = 20,
  color = 'var(--ink)',
  style
}) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  });
}
const PCOLOR = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};
function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  onClick,
  style
}) {
  const [p, setP] = React.useState(false);
  const pads = {
      sm: '8px 16px',
      md: '13px 22px',
      lg: '16px 26px'
    },
    fs = {
      sm: 14,
      md: 16,
      lg: 18
    };
  const skins = {
    primary: {
      background: 'var(--ink)',
      color: 'var(--paper)'
    },
    accent: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    secondary: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    }
  };
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    onClick: onClick,
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    onMouseLeave: () => setP(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: full ? '100%' : 'auto',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      boxShadow: p ? '1px 1px 0 var(--ink)' : '4px 4px 0 var(--ink)',
      transform: p ? 'translate(2px,2px)' : 'none',
      transition: 'transform .12s, box-shadow .12s',
      padding: pads[size],
      fontSize: fs[size],
      ...skins[variant],
      ...style
    }
  }, children);
}
function Badge({
  children,
  tone = 'gold',
  icon = null,
  style
}) {
  const tones = {
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    neutral: {
      background: 'var(--paper-3)',
      color: 'var(--ink)'
    },
    paper: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    tomato: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    indigo: {
      background: 'var(--indigo)',
      color: 'var(--paper)'
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 8,
      border: '2px solid var(--ink)',
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...tones[tone],
      ...style
    }
  }, icon, children);
}
function Avatar({
  nick = '?',
  color = 'tomato',
  size = 44,
  shadow = true,
  connected = null,
  tilt = 0,
  ring = false,
  dim = false
}) {
  const init = (nick || '?').slice(0, 1).toUpperCase(),
    hex = PCOLOR[color] || color;
  const dot = Math.max(11, Math.round(size * 0.3)),
    sh = Math.max(2, Math.round(size * 0.07));
  return /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'inline-block',
      flexShrink: 0,
      width: size,
      height: size,
      transform: tilt ? `rotate(${tilt}deg)` : 'none',
      opacity: dim ? 0.4 : 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      boxSizing: 'border-box',
      background: hex,
      color: 'var(--ink)',
      border: ring ? '3.5px solid var(--ink)' : '2.5px solid var(--ink)',
      borderRadius: Math.round(size * 0.32),
      boxShadow: shadow ? `${sh}px ${sh}px 0 var(--ink)` : 'none',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: Math.round(size * 0.42),
      letterSpacing: '-0.02em'
    }
  }, init), connected !== null && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: dot,
      height: dot,
      borderRadius: 9999,
      background: connected ? 'var(--teal)' : 'var(--paper-3)',
      border: '2px solid var(--ink)'
    }
  }));
}
// moeda — disco marigold com carinha de ficha
function Coin({
  size = 18
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      borderRadius: 9999,
      background: 'var(--marigold)',
      border: `2px solid var(--ink)`,
      flexShrink: 0,
      boxShadow: 'inset 0 0 0 2px var(--paper)',
      boxSizing: 'border-box'
    }
  });
}
function Coins({
  v,
  size = 18,
  big = false
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(Coin, {
    size: size
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: big ? size * 1.15 : size * 0.9,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, v));
}

// ── dados de exemplo — 5 jogadores, host inclui-se ──
const PLAYERS = [{
  id: 'bia',
  nick: 'Bia',
  color: 'indigo',
  isMe: true
}, {
  id: 'leo',
  nick: 'Léo',
  color: 'tomato'
}, {
  id: 'ana',
  nick: 'Ana',
  color: 'teal'
}, {
  id: 'rafa',
  nick: 'Rafa',
  color: 'marigold'
}, {
  id: 'mel',
  nick: 'Mel',
  color: 'magenta'
}];
const byId = id => PLAYERS.find(p => p.id === id);

// ── header do modo (barra marigold + saldo de moedas do jogador) ──
function ModeHeader({
  round,
  total,
  myCoins,
  tag,
  tagTone = 'indigo'
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--marigold)',
      borderBottom: '2.5px solid var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--ink)',
      opacity: 0.72
    }
  }, "Rodada ", round, " de ", total), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 20,
      color: 'var(--ink)',
      lineHeight: 1.05,
      marginTop: 1
    }
  }, "Quem sabe mais?")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 11,
      padding: '6px 11px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Coin, {
    size: 16
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, myCoins))), tag && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      padding: '10px 0 0'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: tagTone
  }, tag)));
}
function Footer({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)',
      background: 'var(--paper)'
    }
  }, children);
}
function RuleChip() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      background: 'var(--paper-2)',
      border: '2px solid var(--paper-3)',
      borderRadius: 99,
      padding: '6px 13px'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "trending-up",
    size: 14,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, "Mais perto ", /*#__PURE__*/React.createElement("strong", null, "sem estourar")));
}

// ── teclado numérico tátil ──
function Keypad({
  value,
  onChange,
  unit
}) {
  const press = k => {
    if (k === 'del') return onChange(value.slice(0, -1));
    if (value.length >= 6) return;
    if (k === '0' && value === '') return;
    onChange(value + k);
  };
  const key = {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 24,
    color: 'var(--ink)',
    background: 'var(--paper)',
    border: '2.5px solid var(--ink)',
    borderRadius: 14,
    boxShadow: '3px 3px 0 var(--ink)',
    height: 54,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    userSelect: 'none'
  };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: 10,
      minHeight: 74,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 64,
      letterSpacing: '-0.04em',
      color: value ? 'var(--ink)' : 'var(--ink-faint)',
      lineHeight: 0.9
    }
  }, value || '—'), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 20,
      color: 'var(--ink-soft)',
      paddingBottom: 8
    }
  }, unit)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 9
    }
  }, keys.map(k => k === 'ok' ? /*#__PURE__*/React.createElement("span", {
    key: k,
    style: {
      ...key,
      background: 'var(--paper-2)',
      color: 'var(--ink-faint)',
      fontSize: 13,
      letterSpacing: '0.06em'
    },
    onClick: () => {}
  }) : /*#__PURE__*/React.createElement("button", {
    key: k,
    type: "button",
    onClick: () => press(k),
    style: {
      ...key,
      ...(k === 'del' ? {
        background: 'var(--paper-2)'
      } : {})
    }
  }, k === 'del' ? /*#__PURE__*/React.createElement(Ico, {
    name: "delete",
    size: 22
  }) : k))));
}

// ════════ 1. LOBBY (config do modo) ════════
function ScreenLobby({
  go
}) {
  const [rounds, setRounds] = React.useState(6);
  const stepBtn = {
    width: 38,
    height: 38,
    borderRadius: 11,
    border: '2.5px solid var(--ink)',
    background: 'var(--paper)',
    boxShadow: '2px 2px 0 var(--ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--marigold)',
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--ink)',
      opacity: 0.72
    }
  }, "Sala XK4P"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, "Configurar modo")), /*#__PURE__*/React.createElement(Badge, {
    tone: "paper"
  }, "Novo")), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: 15
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 44,
      height: 44,
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '2px 2px 0 var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "coins",
    size: 22
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      color: 'var(--ink)'
    }
  }, "Quem Sabe Mais?"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 1
    }
  }, "Palpite num\xE9rico \xB7 mais perto sem estourar")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Rodadas")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      padding: '12px 15px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15,
      color: 'var(--ink)'
    }
  }, "N\xBA de perguntas"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      marginTop: 1
    }
  }, "A \xFAltima \xE9 a rodada de aposta")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setRounds(Math.max(3, rounds - 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "minus",
    size: 16
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 20,
      minWidth: 16,
      textAlign: 'center'
    }
  }, rounds), /*#__PURE__*/React.createElement("button", {
    onClick: () => setRounds(Math.min(12, rounds + 1)),
    style: stepBtn
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "plus",
    size: 16
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 10,
      padding: '9px 12px',
      borderRadius: 11,
      border: '2px solid var(--paper-3)',
      background: 'var(--paper-2)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "library",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, "Perguntas sorteadas da biblioteca, sem repetir"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 11,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Na sala"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      fontWeight: 700,
      color: 'var(--ink-soft)',
      fontFamily: 'var(--font-display)'
    }
  }, PLAYERS.length, " jogadores")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 11,
      flexWrap: 'wrap'
    }
  }, PLAYERS.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: m.id,
    style: {
      textAlign: 'center',
      width: 56
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: m.nick,
    color: m.color,
    size: 52,
    tilt: i % 2 ? 4 : -4,
    ring: m.isMe,
    connected: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5,
      color: 'var(--ink)',
      marginTop: 8
    }
  }, m.nick)))))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => go('ask')
  }, "Iniciar jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 18
  }))));
}

// ════════ 2. PERGUNTA (rodada normal) ════════
function ScreenAsk({
  go
}) {
  const [v, setV] = React.useState('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 2,
    total: 6,
    myCoins: 7,
    tag: "Palpite",
    tagTone: "indigo"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px 18px 8px',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '-0.03em',
      lineHeight: 1.1,
      color: 'var(--ink)',
      textAlign: 'center'
    }
  }, "Qual a altura do Cristiano Ronaldo, em cm?"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      margin: '14px 0 4px'
    }
  }, /*#__PURE__*/React.createElement(RuleChip, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Keypad, {
    value: v,
    onChange: setV,
    unit: "cm"
  }))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    disabled: !v,
    onClick: () => go('wait')
  }, "Travar palpite")));
}

// ════════ 3. ESPERA ════════
function ScreenWait({
  go
}) {
  const done = {
    bia: true,
    leo: true,
    ana: false,
    rafa: true,
    mel: false
  };
  const answered = Object.values(done).filter(Boolean).length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 2,
    total: 6,
    myCoins: 7,
    tag: "Palpite",
    tagTone: "indigo"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 66,
      height: 66,
      borderRadius: 18,
      border: '2.5px solid var(--ink)',
      background: 'var(--marigold)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-5deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "lock",
    size: 30,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '18px 0 6px'
    }
  }, "Palpite travado!"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 24px',
      maxWidth: 270,
      lineHeight: 1.4
    }
  }, "Seu palpite: ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--ink)'
    }
  }, "180 cm"), ". A revela\xE7\xE3o come\xE7a quando todos travarem."), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      maxWidth: 300
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5,
      color: 'var(--ink)'
    }
  }, answered, " de ", PLAYERS.length, " responderam")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9,
      justifyContent: 'center'
    }
  }, PLAYERS.map(m => /*#__PURE__*/React.createElement(Avatar, {
    key: m.id,
    nick: m.nick,
    color: m.color,
    size: 40,
    shadow: false,
    dim: !done[m.id],
    connected: done[m.id] ? true : null
  }))))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('reveal')
  }, "Pular quem faltou (host) ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  }))));
}

// ════════ 4. REVELAÇÃO ENCENADA ════════
const REVEAL = [{
  id: 'leo',
  guess: 185,
  place: 1,
  coins: 5
}, {
  id: 'bia',
  guess: 180,
  place: 2,
  coins: 3
}, {
  id: 'ana',
  guess: 175,
  place: 3,
  coins: 2
}, {
  id: 'rafa',
  guess: 190,
  bust: true,
  coins: 0
}, {
  id: 'mel',
  guess: 200,
  bust: true,
  coins: 0
}];
const ANSWER = 187;
function ScreenReveal({
  go
}) {
  const [n, setN] = React.useState(0); // quantos cards revelados
  const done = n >= REVEAL.length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 2,
    total: 6,
    myCoins: 7,
    tag: "Revela\xE7\xE3o",
    tagTone: "tomato"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '14px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--ink)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      padding: '12px 16px',
      boxShadow: '4px 4px 0 var(--ink)',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--marigold)'
    }
  }, "Resposta certa"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 28,
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, ANSWER, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--paper-3)'
    }
  }, "cm"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, REVEAL.map((r, i) => {
    const m = byId(r.id),
      shown = i < n;
    if (!shown) return /*#__PURE__*/React.createElement("div", {
      key: r.id,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '13px 14px',
        border: '2.5px solid var(--ink)',
        borderRadius: 14,
        background: 'var(--paper-2)'
      }
    }, /*#__PURE__*/React.createElement(Ico, {
      name: "eye-off",
      size: 18,
      color: "var(--ink-faint)"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13.5,
        fontWeight: 600,
        color: 'var(--ink-faint)'
      }
    }, "Aguardando revela\xE7\xE3o..."));
    const bg = r.bust ? 'var(--paper)' : r.place === 1 ? 'var(--marigold)' : 'var(--paper)';
    return /*#__PURE__*/React.createElement("div", {
      key: r.id,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '11px 13px',
        border: '2.5px solid var(--ink)',
        borderRadius: 14,
        background: bg,
        boxShadow: r.place === 1 ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: m.nick,
      color: m.color,
      size: 40,
      shadow: false,
      tilt: r.place === 1 ? -4 : 0
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 7
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 16,
        color: 'var(--ink)'
      }
    }, m.nick, m.isMe ? ' (você)' : ''), r.place === 1 && /*#__PURE__*/React.createElement(Badge, {
      tone: "paper",
      style: {
        padding: '1px 6px'
      }
    }, "1\xBA")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginTop: 3
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 19,
        color: 'var(--ink)'
      }
    }, r.guess), r.bust ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 11.5,
        fontWeight: 700,
        fontFamily: 'var(--font-display)',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'var(--tomato)'
      }
    }, /*#__PURE__*/React.createElement(Ico, {
      name: "triangle-alert",
      size: 13,
      color: "var(--tomato)"
    }), " Estourou") : /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        fontWeight: 600,
        color: 'var(--ink-soft)'
      }
    }, "a ", ANSWER - r.guess, " de dist\xE2ncia"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        opacity: r.coins ? 1 : 0.4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 20,
        color: 'var(--ink)'
      }
    }, "+", r.coins), /*#__PURE__*/React.createElement(Coin, {
      size: 17
    })));
  }))), /*#__PURE__*/React.createElement(Footer, null, !done ? /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setN(n + 1)
  }, "Revelar ", byId(REVEAL[n].id).nick, " ", /*#__PURE__*/React.createElement(Ico, {
    name: "eye",
    size: 18
  })) : /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    onClick: () => go('finalAsk')
  }, "Pr\xF3xima rodada ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18
  }))));
}

// ════════ 5. RODADA FINAL — PALPITE ════════
function ScreenFinalAsk({
  go
}) {
  const [v, setV] = React.useState('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 6,
    total: 6,
    myCoins: 22,
    tag: "Rodada final",
    tagTone: "tomato"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '12px 18px 8px',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      background: 'var(--tomato)',
      color: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 99,
      padding: '6px 14px',
      boxShadow: '3px 3px 0 var(--ink)',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "flame",
    size: 15,
    color: "var(--paper)"
  }), " \xDAltima pergunta \u2014 depois tem aposta")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '-0.03em',
      lineHeight: 1.1,
      color: 'var(--ink)',
      textAlign: 'center'
    }
  }, "Quantos ossos tem o corpo humano adulto?"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      margin: '12px 0 4px'
    }
  }, /*#__PURE__*/React.createElement(RuleChip, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Keypad, {
    value: v,
    onChange: setV
  }))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    disabled: !v,
    onClick: () => go('bet')
  }, "Travar e apostar ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18
  }))));
}

// ════════ 6. FASE DE APOSTA ════════
function ScreenBet({
  go
}) {
  const MY = 22;
  const [pick, setPick] = React.useState('ana');
  const [amt, setAmt] = React.useState(10);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 6,
    total: 6,
    myCoins: MY,
    tag: "Aposta",
    tagTone: "tomato"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '14px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem vence a final?"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      margin: '4px 0 0'
    }
  }, "Palpites travados e ocultos. Aposta em qualquer um \u2014 at\xE9 em voc\xEA.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10,
      marginBottom: 20
    }
  }, PLAYERS.map((m, i) => {
    const on = pick === m.id;
    return /*#__PURE__*/React.createElement("button", {
      key: m.id,
      type: "button",
      onClick: () => setPick(m.id),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        padding: '10px 11px',
        cursor: 'pointer',
        textAlign: 'left',
        background: on ? PCOLOR[m.color] : 'var(--paper)',
        border: '2.5px solid var(--ink)',
        borderRadius: 14,
        boxShadow: on ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'none',
        transition: 'all .12s',
        gridColumn: i === 4 ? '1 / -1' : 'auto'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: m.nick,
      color: m.color,
      size: 36,
      shadow: false
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 15.5,
        color: 'var(--ink)'
      }
    }, m.nick, m.isMe ? ' (você)' : ''));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 9
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Quanto arriscar")), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: '16px 15px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(Coin, {
    size: 26
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 40,
      color: 'var(--ink)',
      lineHeight: 1
    }
  }, amt)), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: 0,
    max: MY,
    value: amt,
    onChange: e => setAmt(+e.target.value),
    style: {
      width: '100%',
      accentColor: 'var(--tomato)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: 6,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11.5,
      color: 'var(--ink-soft)'
    }
  }, /*#__PURE__*/React.createElement("span", null, "0"), /*#__PURE__*/React.createElement("span", null, "tenho ", MY)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 13
    }
  }, [0, Math.round(MY / 2), MY].map((q, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    type: "button",
    onClick: () => setAmt(q),
    style: {
      flex: 1,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5,
      padding: '8px 0',
      borderRadius: 10,
      border: '2px solid var(--ink)',
      background: amt === q ? 'var(--ink)' : 'var(--paper)',
      color: amt === q ? 'var(--paper)' : 'var(--ink)',
      cursor: 'pointer'
    }
  }, i === 0 ? 'Nada' : i === 2 ? 'Tudo' : 'Metade')))), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      marginTop: 14,
      lineHeight: 1.4
    }
  }, "Acertou quem vence \u2192 ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--teal)'
    }
  }, "dobra a aposta"), ". Errou \u2192 ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--tomato)'
    }
  }, "perde tudo que arriscou"), ".")), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => go('finalReveal')
  }, "Confirmar aposta em ", byId(pick).nick)));
}

// ════════ 7. REVELAÇÃO FINAL (rodada + apostas) ════════
const FINAL_ANSWER = 206;
const FINAL_WINNER = 'ana';
const BETS = [{
  by: 'bia',
  on: 'ana',
  amt: 10,
  win: true
}, {
  by: 'leo',
  on: 'leo',
  amt: 8,
  win: false
}, {
  by: 'ana',
  on: 'ana',
  amt: 15,
  win: true
}, {
  by: 'rafa',
  on: 'bia',
  amt: 5,
  win: false
}, {
  by: 'mel',
  on: 'ana',
  amt: 6,
  win: true
}];
function ScreenFinalReveal({
  go
}) {
  const w = byId(FINAL_WINNER);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(ModeHeader, {
    round: 6,
    total: 6,
    myCoins: 22,
    tag: "Revela\xE7\xE3o final",
    tagTone: "tomato"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '14px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: 'var(--teal)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      padding: '13px 15px',
      boxShadow: '4px 4px 0 var(--ink)',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: w.nick,
    color: w.color,
    size: 44,
    shadow: false,
    tilt: -4
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Venceu a final"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 20,
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, w.nick, " \u2014 palpitou 204")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'right',
      color: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 24,
      lineHeight: 1
    }
  }, FINAL_ANSWER), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      opacity: 0.8
    }
  }, "resposta"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 9,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Apostas")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, BETS.map((b, i) => {
    const by = byId(b.by),
      on = byId(b.on);
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 13px',
        border: '2.5px solid var(--ink)',
        borderRadius: 14,
        background: b.win ? 'var(--paper)' : 'var(--paper-2)',
        boxShadow: '2px 2px 0 var(--ink)'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: by.nick,
      color: by.color,
      size: 34,
      shadow: false
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 14.5,
        color: 'var(--ink)'
      }
    }, by.nick, by.isMe ? ' (você)' : ''), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 12,
        fontWeight: 600,
        color: 'var(--ink-soft)',
        marginTop: 1
      }
    }, /*#__PURE__*/React.createElement("span", null, "apostou ", b.amt), /*#__PURE__*/React.createElement(Coin, {
      size: 12
    }), /*#__PURE__*/React.createElement("span", null, "em ", /*#__PURE__*/React.createElement("strong", {
      style: {
        color: 'var(--ink)'
      }
    }, b.by === b.on ? 'si' : on.nick)))), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: 'right'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 18,
        color: b.win ? 'var(--teal)' : 'var(--tomato)',
        lineHeight: 1
      }
    }, b.win ? `+${b.amt}` : `−${b.amt}`), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        fontSize: 10,
        fontWeight: 700,
        fontFamily: 'var(--font-display)',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        color: b.win ? 'var(--teal)' : 'var(--tomato)'
      }
    }, /*#__PURE__*/React.createElement(Ico, {
      name: b.win ? 'check' : 'x',
      size: 12,
      color: b.win ? 'var(--teal)' : 'var(--tomato)'
    }), b.win ? 'dobrou' : 'perdeu')));
  }))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    size: "lg",
    onClick: () => go('score')
  }, "Ver placar final ", /*#__PURE__*/React.createElement(Ico, {
    name: "trophy",
    size: 18
  }))));
}

// ════════ 8. PLACAR / FIM DE JOGO ════════
const STANDINGS = [{
  id: 'ana',
  total: 35
}, {
  id: 'bia',
  total: 34
}, {
  id: 'leo',
  total: 14
}, {
  id: 'mel',
  total: 12
}, {
  id: 'rafa',
  total: 6
}];
function ScreenScore({
  go
}) {
  const win = byId(STANDINGS[0].id);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, "Fim de jogo"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.035em',
      color: 'var(--ink)',
      margin: '12px 0 0'
    }
  }, win.nick, " sabe mais!")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, STANDINGS.map((r, idx) => {
    const m = byId(r.id),
      lead = idx === 0;
    return /*#__PURE__*/React.createElement("div", {
      key: r.id,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        border: '2.5px solid var(--ink)',
        borderRadius: 16,
        boxShadow: lead ? '5px 5px 0 var(--ink)' : '2px 2px 0 var(--ink)',
        background: lead ? 'var(--marigold)' : 'var(--paper)',
        padding: '13px 15px'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 24,
        color: 'var(--ink)',
        width: 22
      }
    }, idx + 1), /*#__PURE__*/React.createElement(Avatar, {
      nick: m.nick,
      color: m.color,
      size: 42,
      shadow: false,
      tilt: lead ? -4 : 0
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 18,
        color: 'var(--ink)'
      }
    }, m.nick, m.isMe ? ' (você)' : ''), lead && /*#__PURE__*/React.createElement(Ico, {
      name: "crown",
      size: 18,
      color: "var(--ink)"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 6
      }
    }, /*#__PURE__*/React.createElement(Coin, {
      size: 20
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 26,
        color: 'var(--ink)',
        lineHeight: 1
      }
    }, r.total)));
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      marginTop: 20
    }
  }, "Mais moedas vence. Empate no total termina empatado \u2014 sem desempate.")), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg",
    onClick: () => go('lobby'),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "rotate-ccw",
    size: 17
  }), " Lobby"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    size: "lg",
    onClick: () => go('ask'),
    style: {
      flex: 1
    }
  }, "Revanche ", /*#__PURE__*/React.createElement(Ico, {
    name: "dices",
    size: 17
  })))));
}

// ── app ──
const SCREENS = [['lobby', 'Lobby'], ['ask', 'Pergunta'], ['wait', 'Espera'], ['reveal', 'Revelação'], ['finalAsk', 'Final · palpite'], ['bet', 'Aposta'], ['finalReveal', 'Final · revelação'], ['score', 'Placar']];
function App() {
  const [screen, setScreen] = React.useState('lobby');
  const go = setScreen;
  const map = {
    lobby: ScreenLobby,
    ask: ScreenAsk,
    wait: ScreenWait,
    reveal: ScreenReveal,
    finalAsk: ScreenFinalAsk,
    bet: ScreenBet,
    finalReveal: ScreenFinalReveal,
    score: ScreenScore
  };
  const View = map[screen];
  React.useEffect(() => {
    const flow = document.getElementById('flow');
    flow.innerHTML = '';
    SCREENS.forEach(([id, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.dataset.on = String(screen === id);
      b.onclick = () => setScreen(id);
      flow.appendChild(b);
    });
  }, [screen]);
  return /*#__PURE__*/React.createElement(View, {
    go: go
  });
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "quem-sabe-mais/quem-sabe-mais.jsx", error: String((e && e.message) || e) }); }

// quem-sou-eu/image-slot.js
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)
/* BEGIN USAGE */
/**
 * <image-slot> — user-fillable image placeholder.
 *
 * Drop this into a deck, mockup, or page wherever a design needs an image.
 * You control the slot's shape; it sizes to its container by default. When the search_stock_photos tool
 * is available, prefill the slot by default — write the photo's URL into
 * src (with credit/credit-href); the user can still fill or replace it
 * by dragging an image file onto it (or clicking to browse). The dropped
 * image persists across reloads via a .image-slots.state.json sidecar —
 * same read-via-fetch / write-via-window.omelette pattern as
 * design_canvas.jsx, so the filled slot shows on share links, downloaded
 * zips, and PPTX export. Outside the omelette runtime the slot is read-only.
 *
 * The sidecar is a SIBLING of the HTML file that uses this component: the
 * read is a document-relative fetch, and the host resolves the bridge's
 * sidecar writes into the previewed file's directory to match (same
 * contract as design_canvas.jsx). Pages in the same directory share one
 * sidecar; keep slot ids distinct across them.
 *
 * Attributes:
 *   id           Persistence key. REQUIRED for the drop to survive reload —
 *                every slot on the page needs a distinct id.
 *   shape        'rect' | 'rounded' | 'circle' | 'pill'   (default 'rounded')
 *                'circle' applies 50% border-radius; on a non-square slot
 *                that's an ellipse — set equal width and height for a true
 *                circle.
 *   radius       Corner radius in px for 'rounded'.       (default 12)
 *   mask         Any CSS clip-path value. Overrides `shape` — use this for
 *                hexagons, blobs, arbitrary polygons.
 *   fit          Initial framing baseline: cover | contain.   (default 'cover')
 *                cover starts the image filling the frame (overflow cropped);
 *                contain starts it fully visible (letterboxed). Either way the
 *                user can always pan/scale from there — double-click, or the
 *                Edit control, enters reframe mode (drag to move, scroll or
 *                corner-handles to scale; Escape / click-out commits). The
 *                crop persists alongside the image in the sidecar.
 *   placeholder  Empty-state caption.                      (default 'Drop an image')
 *   src          Optional initial/fallback image URL. Prefill it with a real
 *                photo via search_stock_photos when that tool is available
 *                (set credit/credit-href from the result). A user drop
 *                overrides it; clearing the drop reveals src again.
 *   credit       Attribution text shown as a small overlay at the
 *                bottom-left of the filled slot. REQUIRED whenever src
 *                points at any Unsplash host (images.unsplash.com,
 *                plus.unsplash.com, …): an Unsplash src with no credit
 *                renders an error tile INSTEAD of the photo (Unsplash
 *                terms forbid showing their photos unattributed). Use the
 *                exact form 'Photo by {photographer name} on Unsplash' —
 *                the overlay then links the name to credit-href and
 *                'Unsplash' to the Unsplash homepage, and links back to
 *                unsplash.com automatically get the required utm referral
 *                params appended at render time. The credit belongs to
 *                the src image, so it only shows while src is what's
 *                displayed — a user-dropped image hides it.
 *   credit-href  Link for the photographer's name in the credit overlay
 *                (their Unsplash profile URL from the stock-photo search
 *                results). http(s) URLs only — anything else renders the
 *                name as plain text.
 *
 * Sizing: the slot fills its container by default (width/height 100%).
 * Put it in a sized wrapper — absolutely positioned, a grid cell, a fixed
 * frame — and it takes exactly that box. When the parent's height is
 * indefinite (ordinary flow), it falls back to full width at a 3:2 aspect
 * ratio instead of collapsing. In a shrink-to-fit parent (a float,
 * width:max-content, an unsized absolute wrapper), percentages have
 * nothing to resolve against — size the slot or its wrapper explicitly
 * there. For a fixed-size slot, set
 * width/height on the element itself (inline style), which overrides the
 * default. When
 * layering content above a slot (full-bleed layouts), make the overlay
 * click-through — pointer-events: none on scrims/text plates, re-enabled
 * on interactive children — so the slot's hover controls stay reachable.
 * Keep the slot's bottom-left corner visually clear as well: the credit
 * overlay renders there, and a dark fade or text plate covering it hides
 * the attribution Unsplash's terms require — end the fade above that
 * corner, or keep it nearly transparent where the credit sits.
 *
 * Usage:
 *   <div style="position:relative;width:100%;height:100%">      <!-- full-bleed: -->
 *     <image-slot id="bg" shape="rect"></image-slot>            <!-- fills the wrapper -->
 *   </div>
 *   <image-slot id="hero"   style="width:800px;height:450px" shape="rounded" radius="20"
 *               placeholder="Drop a hero image"></image-slot>
 *   <image-slot id="avatar" style="width:120px;height:120px" shape="circle"></image-slot>
 *   <image-slot id="kite"   style="width:300px;height:300px"
 *               mask="polygon(50% 0, 100% 50%, 50% 100%, 0 50%)"></image-slot>
 */
/* END USAGE */

(() => {
  const STATE_FILE = '.image-slots.state.json';

  // Unsplash terms require visible attribution wherever their photos
  // display, and every link back to unsplash.com must carry utm referral
  // params. Two render-time rules enforce that here:
  //  - an Unsplash-src slot with NO credit attribute renders an error
  //    tile INSTEAD of the photo (an uncredited Unsplash photo on screen
  //    is itself the terms violation, so it never renders bare);
  //  - rendered credit links pointing at unsplash.com get the referral
  //    params appended when absent (credit-href values live in page
  //    content that can't be edited after the fact).
  // Keep the utm_source value in sync with UTM_SOURCE in
  // platform/web-agent/unsplash.ts — this file is a project-local
  // artifact and cannot import it (equality is pinned by tests).
  const UNSPLASH_HOMEPAGE_HREF = 'https://unsplash.com/?utm_source=claude_design&utm_medium=referral';
  // Host rule mirrors the hotlink validator that admits Unsplash srcs into
  // pages in the first place (cdn$ in unsplash.ts: apex or any subdomain)
  // — Unsplash+ results serve from plus.unsplash.com, not just images.*,
  // and an admitted-but-uncredited photo must error whatever unsplash
  // host it rides on.
  // Trailing-dot FQDNs (images.unsplash.com.) are the same host to the
  // browser but would miss the regex — strip one dot so the check fails
  // CLOSED (unrecognized-but-real Unsplash srcs must error, not render).
  const isUnsplashHost = u => {
    try {
      return /(^|\.)unsplash\.com$/.test(new URL(u, document.baseURI).hostname.replace(/\.$/, ''));
    } catch {
      return false;
    }
  };
  // Render-time referral normalization for links back to Unsplash:
  // appends utm_source/utm_medium when absent, preserves every existing
  // query param, never overwrites an existing utm_source, and passes
  // non-Unsplash URLs through untouched. Input is an ABSOLUTE validated
  // http(s) URL (the credit render funnel resolves + validates first).
  const withReferral = href => {
    try {
      const u = new URL(href);
      if (!/(^|\.)unsplash\.com$/.test(u.hostname.replace(/\.$/, ''))) {
        return href;
      }
      if (!u.searchParams.has('utm_source')) {
        u.searchParams.set('utm_source', 'claude_design');
      }
      if (!u.searchParams.has('utm_medium')) {
        u.searchParams.set('utm_medium', 'referral');
      }
      return u.toString();
    } catch (e) {
      return href;
    }
  };
  // 2× a ~600px slot in a 1920-wide deck — retina-sharp without making the
  // sidecar enormous. A 1200px WebP at q=0.85 is ~150-300KB.
  const MAX_DIM = 1200;
  // Raster formats only. SVG is excluded (can carry script; createImageBitmap
  // on SVG blobs is inconsistent). GIF is excluded because the canvas
  // re-encode keeps only the first frame, so an animated GIF would silently
  // go still — better to reject than surprise.
  const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];

  // ── Shared sidecar store ────────────────────────────────────────────────
  // One fetch + immediate write-on-change for every <image-slot> on the
  // page. Reads via fetch() so viewing works anywhere the HTML and sidecar
  // are served together; writes go through window.omelette.writeFile, which
  // the host allowlists to *.state.json basenames only.
  const subs = new Set();
  let slots = {};
  // ids explicitly cleared before the sidecar fetch resolved — otherwise
  // the merge below can't tell "never set" from "just deleted" and would
  // resurrect the sidecar's stale value.
  const tombstones = new Set();
  let loaded = false;
  let loadP = null;
  function load() {
    if (loadP) return loadP;
    loadP = fetch(STATE_FILE).then(r => r.ok ? r.json() : null).then(j => {
      // Merge: sidecar loses to any in-memory change that raced ahead of
      // the fetch (drop or clear) so neither is clobbered by hydration.
      if (j && typeof j === 'object') {
        const merged = Object.assign({}, j, slots);
        // A framing-only write that raced ahead of hydration must not
        // drop a user image that's only on disk — inherit u from the
        // sidecar for any in-memory entry that lacks one.
        for (const k in slots) {
          if (merged[k] && !merged[k].u && j[k]) {
            merged[k].u = typeof j[k] === 'string' ? j[k] : j[k].u;
          }
        }
        for (const id of tombstones) delete merged[id];
        slots = merged;
      }
      tombstones.clear();
    }).catch(() => {}).then(() => {
      loaded = true;
      subs.forEach(fn => fn());
    });
    return loadP;
  }

  // Serialize writes so two near-simultaneous drops on different slots
  // can't reorder at the backend and leave the sidecar with only the
  // first. A save requested mid-flight just marks dirty and re-fires on
  // completion with the then-current slots.
  let saving = false;
  let saveDirty = false;
  // Unload-time flush: save()'s serialization defers a mid-RTT re-fire to a
  // .then that never runs in an unloading document, silently dropping a
  // pagehide commit. Post the current slots immediately instead — content
  // is a superset snapshot of any in-flight save's, the write is a
  // whole-file last-writer-wins replace, and postMessage FIFO delivers it
  // to the host after the in-flight one, so a backend-side reorder at
  // worst reproduces the dropped-commit outcome this flush improves on.
  // Guarded on the initial sidecar read: pre-hydration slots can miss
  // other slots' persisted entries, and flushing it would clobber them —
  // that narrow case stays best-effort (the in-memory merge in load()
  // cannot happen in an unloading document anyway).
  function flushNow() {
    if (!loaded) return;
    const w = window.omelette && window.omelette.writeFile;
    if (!w) return;
    try {
      Promise.resolve(w(STATE_FILE, JSON.stringify(slots))).catch(() => {});
    } catch (e) {}
  }
  function save() {
    if (saving) {
      saveDirty = true;
      return;
    }
    const w = window.omelette && window.omelette.writeFile;
    if (!w) return;
    saving = true;
    Promise.resolve(w(STATE_FILE, JSON.stringify(slots))).catch(() => {}).then(() => {
      saving = false;
      if (saveDirty) {
        saveDirty = false;
        save();
      }
    });
  }
  const S_MAX = 5;
  const clampS = s => Math.max(1, Math.min(S_MAX, s));

  // Normalize a stored slot value. Pre-reframe sidecars stored a bare
  // data-URL string; newer ones store {u, s, x, y}. Either shape is valid.
  function getSlot(id) {
    const v = slots[id];
    if (!v) return null;
    return typeof v === 'string' ? {
      u: v,
      s: 1,
      x: 0,
      y: 0
    } : v;
  }
  function setSlot(id, val) {
    if (!id) return;
    if (val) {
      slots[id] = val;
      tombstones.delete(id);
    } else {
      delete slots[id];
      if (!loaded) tombstones.add(id);
    }
    subs.forEach(fn => fn());
    // A drop is rare + high-value — write immediately so nav-away can't lose
    // it. Gate on the initial read so we don't overwrite a sidecar we haven't
    // merged yet; the merge in load() keeps this change once the read lands.
    if (loaded) save();else load().then(save);
  }

  // ── Image downscale ─────────────────────────────────────────────────────
  // Encode through a canvas so the sidecar carries resized bytes, not the
  // raw upload. Longest side is capped at 2× the slot's rendered width
  // (retina) and at MAX_DIM. WebP keeps alpha and is ~10× smaller than PNG
  // for photos, so there's no need for per-image format picking.
  async function toDataUrl(file, targetW) {
    const bitmap = await createImageBitmap(file);
    try {
      const cap = Math.min(MAX_DIM, Math.max(1, Math.round(targetW * 2)) || MAX_DIM);
      const scale = Math.min(1, cap / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
      return canvas.toDataURL('image/webp', 0.85);
    } finally {
      bitmap.close && bitmap.close();
    }
  }

  // ── Custom element ──────────────────────────────────────────────────────
  const stylesheet =
  // Fill the container by default: slots are usually placed inside a
  // sized wrapper (a hero frame, a grid cell, an inset:0 layer) and are
  // expected to take that box — a fixed intrinsic size would render as
  // a small tile in the corner of a full-bleed wrapper instead.
  // aspect-ratio is the companion fallback that keeps a bare slot
  // visible when the parent's height is indefinite: height:100%
  // resolves to auto there, and the ratio then derives height from
  // width instead of letting the slot collapse to zero height.
  // Explicit width/height on the element override all of this.
  ':host{display:block;position:relative;' + '  font:13px/1.3 system-ui,-apple-system,sans-serif;color:rgba(0,0,0,.55);' + '  width:100%;height:100%;aspect-ratio:3/2}' + '.frame{position:absolute;inset:0;overflow:hidden;background:rgba(0,0,0,.04)}' +
  // .frame img (clipped) and .spill (unclipped ghost + handles) share the
  // same left/top/width/height in frame-%, computed by _applyView(), so the
  // inside-mask crop and the outside-mask spill stay pixel-aligned.
  '.frame img{position:absolute;max-width:none;transform:translate(-50%,-50%);' + '  -webkit-user-drag:none;user-select:none;touch-action:none}' +
  // Reframe mode (double-click): the full image spills past the mask. The
  // spill layer is sized to the IMAGE bounds so its corners are where the
  // resize handles belong. The ghost <img> inside is translucent; the real
  // clipped <img> underneath shows the opaque in-mask crop.
  // popover=manual promotes the spill to the top layer on reframe, so it is
  // not clipped by any overflow:hidden / clip-path / scroll-container
  // ancestor (a plain z-index can't escape overflow clipping). UA popover
  // defaults (inset:0;margin:auto) are reset; _applyView sets viewport px.
  '.spill{position:fixed;margin:0;inset:auto;border:0;padding:0;background:transparent;' + '  overflow:visible;transform:translate(-50%,-50%);z-index:1;cursor:grab;touch-action:none}' + ':host([data-panning]) .spill{cursor:grabbing}' + '.spill .ghost{position:absolute;inset:0;width:100%;height:100%;opacity:.35;' + '  pointer-events:none;-webkit-user-drag:none;user-select:none;' + '  box-shadow:0 0 0 1px rgba(0,0,0,.2),0 12px 32px rgba(0,0,0,.2)}' + '.spill .handle{position:absolute;width:12px;height:12px;border-radius:50%;' + '  background:#fff;box-shadow:0 0 0 1.5px #c96442,0 1px 3px rgba(0,0,0,.3);' + '  transform:translate(-50%,-50%)}' + '.spill .handle[data-c=nw]{left:0;top:0;cursor:nwse-resize}' + '.spill .handle[data-c=ne]{left:100%;top:0;cursor:nesw-resize}' + '.spill .handle[data-c=sw]{left:0;top:100%;cursor:nesw-resize}' + '.spill .handle[data-c=se]{left:100%;top:100%;cursor:nwse-resize}' + ':host([data-reframe]){z-index:10}' + ':host([data-reframe]) .frame{box-shadow:0 0 0 2px #c96442}' + '.empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;' + '  justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box;' + '  cursor:pointer;user-select:none}' + '.empty svg{opacity:.45}' + '.empty .cap{max-width:90%;font-weight:500;letter-spacing:.01em}' + '.empty .sub{font-size:11px}' + '.empty .sub u{text-underline-offset:2px;text-decoration-color:rgba(0,0,0,.25)}' + '.empty:hover .sub u{color:rgba(0,0,0,.75);text-decoration-color:currentColor}' + ':host([data-over]) .frame{outline:2px solid #c96442;outline-offset:-2px;' + '  background:rgba(201,100,66,.10)}' + '.ring{position:absolute;inset:0;pointer-events:none;border:1.5px dashed rgba(0,0,0,.25);' + '  transition:border-color .12s}' + ':host([data-over]) .ring{border-color:#c96442}' + ':host([data-filled]) .ring{display:none}' +
  // Controls overlay INSIDE the frame, pinned to the top-right corner, so
  // a full-bleed slot in an overflow:hidden container still shows them
  // (the old below-mask placement got clipped). Credit sits bottom-left,
  // so top-right avoids collision. The blurred pill background keeps them
  // legible over the image.
  // The UA [popover] base rule styles the element in EVERY state (only
  // display:none is gated on :not(:popover-open), and the display:flex
  // below overrides that) — so the UA resets live HERE, like .spill's,
  // or the ordinary hover-state strip renders as a bordered Canvas box
  // centered by margin:auto. inset:auto precedes top/right (shorthand).
  '.ctl{position:absolute;inset:auto;top:8px;right:8px;margin:0;border:0;padding:0;' + '  background:transparent;overflow:visible;' + '  display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .12s;z-index:2;' + '  white-space:nowrap}' +
  // While reframing, the spill owns the top layer and would swallow every
  // click on the in-frame controls. Promoting .ctl into the top layer
  // ABOVE the spill (shown after it — later popovers stack higher) keeps
  // Edit-as-toggle and Replace clickable mid-reframe. _applyView pins it
  // to the frame's top-right in viewport px (translateX(-100%)
  // right-aligns against the computed left edge); inset:auto clears the
  // base rule's top/right so the inline left/top position it alone.
  '.ctl:popover-open{position:fixed;inset:auto;transform:translateX(-100%)}' + ':host([data-filled][data-editable]:hover) .ctl,:host([data-reframe]) .ctl' + '  {opacity:1;pointer-events:auto}' + '.ctl button{appearance:none;border:0;border-radius:6px;padding:5px 10px;cursor:pointer;' + '  background:rgba(0,0,0,.65);color:#fff;font:11px/1 system-ui,-apple-system,sans-serif;' + '  backdrop-filter:blur(6px)}' + '.ctl button:hover{background:rgba(0,0,0,.8)}' + '.err{position:absolute;left:8px;bottom:8px;right:8px;color:#b3261e;font-size:11px;' + '  background:rgba(255,255,255,.85);padding:4px 6px;border-radius:5px;pointer-events:none}' + '.credit{position:absolute;left:6px;bottom:6px;max-width:calc(100% - 12px);display:none;' + '  padding:3px 7px;border-radius:5px;background:rgba(0,0,0,.55);color:#fff;' + '  font:10px/1.2 system-ui,-apple-system,sans-serif;text-decoration:none;' + '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;backdrop-filter:blur(6px)}' +
  // The credit is a SPAN holding one or two <a>s (Unsplash's prescribed
  // form links the photographer AND Unsplash) — anchors style inline so
  // the overlay reads as one line of text.
  '.credit a{color:inherit;text-decoration:none}' + '.credit a:hover,.credit a:focus-visible{text-decoration:underline}' + ':host([data-filled][data-credit]) .credit{display:block}' +
  // Exports must ship JUST the image — no hover controls, no credit chip
  // (the host marks <html data-om-exporting> for the capture window; the
  // page-level hide script can't reach shadow DOM, this rule can).
  ':host-context([data-om-exporting]) .ctl,' + ':host-context([data-om-exporting]) .credit{display:none !important}' +
  // Attribution error tile: REPLACES the photo when an Unsplash src has
  // no credit attribute — rendering the photo uncredited is the terms
  // violation, so the photo must not appear at all.
  // Calm and neutral on purpose (review feedback): the tile informs the
  // user; the fix instructions are machine-facing (usage docblock, tool
  // description, and the turn-end scan's bounce copy name the attributes
  // for the agent).
  '.attr-error{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' + '  justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box;' + '  background:#f2f1ef;color:#6e6c66;user-select:none;' + '  font:13px/1.45 system-ui,-apple-system,sans-serif}' + '.attr-error svg{opacity:.55}' + '.attr-error .cap{max-width:92%;font-weight:500;letter-spacing:.01em}' + ':host([data-attribution-error]) .attr-error{display:flex}' + ':host([data-attribution-error]) .ring{display:none}';
  const icon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>' + '<path d="m21 15-5-5L5 21"/></svg>';
  const warnIcon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>' + '<path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
  class ImageSlot extends HTMLElement {
    static get observedAttributes() {
      return ['shape', 'radius', 'mask', 'fit', 'placeholder', 'src', 'id', 'credit', 'credit-href'];
    }

    /** Duplicate-slide hook (called by deck-stage, see its
     *  _remintDuplicateIds): copy this id's stored image, if any, under a
     *  freshly minted key and return that key — so a duplicated slide's
     *  slot keeps its dropped photo instead of reverting to the
     *  placeholder. 'isFree' is the caller's uniqueness check (document
     *  ids); candidates must ALSO be unused in the sidecar, which can
     *  hold keys from other pages sharing the project root. (An EMPTY
     *  slot on another page leaves no sidecar entry, so its id is not
     *  detectable here — a minted key can collide with it and that slot
     *  would show this photo. Same blast radius as two pages reusing an
     *  id by hand, which the shared sidecar already permits.) Returns null
     *  when no id could be minted (caller strips the id, today's
     *  behavior). */
    static cloneSlot(fromId, isFree) {
      if (typeof fromId !== 'string' || !fromId) return null;
      // Pre-hydration the store can't veto candidates or source the copy
      // — degrade to the strip (today's behavior) rather than mint
      // against keys we can't see yet. Any rendered (= droppable) slot
      // means load() has already settled.
      if (!loaded) return null;
      const stem = fromId.replace(/-\d+$/, '') || fromId;
      for (let n = 2; n < 100; n++) {
        const toId = stem + '-' + n;
        if (toId === fromId) continue;
        if (slots[toId] !== undefined) {
          // Reuse a key holding this exact value (bytes AND crop) if no
          // live element here owns it — a duplicate op the host refused
          // after minting leaves such a key behind, and reusing keeps
          // refused retries from accumulating one orphaned copy per
          // attempt. Full equality (not just bytes) so a byte-identical
          // key another PAGE owns with its own crop is stepped past, not
          // adopted or rewritten. (Entries without .u never match.)
          const prev = getSlot(toId);
          const cur = getSlot(fromId);
          if (!(prev && cur && prev.u && prev.u === cur.u && prev.s === cur.s && prev.x === cur.x && prev.y === cur.y && (typeof isFree !== 'function' || isFree(toId)))) continue;
          return toId;
        }
        if (typeof isFree === 'function' && !isFree(toId)) continue;
        const v = getSlot(fromId);
        if (v) setSlot(toId, Object.assign({}, v));
        return toId;
      }
      return null;
    }
    constructor() {
      super();
      // clonable: rail thumbnails deep-clone slides and carry this shadow
      // along; reuse an already-cloned root so upgrade-after-clone works.
      // (Deliberately NOT serializable — a getHTML consumer would embed
      // multi-MB sidecar data-URLs into serialized page HTML.)
      const root = this.shadowRoot || this.attachShadow({
        mode: 'open',
        clonable: true
      });
      // .spill and .ctl sit OUTSIDE .frame so overflow:hidden + border-radius
      // on the frame (circle, pill, rounded) can't clip them.
      root.innerHTML = '<style>' + stylesheet + '</style>' + '<div class="frame" part="frame">' + '  <img part="image" alt="" draggable="false" style="display:none">' + '  <div class="empty" part="empty">' + icon + '    <div class="cap"></div>' + '    <div class="sub">or <u>browse files</u></div></div>' + '  <div class="attr-error" part="attribution-error">' + warnIcon + '    <div class="cap">This photo needs attribution</div></div>' + '  <div class="ring" part="ring"></div>' + '</div>' +
      // Outside .frame, like .spill/.ctl — the frame's overflow:hidden +
      // border-radius/clip-path would cut the credit off on circle/pill/mask.
      // A SPAN, not an <a>: the prescribed Unsplash credit holds two links
      // (photographer + Unsplash), built per-render in _render().
      '<span class="credit" part="credit"></span>' + '<div class="spill" popover="manual" data-dc-edit-transparent>' + '  <img class="ghost" alt="" draggable="false">' + '  <div class="handle" data-c="nw"></div><div class="handle" data-c="ne"></div>' + '  <div class="handle" data-c="sw"></div><div class="handle" data-c="se"></div>' + '</div>' +
      // data-dc-edit-transparent: the DC editor's edit-mode picker lets
      // clicks through for chrome marked with it (EDIT_TRANSPARENT_SEL)
      // — without it, Replace/Edit clicks in Edit mode are swallowed by
      // element selection and the controls look dead.
      '<div class="ctl" popover="manual" data-dc-edit-transparent><button data-act="replace" title="Replace image">Replace</button>' + '  <button data-act="edit" title="Reframe image">Edit</button></div>' + '<input type="file" accept="' + ACCEPT.join(',') + '" hidden>';
      this._frame = root.querySelector('.frame');
      this._ring = root.querySelector('.ring');
      this._img = root.querySelector('.frame img');
      this._empty = root.querySelector('.empty');
      this._cap = root.querySelector('.cap');
      this._sub = root.querySelector('.sub');
      this._spill = root.querySelector('.spill');
      this._ctl = root.querySelector('.ctl');
      this._credit = root.querySelector('.credit');
      this._attrError = root.querySelector('.attr-error');
      // Credit clicks open the link, not browse/reframe.
      this._credit.addEventListener('click', e => e.stopPropagation());
      this._credit.addEventListener('dblclick', e => e.stopPropagation());
      this._ghost = root.querySelector('.ghost');
      this._err = null;
      this._input = root.querySelector('input');
      this._depth = 0;
      this._gen = 0;
      this._view = {
        s: 1,
        x: 0,
        y: 0
      };
      this._subFn = () => this._render();
      // Shadow-DOM listeners live with the shadow DOM — bound once here so
      // disconnect/reconnect (e.g. React remount) doesn't stack handlers.
      this._empty.addEventListener('click', () => this._input.click());
      root.addEventListener('click', e => {
        const act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
        if (!act) return;
        // The hidden controls are opacity-0 but still tabbable — without
        // this gate a keyboard user could drive them on a read-only share
        // link (mirrors the dblclick handler's editable gate).
        if (!this.hasAttribute('data-editable')) return;
        if (act === 'replace') {
          this._exitReframe(true);
          // Host-owned picker (Unsplash modal; it also offers local import).
          this.dispatchEvent(new CustomEvent('image-slot:pick', {
            bubbles: true,
            composed: true,
            detail: {
              id: this.id || null
            }
          }));
        }
        if (act === 'edit') {
          if (!this._reframes()) return;
          if (this.hasAttribute('data-reframe')) this._exitReframe(true);else this._enterReframe();
        }
      });
      this._input.addEventListener('change', () => {
        const f = this._input.files && this._input.files[0];
        if (f) this._ingest(f);
        this._input.value = '';
      });
      // naturalWidth/Height aren't known until load — re-apply so the cover
      // baseline is computed from real dimensions, not the 100%×100% fallback.
      this._img.addEventListener('load', () => this._applyView());
      // Gated only on editable — any filled slot can be repositioned/scaled,
      // regardless of fit. Share links (no writeFile) stay static.
      this.addEventListener('dblclick', e => {
        if (!this.hasAttribute('data-editable') || !this._reframes()) return;
        e.preventDefault();
        if (this.hasAttribute('data-reframe')) this._exitReframe(true);else this._enterReframe();
      });
      // Pan + resize both originate on the spill layer. A handle pointerdown
      // drives an aspect-locked resize anchored at the opposite corner; any
      // other pointerdown on the spill pans. Offsets are frame-% so a
      // reframed slot survives responsive resize / PPTX export.
      this._spill.addEventListener('pointerdown', e => {
        if (e.button !== 0 || !this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        e.stopPropagation();
        this._spill.setPointerCapture(e.pointerId);
        const rect = this.getBoundingClientRect();
        const fw = rect.width || 1,
          fh = rect.height || 1;
        const corner = e.target.getAttribute && e.target.getAttribute('data-c');
        let move;
        if (corner) {
          // Resize about the OPPOSITE corner. Viewport-px throughout (rect
          // fw/fh, not clientWidth) so the math survives a transform:scale()
          // ancestor — deck_stage renders slides scaled-to-fit.
          const iw = this._img.naturalWidth || 1,
            ih = this._img.naturalHeight || 1;
          const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
          const base = contain ? Math.min(fw / iw, fh / ih) : Math.max(fw / iw, fh / ih);
          const sx = corner.includes('e') ? 1 : -1;
          const sy = corner.includes('s') ? 1 : -1;
          const s0 = this._view.s;
          const w0 = iw * base * s0,
            h0 = ih * base * s0;
          const cx0 = (50 + this._view.x) / 100 * fw;
          const cy0 = (50 + this._view.y) / 100 * fh;
          const ox = cx0 - sx * w0 / 2,
            oy = cy0 - sy * h0 / 2;
          const diag0 = Math.hypot(w0, h0);
          const ux = sx * w0 / diag0,
            uy = sy * h0 / diag0;
          move = ev => {
            const proj = (ev.clientX - rect.left - ox) * ux + (ev.clientY - rect.top - oy) * uy;
            const s = clampS(s0 * proj / diag0);
            const d = diag0 * s / s0;
            this._view.s = s;
            this._view.x = (ox + ux * d / 2) / fw * 100 - 50;
            this._view.y = (oy + uy * d / 2) / fh * 100 - 50;
            this._clampView();
            this._applyView();
          };
        } else {
          this.setAttribute('data-panning', '');
          const start = {
            px: e.clientX,
            py: e.clientY,
            x: this._view.x,
            y: this._view.y
          };
          move = ev => {
            this._view.x = start.x + (ev.clientX - start.px) / fw * 100;
            this._view.y = start.y + (ev.clientY - start.py) / fh * 100;
            this._clampView();
            this._applyView();
          };
        }
        const up = () => {
          try {
            this._spill.releasePointerCapture(e.pointerId);
          } catch {}
          this._spill.removeEventListener('pointermove', move);
          this._spill.removeEventListener('pointerup', up);
          this._spill.removeEventListener('pointercancel', up);
          this.removeAttribute('data-panning');
          this._dragUp = null;
        };
        // Stashed so _exitReframe (Escape / outside-click mid-drag) can
        // tear the capture + listeners down synchronously.
        this._dragUp = up;
        this._spill.addEventListener('pointermove', move);
        this._spill.addEventListener('pointerup', up);
        this._spill.addEventListener('pointercancel', up);
      });
      // Wheel zoom stays available inside reframe mode as a trackpad nicety —
      // zooms toward the cursor (offset' = cursor·(1-k) + offset·k).
      this.addEventListener('wheel', e => {
        if (!this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        const r = this.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width * 100 - 50;
        const cy = (e.clientY - r.top) / r.height * 100 - 50;
        const prev = this._view.s;
        const next = clampS(prev * Math.pow(1.0015, -e.deltaY));
        if (next === prev) return;
        const k = next / prev;
        this._view.s = next;
        this._view.x = cx * (1 - k) + this._view.x * k;
        this._view.y = cy * (1 - k) + this._view.y * k;
        this._clampView();
        this._applyView();
      }, {
        passive: false
      });
    }
    connectedCallback() {
      // Warn once per page — an id-less slot works for the session but
      // cannot persist, and two id-less slots would share nothing.
      if (!this.id && !ImageSlot._warned) {
        ImageSlot._warned = true;
        console.warn('<image-slot> without an id will not persist its dropped image.');
      }
      this.addEventListener('dragenter', this);
      this.addEventListener('dragover', this);
      this.addEventListener('dragleave', this);
      this.addEventListener('drop', this);
      subs.add(this._subFn);
      // The host may inject window.omelette.writeFile AFTER the first render;
      // re-render on hover so the editable-gated controls reliably appear.
      this.addEventListener('pointerenter', this._subFn);
      // width%/height% in _applyView encode the frame aspect at call time —
      // a host resize (responsive grid, pane divider) would stretch the
      // image until the next _render. Re-render on size change: _render()
      // re-seeds _view from stored before clamp/apply, so a shrink→grow
      // cycle round-trips instead of ratcheting x/y toward the narrower
      // frame's clamp range.
      this._ro = new ResizeObserver(() => this._render());
      this._ro.observe(this);
      load();
      this._render();
    }
    disconnectedCallback() {
      subs.delete(this._subFn);
      this.removeEventListener('pointerenter', this._subFn);
      this.removeEventListener('dragenter', this);
      this.removeEventListener('dragover', this);
      this.removeEventListener('dragleave', this);
      this.removeEventListener('drop', this);
      if (this._ro) {
        this._ro.disconnect();
        this._ro = null;
      }
      // commit=false: a disconnect is not a user intent — committing here
      // would persist whatever half-finished drag a React remount or DOM
      // splice happened to interrupt. Deliberate exits commit on their own
      // paths (Escape/click-out/toggle), and unloads commit via pagehide.
      this._exitReframe(false);
    }
    _enterReframe() {
      if (this.hasAttribute('data-reframe')) return;
      this.setAttribute('data-reframe', '');
      this._signalReframe(true);
      // Best-effort commit when the document unloads mid-reframe (a host
      // navigation racing the enter signal, a manual reload, tab close):
      // the sidecar write rides the host bridge, which outlives this
      // document, so the crop survives even though the mode dies with the
      // DOM. Held on the instance so _exitReframe detaches exactly what
      // was attached.
      this._pagehide = () => {
        this._exitReframe(true);
        flushNow();
      };
      window.addEventListener('pagehide', this._pagehide);
      // Promote spill to the top layer, then keep it pinned over the frame:
      // scroll/resize cover the common cases, and a per-frame rect check
      // catches layout shifts that fire neither (an image above finishing
      // load, streamed DOM pushing the slot down, an ancestor transform
      // change) so the overlay can't detach from the frame.
      try {
        this._spill.showPopover();
      } catch {}
      // After the spill, so the controls stack above it in the top layer.
      try {
        this._ctl.showPopover();
      } catch {}
      this._reposition = () => {
        if (this.hasAttribute('data-reframe')) this._applyView();
      };
      window.addEventListener('scroll', this._reposition, true);
      window.addEventListener('resize', this._reposition);
      this._lastRect = '';
      this._watch = () => {
        if (!this.hasAttribute('data-reframe')) return;
        const r = this.getBoundingClientRect();
        const key = r.left + ',' + r.top + ',' + r.width + ',' + r.height;
        if (key !== this._lastRect) {
          this._lastRect = key;
          this._applyView();
        }
        this._watchId = requestAnimationFrame(this._watch);
      };
      this._watchId = requestAnimationFrame(this._watch);
      this._applyView();
      // Close on click outside (the spill handler stopPropagation()s so
      // in-image drags don't reach this) and on Escape. Listeners are held
      // on the instance so _exitReframe / disconnectedCallback can detach
      // exactly what was attached.
      this._outside = e => {
        if (e.composedPath && e.composedPath().includes(this)) return;
        this._exitReframe(true);
      };
      this._esc = e => {
        if (e.key === 'Escape') this._exitReframe(true);
      };
      document.addEventListener('pointerdown', this._outside, true);
      document.addEventListener('keydown', this._esc, true);
    }
    _exitReframe(commit) {
      if (!this.hasAttribute('data-reframe')) return;
      if (this._dragUp) this._dragUp();
      this.removeAttribute('data-reframe');
      this.removeAttribute('data-panning');
      if (this._outside) document.removeEventListener('pointerdown', this._outside, true);
      if (this._esc) document.removeEventListener('keydown', this._esc, true);
      this._outside = this._esc = null;
      if (this._reposition) {
        window.removeEventListener('scroll', this._reposition, true);
        window.removeEventListener('resize', this._reposition);
        this._reposition = null;
      }
      if (this._watchId) {
        cancelAnimationFrame(this._watchId);
        this._watchId = 0;
      }
      if (this._pagehide) {
        window.removeEventListener('pagehide', this._pagehide);
        this._pagehide = null;
      }
      try {
        this._spill.hidePopover();
      } catch {}
      try {
        this._ctl.hidePopover();
      } catch {}
      this._ctl.style.left = '';
      this._ctl.style.top = '';
      if (commit) this._commitView();
      this._signalReframe(false);
    }

    // Reframe state lives only in this DOM until commit, invisible to the
    // host's dirty signals — announce enter/exit so the host can hold
    // auto-reloads for exactly the gesture (the guest bundle forwards
    // image-slot:reframe to the host as imageSlotReframe). Dispatched on
    // the element (composed, so it escapes shadow roots) while connected;
    // a disconnected exit (disconnectedCallback) falls back to document so
    // the host still hears it.
    _signalReframe(active) {
      const target = this.isConnected ? this : document;
      target.dispatchEvent(new CustomEvent('image-slot:reframe', {
        bubbles: true,
        composed: true,
        detail: {
          active: active,
          id: this.id || null
        }
      }));
    }

    // Public: host's "Import from computer" calls this to run local browse.
    openFilePicker() {
      this._exitReframe(true);
      this._input.click();
    }
    attributeChangedCallback() {
      if (this.shadowRoot) this._render();
    }

    // handleEvent — one listener object for all four drag events keeps the
    // add/remove symmetric and the depth counter correct.
    handleEvent(e) {
      if (e.type === 'dragenter' || e.type === 'dragover') {
        // Without preventDefault the browser never fires 'drop'.
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        if (e.type === 'dragenter') this._depth++;
        this.setAttribute('data-over', '');
      } else if (e.type === 'dragleave') {
        // dragenter/leave fire for every descendant crossing — count depth
        // so hovering the icon inside the empty state doesn't flicker.
        if (--this._depth <= 0) {
          this._depth = 0;
          this.removeAttribute('data-over');
        }
      } else if (e.type === 'drop') {
        e.preventDefault();
        e.stopPropagation();
        this._depth = 0;
        this.removeAttribute('data-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this._ingest(f);
      }
    }
    async _ingest(file) {
      this._setError(null);
      if (!file || ACCEPT.indexOf(file.type) < 0) {
        this._setError('Drop a PNG, JPEG, WebP, or AVIF image.');
        return;
      }
      // toDataUrl can take hundreds of ms on a large photo. A Clear or a
      // newer drop during that window would be clobbered when this await
      // resumes — bump + capture a generation so stale encodes bail.
      const gen = ++this._gen;
      try {
        const w = this.clientWidth || this.offsetWidth || MAX_DIM;
        const url = await toDataUrl(file, w);
        if (gen !== this._gen) return;
        // Only exit reframe once the new image is in hand — a rejected type
        // or decode failure leaves the in-progress crop untouched.
        this._exitReframe(false);
        const val = {
          u: url,
          s: 1,
          x: 0,
          y: 0
        };
        setSlot(this.id || '', val);
        // Keep a session-local copy for id-less slots so the drop still
        // shows, even though it cannot persist.
        if (!this.id) {
          this._local = val;
          this._render();
        }
      } catch (err) {
        if (gen !== this._gen) return;
        this._setError('Could not read that image.');
        console.warn('<image-slot> ingest failed:', err);
      }
    }
    _setError(msg) {
      if (this._err) {
        this._err.remove();
        this._err = null;
      }
      if (!msg) return;
      const d = document.createElement('div');
      d.className = 'err';
      d.textContent = msg;
      this.shadowRoot.appendChild(d);
      this._err = d;
      setTimeout(() => {
        if (this._err === d) {
          d.remove();
          this._err = null;
        }
      }, 3000);
    }

    // Reframing (pan/resize) is available on any filled slot — the user can
    // always reposition/scale. `fit` only sets the initial baseline (see
    // _geom): contain starts fully-visible, cover starts frame-filling.
    _reframes() {
      return this.hasAttribute('data-filled');
    }

    // Baseline geometry, shared by clamp/apply/resize. `base` is the scale at
    // view-scale s=1: cover = fill the frame (overflow on the looser axis),
    // contain = fit fully inside (letterboxed). Zooming a contain image past
    // s where it overflows naturally becomes a crop. Null until the img has
    // loaded (naturalWidth is 0 before that) or when the slot has no layout
    // box — ResizeObserver fires with a 0×0 rect under display:none, and
    // clamping against a degenerate 1×1 frame would silently pull the stored
    // pan toward zero.
    _geom() {
      const iw = this._img.naturalWidth,
        ih = this._img.naturalHeight;
      const fw = this.clientWidth,
        fh = this.clientHeight;
      if (!iw || !ih || !fw || !fh) return null;
      const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
      const base = contain ? Math.min(fw / iw, fh / ih) : Math.max(fw / iw, fh / ih);
      return {
        iw,
        ih,
        fw,
        fh,
        base
      };
    }
    _clampView() {
      // Pan range on each axis is half the overflow past the frame edge.
      const g = this._geom();
      if (!g) return;
      const mx = Math.max(0, (g.iw * g.base * this._view.s / g.fw - 1) * 50);
      const my = Math.max(0, (g.ih * g.base * this._view.s / g.fh - 1) * 50);
      this._view.x = Math.max(-mx, Math.min(mx, this._view.x));
      this._view.y = Math.max(-my, Math.min(my, this._view.y));
    }
    _applyView() {
      const g = this._geom();
      // Top-layer controls: pin to the frame's top-right in viewport px
      // (the same 8px inset as the in-frame layout; unscaled — top-layer UI
      // reads as chrome, not page content). BEFORE the geometry branch:
      // placement needs only the frame rect, and a not-yet-loaded or broken
      // src must not leave the promoted strip floating unpositioned. Gated
      // on the popover actually being open: without the Popover API,
      // showPopover() threw (swallowed in _enterReframe), .ctl stays in
      // its in-frame absolute layout, and viewport-px coordinates would
      // shove it off-frame — and matches(':popover-open') itself throws
      // there (unknown pseudo-class), hence the try/catch.
      if (this.hasAttribute('data-reframe')) {
        let onTop = false;
        try {
          onTop = this._ctl.matches(':popover-open');
        } catch {}
        if (onTop) {
          const r = this.getBoundingClientRect();
          this._ctl.style.left = r.right - 8 + 'px';
          this._ctl.style.top = r.top + 8 + 'px';
        }
      }
      if (!g) {
        // Dimensions not known yet (before img load) — centered fit so there
        // is no flash of an unpositioned image before the geometry lands.
        const contain = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain';
        this._img.style.width = '100%';
        this._img.style.height = '100%';
        this._img.style.left = '50%';
        this._img.style.top = '50%';
        this._img.style.objectFit = contain ? 'contain' : 'cover';
        return;
      }
      // Baseline (cover-fill or contain-fit) × view scale. Width/height and
      // left/top are all frame-% — depends only on the frame aspect ratio, so
      // a responsive resize keeps the same crop. The spill layer mirrors the
      // same box so its corners = image corners.
      const k = g.base * this._view.s;
      const w = g.iw * k / g.fw * 100 + '%';
      const h = g.ih * k / g.fh * 100 + '%';
      const l = 50 + this._view.x + '%';
      const t = 50 + this._view.y + '%';
      this._img.style.width = w;
      this._img.style.height = h;
      this._img.style.left = l;
      this._img.style.top = t;
      this._img.style.objectFit = '';
      if (this.hasAttribute('data-reframe')) {
        // Top-layer spill: position in viewport px over the frame. The top
        // layer escapes ancestor transforms entirely, so EVERY term must be
        // in viewport units: getBoundingClientRect gives the frame's scaled
        // origin AND size, and the rect/layout ratio rescales the ghost —
        // sizing from layout px alone renders it 1/scale too large under a
        // scaled deck slide. Inner ghost + handles stay box-relative.
        const r = this.getBoundingClientRect();
        const sx = g.fw ? r.width / g.fw : 1;
        const sy = g.fh ? r.height / g.fh : 1;
        this._spill.style.width = g.iw * k * sx + 'px';
        this._spill.style.height = g.ih * k * sy + 'px';
        this._spill.style.left = r.left + (50 + this._view.x) / 100 * r.width + 'px';
        this._spill.style.top = r.top + (50 + this._view.y) / 100 * r.height + 'px';
      }
    }
    _commitView() {
      const v = {
        s: this._view.s,
        x: this._view.x,
        y: this._view.y
      };
      if (this._userUrl) v.u = this._userUrl;
      // Framing-only (no u) persists too so an author-src slot remembers its
      // crop; clearing the sidecar still falls through to src=.
      if (this.id) setSlot(this.id, v);else {
        this._local = v;
      }
    }
    _render() {
      // Shape / mask. Presets use border-radius so the dashed ring can
      // follow the rounded outline; clip-path is only applied for an
      // explicit `mask` (the ring is hidden there since a rectangle
      // dashed border chopped by an arbitrary polygon looks broken).
      const mask = this.getAttribute('mask');
      const shape = (this.getAttribute('shape') || 'rounded').toLowerCase();
      let radius = '';
      if (shape === 'circle') radius = '50%';else if (shape === 'pill') radius = '9999px';else if (shape === 'rounded') {
        const n = parseFloat(this.getAttribute('radius'));
        radius = (Number.isFinite(n) ? n : 12) + 'px';
      }
      this._frame.style.borderRadius = mask ? '' : radius;
      this._frame.style.clipPath = mask || '';
      this._ring.style.borderRadius = mask ? '' : radius;
      this._ring.style.display = mask ? 'none' : '';

      // Controls and reframe entry gate on this so share links stay read-only.
      const editable = !!(window.omelette && window.omelette.writeFile);
      this.toggleAttribute('data-editable', editable);
      this._sub.style.display = editable ? '' : 'none';

      // Content. The sidecar is also writable by the agent's write_file
      // tool, so its value isn't guaranteed canvas-originated — only accept
      // data:image/ URLs from it. The `src` attribute is author-controlled
      // (Claude wrote it into the HTML) so it passes through unchanged.
      let stored = this.id ? getSlot(this.id) : this._local;
      if (stored && stored.u && !/^data:image\//i.test(stored.u)) stored = null;
      const srcAttr = this.getAttribute('src') || '';
      this._userUrl = stored && stored.u || null;
      const url = this._userUrl || srcAttr;
      // Don't clobber an in-flight reframe with a store-triggered re-render.
      if (!this.hasAttribute('data-reframe')) {
        this._view = {
          s: stored && Number.isFinite(stored.s) ? clampS(stored.s) : 1,
          x: stored && Number.isFinite(stored.x) ? stored.x : 0,
          y: stored && Number.isFinite(stored.y) ? stored.y : 0
        };
      }
      this._cap.textContent = this.getAttribute('placeholder') || 'Drop an image';
      // Toggle via style.display — the [hidden] attribute alone loses to
      // the display:flex / display:block rules in the stylesheet above.
      // An Unsplash src with no credit attribute must NOT render — showing
      // the photo uncredited is the Unsplash-terms violation itself. The
      // error tile replaces the photo until the credit is written. A
      // user-dropped image is the user's own content and always renders.
      // Trimmed: credit is agent/user-editable content, and a whitespace-
      // only value must count as missing — otherwise it would suppress the
      // error tile AND render an empty credit box (no text, no links),
      // exactly the unattributed state this gate exists to prevent.
      const credit = (this.getAttribute('credit') || '').trim();
      const attrError = !!(!credit && !this._userUrl && srcAttr && isUnsplashHost(srcAttr));
      this.toggleAttribute('data-attribution-error', attrError);
      if (url && !attrError) {
        if (this._img.getAttribute('src') !== url) {
          this._img.src = url;
          this._ghost.src = url;
        }
        this._img.style.display = 'block';
        this._empty.style.display = 'none';
        this.setAttribute('data-filled', '');
        this._clampView();
        this._applyView();
      } else {
        this._img.style.display = 'none';
        this._img.removeAttribute('src');
        this._ghost.removeAttribute('src');
        // The error tile owns the blocked-photo state; .empty stays for
        // the genuinely-empty slot.
        this._empty.style.display = attrError ? 'none' : 'flex';
        this.removeAttribute('data-filled');
      }

      // Credit belongs to the author src, so a user drop hides it.
      // textContent + the http(s)-only funnel keep external strings inert.
      const showCredit = !!(url && credit && !this._userUrl && !attrError);
      this._credit.textContent = '';
      if (showCredit) {
        // Validate once (resolved against the document, http(s) only),
        // then append the terms-required utm referral params to links
        // that point back at unsplash.com.
        let href = '';
        const rawHref = this.getAttribute('credit-href') || '';
        if (rawHref) {
          try {
            const u = new URL(rawHref, document.baseURI);
            if (u.protocol === 'http:' || u.protocol === 'https:') {
              href = withReferral(u.href);
            }
          } catch {}
        }
        const mkLink = (text, linkHref) => {
          const a = document.createElement('a');
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
          a.setAttribute('href', linkHref);
          a.textContent = text;
          return a;
        };
        // Unsplash's prescribed credit is TWO links — the photographer's
        // name to their profile (credit-href) and 'Unsplash' to the
        // homepage. Render that split whenever the text has the canonical
        // shape; other text keeps the legacy single-link rendering.
        const m = /^Photo by (.+) on Unsplash$/.exec(credit);
        if (m) {
          this._credit.appendChild(document.createTextNode('Photo by '));
          this._credit.appendChild(href ? mkLink(m[1], href) : document.createTextNode(m[1]));
          this._credit.appendChild(document.createTextNode(' on '));
          this._credit.appendChild(mkLink('Unsplash', UNSPLASH_HOMEPAGE_HREF));
        } else if (href) {
          this._credit.appendChild(mkLink(credit, href));
        } else {
          this._credit.textContent = credit;
        }
      }
      this.toggleAttribute('data-credit', showCredit);
    }
  }
  if (!customElements.get('image-slot')) {
    customElements.define('image-slot', ImageSlot);
  }
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "quem-sou-eu/image-slot.js", error: String((e && e.message) || e) }); }

// quem-sou-eu/quem-sou-eu.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — Modo "Quem Sou Eu?" — telas (protótipo festa)
// Componentes inline (Ico, Button, Badge, Avatar) + fluxo:
// Lobby (escolher método) · Sorteio+votação · Espera do alvo ·
// Tela principal (3 variações) · Encerrar (host) · Revelação final.
// Carregado por quem-sou-eu.html via <script type="text/babel" src>.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({
  name,
  size = 20,
  color = 'var(--ink)',
  style
}) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  });
}
const PCOLOR = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};
const MODE_COLOR = 'plum'; // cor de destaque do modo "Quem Sou Eu?"

function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  onClick,
  style
}) {
  const [p, setP] = React.useState(false);
  const pads = {
      sm: '8px 16px',
      md: '13px 22px',
      lg: '16px 26px'
    },
    fs = {
      sm: 14,
      md: 16,
      lg: 18
    };
  const skins = {
    primary: {
      background: 'var(--ink)',
      color: 'var(--paper)'
    },
    accent: {
      background: 'var(--plum)',
      color: 'var(--paper)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    secondary: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    }
  };
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    onClick: onClick,
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    onMouseLeave: () => setP(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: full ? '100%' : 'auto',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      boxShadow: p ? '1px 1px 0 var(--ink)' : '4px 4px 0 var(--ink)',
      transform: p ? 'translate(2px,2px)' : 'none',
      transition: 'transform .12s, box-shadow .12s',
      padding: pads[size],
      fontSize: fs[size],
      ...skins[variant],
      ...style
    }
  }, children);
}
function Badge({
  children,
  tone = 'gold',
  icon = null,
  style
}) {
  const tones = {
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    neutral: {
      background: 'var(--paper-3)',
      color: 'var(--ink)'
    },
    paper: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    plum: {
      background: 'var(--plum)',
      color: 'var(--paper)'
    },
    tomato: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 8,
      border: '2px solid var(--ink)',
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...tones[tone],
      ...style
    }
  }, icon, children);
}
function Avatar({
  nick = '?',
  color = 'tomato',
  size = 44,
  shadow = true,
  connected = null,
  tilt = 0,
  ring = false,
  dim = false
}) {
  const init = (nick || '?').slice(0, 1).toUpperCase(),
    hex = PCOLOR[color] || color;
  const dot = Math.max(11, Math.round(size * 0.3)),
    sh = Math.max(2, Math.round(size * 0.07));
  return /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'inline-block',
      flexShrink: 0,
      width: size,
      height: size,
      transform: tilt ? `rotate(${tilt}deg)` : 'none',
      opacity: dim ? 0.4 : 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      boxSizing: 'border-box',
      background: hex,
      color: 'var(--ink)',
      border: ring ? '3.5px solid var(--ink)' : '2.5px solid var(--ink)',
      borderRadius: Math.round(size * 0.32),
      boxShadow: shadow ? `${sh}px ${sh}px 0 var(--ink)` : 'none',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: Math.round(size * 0.42),
      letterSpacing: '-0.02em'
    }
  }, init), connected !== null && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: dot,
      height: dot,
      borderRadius: 9999,
      background: connected ? 'var(--teal)' : 'var(--paper-3)',
      border: '2px solid var(--ink)'
    }
  }));
}
function Footer({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)',
      background: 'var(--paper)'
    }
  }, children);
}
function TopBar({
  tag,
  sub,
  onHelp,
  hintHelp
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'var(--plum)',
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, sub), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      color: 'var(--paper)',
      lineHeight: 1
    }
  }, tag)), onHelp ? /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("button", {
    "aria-label": "Como jogar",
    onClick: onHelp,
    style: {
      width: 38,
      height: 38,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '2px 2px 0 var(--ink)',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "help-circle",
    size: 18
  })), hintHelp && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: -4,
      right: -4,
      width: 13,
      height: 13,
      borderRadius: 99,
      background: 'var(--marigold)',
      border: '2px solid var(--ink)'
    }
  })) : /*#__PURE__*/React.createElement("span", {
    style: {
      width: 38,
      height: 38,
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "drama",
    size: 18
  })));
}

// ── dados de exemplo ──
const PLAYERS = [{
  id: 'bia',
  nick: 'Bia',
  color: 'indigo',
  isMe: true
}, {
  id: 'leo',
  nick: 'Léo',
  color: 'tomato'
}, {
  id: 'ana',
  nick: 'Ana',
  color: 'teal'
}, {
  id: 'rafa',
  nick: 'Rafa',
  color: 'marigold'
}, {
  id: 'duda',
  nick: 'Duda',
  color: 'sky'
}];
const CHAR_OPTIONS = [{
  name: 'Sherlock Holmes',
  slot: 'opt-sherlock'
}, {
  name: 'Beyoncé',
  slot: 'opt-beyonce'
}, {
  name: 'Albert Einstein',
  slot: 'opt-einstein'
}];
const REVEAL_DATA = [{
  p: PLAYERS[0],
  char: 'Cleópatra',
  slot: 'char-cleopatra',
  notes: 'egípcia, poderosa, morreu de picada de cobra (acho)'
}, {
  p: PLAYERS[1],
  char: 'Batman',
  slot: 'char-batman',
  notes: 'rico, usa máscara, tem uma "arma" secreta, cidade grande'
}, {
  p: PLAYERS[2],
  char: 'Frida Kahlo',
  slot: 'char-frida',
  notes: 'mulher, pintora, sofreu um acidente, sobrancelha marcante'
}, {
  p: PLAYERS[3],
  char: 'Elon Musk',
  slot: 'char-elon',
  notes: 'empresário, polêmico, foguetes, muito rico'
}, {
  p: PLAYERS[4],
  char: 'Harry Potter',
  slot: 'char-harry',
  notes: 'bruxo, órfão, cicatriz, óculos'
}];

// Retrato do personagem — <image-slot> circular quando usePhotos está ligado,
// senão cai pro selo com iniciais (mesmo vocabulário do resto do app).
function CharPortrait({
  slotId,
  label,
  size = 44,
  usePhotos
}) {
  if (!usePhotos) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        width: size,
        height: size,
        borderRadius: '50%',
        border: '2.5px solid var(--ink)',
        background: 'var(--paper-3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: Math.round(size * 0.4),
        color: 'var(--ink)'
      }
    }, (label || '?').slice(0, 1));
  }
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      border: '2.5px solid var(--ink)',
      overflow: 'hidden',
      flexShrink: 0,
      display: 'inline-block'
    }
  }, /*#__PURE__*/React.createElement("image-slot", {
    id: slotId,
    shape: "circle",
    placeholder: "Foto",
    style: {
      width: '100%',
      height: '100%'
    }
  }));
}

// Retrato retangular grande (não redondo) — usado nos cards de grade
// (votação e tela principal). Sem foto, cai num bloco com a inicial.
function CharPortraitRect({
  slotId,
  label,
  usePhotos,
  height = 128
}) {
  if (!usePhotos) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        width: '100%',
        height,
        borderRadius: 12,
        border: '2.5px solid var(--ink)',
        background: 'var(--paper-3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: Math.round(height * 0.32),
        color: 'var(--ink)'
      }
    }, (label || '?').slice(0, 1));
  }
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: '100%',
      height,
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      overflow: 'hidden',
      display: 'block'
    }
  }, /*#__PURE__*/React.createElement("image-slot", {
    id: slotId,
    shape: "rounded",
    radius: "10",
    placeholder: "Foto",
    style: {
      width: '100%',
      height: '100%'
    }
  }));
}

// ════════ 1. SORTEIO + VOTAÇÃO (grupo vota no personagem do alvo, em grade) ════════
function ScreenVote({
  go,
  usePhotos
}) {
  const [picked, setPicked] = React.useState(null);
  const target = PLAYERS[2]; // Ana é a vez
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(TopBar, {
    sub: "Distribuindo personagens \xB7 3 de 5",
    tag: "Vote para a Ana"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: target.nick,
    color: target.color,
    size: 64,
    tilt: -4
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13,
      color: 'var(--ink-soft)',
      fontWeight: 600,
      margin: '10px 0 0',
      textAlign: 'center',
      maxWidth: 260
    }
  }, "A Ana n\xE3o v\xEA essas op\xE7\xF5es. Escolham juntos qual personagem combina mais com ela.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 11,
      maxWidth: 280,
      margin: '0 auto'
    }
  }, CHAR_OPTIONS.map((c, i) => {
    const on = picked === i;
    return /*#__PURE__*/React.createElement("button", {
      key: c.name,
      type: "button",
      onClick: () => setPicked(i),
      style: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 9,
        textAlign: 'center',
        cursor: 'pointer',
        background: on ? 'var(--plum)' : 'var(--paper)',
        color: on ? 'var(--paper)' : 'var(--ink)',
        border: '2.5px solid var(--ink)',
        borderRadius: 16,
        boxShadow: on ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'translate(2px,2px)',
        padding: '14px 10px',
        transition: 'all .12s',
        gridColumn: i === 2 ? '1 / -1' : 'auto',
        width: i === 2 ? 'calc(50% - 5.5px)' : 'auto',
        justifySelf: i === 2 ? 'center' : 'stretch'
      }
    }, /*#__PURE__*/React.createElement(CharPortraitRect, {
      slotId: c.slot,
      label: c.name,
      usePhotos: usePhotos,
      height: 120
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 15.5,
        lineHeight: 1.1
      }
    }, c.name), on && /*#__PURE__*/React.createElement(Ico, {
      name: "check",
      size: 16,
      color: "var(--paper)"
    }));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      display: 'flex',
      gap: 8,
      justifyContent: 'center'
    }
  }, PLAYERS.filter(p => p.id !== target.id).map(p => /*#__PURE__*/React.createElement(Avatar, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    size: 30,
    shadow: false
  }))), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 12,
      color: 'var(--ink-faint)',
      fontWeight: 600,
      marginTop: 6
    }
  }, "votando agora \xB7 empate resolvido por sorteio")), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    disabled: picked === null,
    onClick: () => go('wait-target')
  }, "Confirmar voto")));
}

// ════════ 3. ESPERA DO ALVO (enquanto os outros votam / escrevem por ele) ════════
function ScreenWaitTarget({
  go,
  method
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(TopBar, {
    sub: "Distribuindo personagens",
    tag: "Sua vez"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      width: 72,
      height: 72,
      borderRadius: 20,
      border: '2.5px solid var(--ink)',
      background: 'var(--plum)',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-4deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: method === 'manual' ? 'pencil-line' : 'users-round',
    size: 32,
    color: "var(--paper)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '18px 0 6px'
    }
  }, method === 'manual' ? 'Alguém está escolhendo seu personagem…' : 'O grupo está votando no seu personagem…'), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '0 0 6px',
      maxWidth: 270,
      lineHeight: 1.4
    }
  }, "Voc\xEA n\xE3o v\xEA nada at\xE9 a revela\xE7\xE3o. Nem quem, nem as op\xE7\xF5es."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      marginTop: 20
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 9,
      height: 9,
      borderRadius: 99,
      background: 'var(--plum)',
      opacity: 0.3 + i * 0.25
    }
  })))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('main')
  }, "Pular (host) ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  }))));
}

// ════════ 3. TELA PRINCIPAL — grade de personagens ════════
// Foto grande (retangular, não redonda) + nome do personagem; o ícone
// do jogador dono daquele personagem fica pequeno, no canto do card.
function CharCard({
  p,
  usePhotos
}) {
  const data = REVEAL_DATA.find(r => r.p.id === p.id);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: 10,
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(CharPortraitRect, {
    slotId: data.slot,
    label: data.char,
    usePhotos: usePhotos,
    height: 118
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 15.5,
      color: 'var(--ink)',
      lineHeight: 1.15,
      textAlign: 'center'
    }
  }, data.char), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 7,
      right: 7
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: p.nick,
    color: p.color,
    size: 26,
    shadow: false
  })));
}
function ScreenMain({
  go,
  usePhotos,
  setUsePhotos,
  myNote,
  setMyNote,
  onHelp,
  hintHelp
}) {
  const me = PLAYERS[0];
  const others = PLAYERS.filter(p => p.id !== me.id);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(TopBar, {
    sub: "Em jogo",
    tag: "Quem Sou Eu?",
    onHelp: onHelp,
    hintHelp: hintHelp
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 0',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setUsePhotos(!usePhotos),
    style: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      padding: '7px 0',
      borderRadius: 9,
      border: '2px dashed var(--ink-faint)',
      background: 'transparent',
      color: 'var(--ink-soft)',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11.5,
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: usePhotos ? 'image' : 'user-round',
    size: 13,
    color: "var(--ink-soft)"
  }), " ", usePhotos ? 'Com fotos — arraste pra trocar' : 'Ver prévia com fotos')), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 18px 4px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      background: 'var(--paper-2)',
      border: '2px solid var(--paper-3)',
      borderRadius: 12,
      padding: '9px 12px'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "eye-off",
    size: 15,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      lineHeight: 1.3
    }
  }, "Voc\xEA \xE9 ", /*#__PURE__*/React.createElement("strong", null, me.nick), " pra todo mundo \u2014 mas seu personagem, s\xF3 eles veem."))), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '10px 18px 4px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, others.map(p => /*#__PURE__*/React.createElement(CharCard, {
    key: p.id,
    p: p,
    usePhotos: usePhotos
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      marginBottom: 7
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "notebook-pen",
    size: 15,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      textTransform: 'uppercase',
      letterSpacing: '0.04em'
    }
  }, "Minhas anota\xE7\xF5es (s\xF3 pra voc\xEA)")), /*#__PURE__*/React.createElement("textarea", {
    value: myNote,
    onChange: e => setMyNote(e.target.value),
    placeholder: "O que voc\xEA j\xE1 descobriu sobre o seu pr\xF3prio personagem\u2026",
    rows: 2,
    style: {
      width: '100%',
      resize: 'none',
      padding: '10px 12px',
      fontFamily: 'var(--font-body)',
      fontWeight: 500,
      fontSize: 14,
      color: 'var(--ink)',
      background: 'var(--paper-2)',
      border: '2px solid var(--paper-3)',
      borderRadius: 11,
      outline: 'none'
    }
  })), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('host-end')
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "settings",
    size: 16
  }), " Op\xE7\xF5es do host")));
}

// ════════ 5. ENCERRAR (host) ════════
function ScreenHostEnd({
  go
}) {
  const [confirm, setConfirm] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(TopBar, {
    sub: "Em jogo",
    tag: "Op\xE7\xF5es do host"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 22,
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      lineHeight: 1.4,
      margin: 0
    }
  }, "Esse modo n\xE3o tem placar nem rodadas \u2014 encerre quando achar que rendeu o suficiente."), !confirm ? /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setConfirm(true)
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "flag",
    size: 17
  }), " Encerrar e revelar") : /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 16,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: 16,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 16,
      margin: '0 0 12px'
    }
  }, "Revelar pra todo mundo agora?"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "md",
    onClick: () => setConfirm(false),
    style: {
      flex: 1
    }
  }, "Voltar"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    size: "md",
    onClick: () => go('reveal'),
    style: {
      flex: 1
    }
  }, "Sim, revelar")))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('main')
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-left",
    size: 17
  }), " Voltar ao jogo")));
}

// ════════ 6. REVELAÇÃO FINAL ════════
function ScreenReveal({
  go,
  usePhotos,
  myNote
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)'
    }
  }, /*#__PURE__*/React.createElement(TopBar, {
    sub: "Fim de jogo",
    tag: "Quem era quem"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, REVEAL_DATA.map(r => /*#__PURE__*/React.createElement("div", {
    key: r.p.id,
    style: {
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 18,
      boxShadow: '4px 4px 0 var(--ink)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      background: r.p.isMe ? 'var(--plum)' : 'var(--paper-2)'
    }
  }, /*#__PURE__*/React.createElement(CharPortrait, {
    slotId: r.slot,
    label: r.char,
    size: usePhotos ? 56 : 44,
    usePhotos: usePhotos
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11.5,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      color: r.p.isMe ? 'var(--paper)' : 'var(--ink-soft)',
      opacity: r.p.isMe ? 0.85 : 1
    }
  }, r.p.nick, r.p.isMe ? ' · você' : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      color: r.p.isMe ? 'var(--paper)' : 'var(--ink)'
    }
  }, r.char))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '11px 14px',
      display: 'flex',
      gap: 8,
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "notebook-pen",
    size: 15,
    color: "var(--ink-faint)",
    style: {
      marginTop: 2
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      fontStyle: 'italic',
      lineHeight: 1.4
    }
  }, r.p.isMe ? myNote.trim() || 'Você não anotou nada dessa vez.' : r.notes))))), /*#__PURE__*/React.createElement(Footer, null, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    full: true,
    size: "lg",
    onClick: () => go('vote')
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "rotate-ccw",
    size: 17
  }), " Nova distribui\xE7\xE3o")));
}

// ── app ──
const SCREENS = [['vote', 'Votação'], ['wait-target', 'Espera (alvo)'], ['main', 'Tela principal'], ['host-end', 'Encerrar (host)'], ['reveal', 'Revelação']];
function App() {
  const [screen, setScreen] = React.useState('vote');
  const [usePhotos, setUsePhotos] = React.useState(false);
  const [myNote, setMyNote] = React.useState('');
  const seenTour = (() => {
    try {
      return localStorage.getItem('camaleao:tour:quem-sou-eu') === '1';
    } catch (e) {
      return false;
    }
  })();
  const [tourOpen, setTourOpen] = React.useState(false);
  const [hintHelp, setHintHelp] = React.useState(seenTour);
  React.useEffect(() => {
    if (screen === 'main' && !seenTour) setTourOpen(true);
  }, [screen]);
  const go = setScreen;
  const map = {
    vote: () => /*#__PURE__*/React.createElement(ScreenVote, {
      go: go,
      usePhotos: usePhotos
    }),
    'wait-target': () => /*#__PURE__*/React.createElement(ScreenWaitTarget, {
      go: go,
      method: "system"
    }),
    main: () => /*#__PURE__*/React.createElement(ScreenMain, {
      go: go,
      usePhotos: usePhotos,
      setUsePhotos: setUsePhotos,
      myNote: myNote,
      setMyNote: setMyNote,
      onHelp: () => {
        setTourOpen(true);
        setHintHelp(false);
      },
      hintHelp: hintHelp
    }),
    'host-end': () => /*#__PURE__*/React.createElement(ScreenHostEnd, {
      go: go
    }),
    reveal: () => /*#__PURE__*/React.createElement(ScreenReveal, {
      go: go,
      usePhotos: usePhotos,
      myNote: myNote
    })
  };
  React.useEffect(() => {
    const flow = document.getElementById('flow');
    flow.innerHTML = '';
    SCREENS.forEach(([id, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.dataset.on = String(screen === id);
      b.onclick = () => setScreen(id);
      flow.appendChild(b);
    });
  }, [screen]);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      minHeight: '100%'
    }
  }, map[screen](), screen === 'main' && /*#__PURE__*/React.createElement(TourSheetQSE, {
    open: tourOpen,
    onClose: () => {
      setTourOpen(false);
      setHintHelp(false);
    }
  }));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "quem-sou-eu/quem-sou-eu.jsx", error: String((e && e.message) || e) }); }

// quem-sou-eu/tour.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — Tour (bottom sheet) do modo "Quem Sou Eu?"
// Reutiliza Ico/Badge/Button/Avatar já globais (definidos em quem-sou-eu.jsx).
// Abre sozinho na 1ª vez (localStorage) e reabre pelo botão "?" no TopBar.
// ───────────────────────────────────────────────────────────────

const TOUR_QSE = {
  id: 'quem-sou-eu',
  accent: 'plum',
  steps: [{
    icon: 'drama',
    tag: 'O objetivo',
    title: 'Um personagem secreto',
    body: 'Você recebe um personagem que só os outros veem — nunca você. O jogo é descobrir quem você é fazendo perguntas de sim/não em voz alta.',
    art: 'secret'
  }, {
    icon: 'list-checks',
    tag: 'Como recebe',
    title: 'Duas formas de distribuir',
    body: 'O host escolhe: os próprios jogadores escrevem o personagem de um colega, ou o app sugere 3 opções e o grupo vota.',
    art: 'methods'
  }, {
    icon: 'volume-2',
    tag: 'As perguntas',
    title: 'Tudo em voz alta',
    body: 'Pergunte pros seus colegas — sim ou não. O app não participa, não arbitra e não registra nada disso.',
    art: 'ask'
  }, {
    icon: 'notebook-pen',
    tag: 'Suas pistas',
    title: 'Anotações privadas',
    body: 'Vá anotando o que descobrir sobre você mesmo. Só você vê — nem os outros jogadores, nem o servidor.',
    art: 'notes'
  }, {
    icon: 'eye',
    tag: 'O final',
    title: 'Revelação sem placar',
    body: 'O host encerra quando achar que rendeu o suficiente. No final, todo mundo vê quem era quem — e suas próprias anotações também.',
    art: 'reveal'
  }]
};
function StepArtQSE({
  kind
}) {
  if (kind === 'secret') {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'center'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'relative'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: "?",
      color: "plum",
      size: 72,
      tilt: -3
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        position: 'absolute',
        bottom: -8,
        left: '50%',
        transform: 'translateX(-50%)'
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "plum"
    }, "???"))));
  }
  if (kind === 'methods') {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        alignItems: 'center'
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "neutral",
      icon: /*#__PURE__*/React.createElement(Ico, {
        name: "pencil-line",
        size: 13,
        color: "var(--ink)",
        style: {
          marginRight: 2
        }
      })
    }, "Jogadores escrevem"), /*#__PURE__*/React.createElement(Badge, {
      tone: "plum",
      icon: /*#__PURE__*/React.createElement(Ico, {
        name: "list-checks",
        size: 13,
        color: "var(--paper)",
        style: {
          marginRight: 2
        }
      })
    }, "Sistema + vota\xE7\xE3o"));
  }
  if (kind === 'ask') {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 10,
        justifyContent: 'center',
        alignItems: 'center'
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      nick: "Bia",
      color: "indigo",
      size: 44,
      tilt: -4
    }), /*#__PURE__*/React.createElement(Ico, {
      name: "message-circle-question",
      size: 22,
      color: "var(--ink-soft)"
    }), /*#__PURE__*/React.createElement(Avatar, {
      nick: "L\xE9o",
      color: "tomato",
      size: 44,
      tilt: 4
    }));
  }
  if (kind === 'notes') {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        maxWidth: 240,
        margin: '0 auto',
        background: 'var(--paper-2)',
        border: '2px solid var(--paper-3)',
        borderRadius: 11,
        padding: '10px 12px',
        textAlign: 'left'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: 'var(--ink-soft)',
        fontWeight: 500,
        fontStyle: 'italic',
        lineHeight: 1.4
      }
    }, "\"mulher, loira, brasileira, cantora\u2026\""));
  }
  // reveal
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "eye",
    size: 18,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 14,
      color: 'var(--ink)'
    }
  }, "Quem era quem"));
}
function TourSheetQSE({
  open,
  onClose
}) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (open) setI(0);
  }, [open]);
  const steps = TOUR_QSE.steps,
    last = i === steps.length - 1,
    s = steps[i];
  const finish = () => {
    try {
      localStorage.setItem('camaleao:tour:' + TOUR_QSE.id, '1');
    } catch (e) {}
    onClose();
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: finish,
    style: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(33,27,20,0.5)',
      zIndex: 50,
      opacity: open ? 1 : 0,
      pointerEvents: open ? 'auto' : 'none',
      transition: 'opacity .26s ease'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 60,
      background: 'var(--paper)',
      borderTop: '3px solid var(--ink)',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      display: 'flex',
      flexDirection: 'column',
      transform: open ? 'translateY(0)' : 'translateY(101%)',
      transition: 'transform .32s cubic-bezier(0.2,0,0.1,1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px 4px',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: TOUR_QSE.accent
  }, "Como jogar"), /*#__PURE__*/React.createElement("button", {
    onClick: finish,
    "aria-label": "Fechar",
    style: {
      width: 32,
      height: 32,
      borderRadius: 10,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      boxShadow: '2px 2px 0 var(--ink)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "x",
    size: 15
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 22px 4px',
      minHeight: 300
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 60,
      height: 60,
      borderRadius: 17,
      border: '3px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-4deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: s.icon,
    size: 28,
    color: "var(--ink)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--ink-soft)'
    }
  }, s.tag), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '6px 0 0'
    }
  }, s.title), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14.5,
      fontWeight: 500,
      lineHeight: 1.45,
      color: 'var(--ink-soft)',
      margin: '10px auto 20px',
      maxWidth: 290
    }
  }, s.body)), /*#__PURE__*/React.createElement(StepArtQSE, {
    kind: s.art
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7,
      justifyContent: 'center',
      padding: '18px 0 6px',
      flexShrink: 0
    }
  }, steps.map((_, k) => /*#__PURE__*/React.createElement("button", {
    key: k,
    onClick: () => setI(k),
    "aria-label": 'Passo ' + (k + 1),
    style: {
      width: k === i ? 26 : 11,
      height: 11,
      borderRadius: 99,
      border: '2px solid var(--ink)',
      background: k === i ? 'var(--ink)' : 'var(--paper)',
      cursor: 'pointer',
      padding: 0,
      transition: 'width .2s'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      padding: '8px 18px 18px',
      flexShrink: 0
    }
  }, i > 0 && /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg",
    onClick: () => setI(i - 1)
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-left",
    size: 17
  })), !last ? /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setI(i + 1)
  }, "Pr\xF3ximo ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  })) : /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: finish
  }, "Bora jogar! ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 17
  })))));
}
})(); } catch (e) { __ds_ns.__errors.push({ path: "quem-sou-eu/tour.jsx", error: String((e && e.message) || e) }); }

// scratch/bg-options/background.jsx
try { (() => {
// Camaleão — Background variants (chosen: halftone-corners, dot-grid)
// Usage: <CamaleaoBackground variant="halftone-corners" /> as first child of a
// position:relative container — it renders an absolutely-positioned, pointer-events:none
// layer that sits over the paper background.

function CamaleaoBackground({
  variant = 'halftone-corners'
}) {
  const styles = {
    'halftone-corners': {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      opacity: 0.5,
      backgroundImage: 'radial-gradient(circle, var(--ink) 1.4px, transparent 1.6px), ' + 'radial-gradient(circle, var(--ink) 1.4px, transparent 1.6px)',
      backgroundSize: '9px 9px, 9px 9px',
      backgroundPosition: '0 0, 4.5px 4.5px',
      WebkitMaskImage: 'radial-gradient(ellipse 260px 260px at 100% 0%, black 0%, transparent 70%), ' + 'radial-gradient(ellipse 260px 260px at 0% 100%, black 0%, transparent 70%)',
      maskImage: 'radial-gradient(ellipse 260px 260px at 100% 0%, black 0%, transparent 70%), ' + 'radial-gradient(ellipse 260px 260px at 0% 100%, black 0%, transparent 70%)'
    },
    'dot-grid': {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      opacity: 0.35,
      backgroundImage: 'radial-gradient(circle, var(--ink-faint) 1px, transparent 1.3px)',
      backgroundSize: '22px 22px'
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    style: styles[variant]
  });
}
Object.assign(window, {
  CamaleaoBackground
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "scratch/bg-options/background.jsx", error: String((e && e.message) || e) }); }

// scratch/bg-options/festa-a.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Festa — Landing, Join, Lobby  (consumes the design-system bundle)
const DS = window.CamaleODesignSystem_e6cc17;
const {
  Button,
  Input,
  Avatar,
  Badge,
  Card,
  Icon,
  GameHeader,
  PlayerCard
} = DS;
const IC = '../assets/icons';
const Ico = p => /*#__PURE__*/React.createElement(Icon, _extends({
  basePath: IC
}, p));
const FCOLORS = ['tomato', 'marigold', 'teal', 'indigo', 'magenta', 'sky', 'plum', 'olive'];
const FCOLOR_HEX = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};

// ── Landing ──────────────────────────────────────────────────
function FLanding({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 40,
      left: 26
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "A",
    color: "marigold",
    size: 50,
    tilt: -12
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 96,
      right: 28
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "Z",
    color: "teal",
    size: 44,
    tilt: 10
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 70,
      right: 34
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "?",
    color: "indigo",
    size: 40,
    tilt: -8
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "impostor"
  }, "Jogo de impostor"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '14px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 66,
      lineHeight: 0.92,
      letterSpacing: '-0.04em',
      color: 'var(--ink)'
    }
  }, "Camale", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--tomato)'
    }
  }, "\xE3"), "o"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '16px 0 0',
      fontSize: 17,
      lineHeight: 1.4,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      maxWidth: 300
    }
  }, "Junta a galera, distribui os segredos e descobre quem est\xE1 mentindo.")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 32,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Input, {
    defaultValue: "Bia",
    placeholder: "Seu nome"
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('lobby')
  }, "Criar sala ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 20
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      marginTop: 22,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      justifyContent: 'center',
      color: 'var(--ink-soft)',
      fontSize: 13,
      fontWeight: 500
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "link",
    size: 15,
    color: "var(--ink-soft)"
  }), "Tem um convite? Toque no link do host"));
}

// ── Join ─────────────────────────────────────────────────────
function FJoin({
  go
}) {
  const [nick, setNick] = React.useState('');
  const [color, setColor] = React.useState('teal');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, "Sala XK4P"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '12px 0 0',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: '-0.03em',
      color: 'var(--ink)'
    }
  }, "Quem \xE9 voc\xEA?")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: nick || '?',
    color: color,
    size: 100,
    tilt: -4
  })), /*#__PURE__*/React.createElement(Input, {
    value: nick,
    onChange: e => setNick(e.target.value),
    placeholder: "Seu nome",
    align: "center",
    autoFocus: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Escolha sua cor")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      justifyItems: 'center'
    }
  }, FCOLORS.map(c => {
    const on = color === c;
    return /*#__PURE__*/React.createElement("button", {
      key: c,
      type: "button",
      onClick: () => setColor(c),
      "aria-label": c,
      style: {
        width: 46,
        height: 46,
        borderRadius: 14,
        cursor: 'pointer',
        background: FCOLOR_HEX[c],
        border: '2.5px solid var(--ink)',
        boxShadow: on ? '0 0 0 3px var(--paper), 0 0 0 5.5px var(--ink)' : '3px 3px 0 var(--ink)',
        transform: on ? 'translate(-1px,-1px)' : 'none',
        transition: 'transform .12s, box-shadow .12s'
      }
    });
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 28
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    fullWidth: true,
    size: "lg",
    disabled: !nick.trim(),
    onClick: () => go('lobby')
  }, "Entrar na sala")));
}

// ── Lobby ────────────────────────────────────────────────────
function FModeCard({
  tag,
  name,
  desc,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement(Card, {
    variant: on ? 'gold' : 'default',
    interactive: true,
    padding: 14,
    onClick: onClick,
    shadow: true,
    style: {
      boxShadow: on ? 'var(--shadow-hard)' : 'var(--shadow-hard-sm)',
      transform: on ? 'none' : 'translate(2px,2px)',
      textAlign: 'left',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: on ? 'paper' : 'neutral'
  }, tag), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 19,
      letterSpacing: '-0.02em',
      marginTop: 8
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13.5,
      color: 'var(--ink-soft)',
      marginTop: 3,
      lineHeight: 1.35,
      fontWeight: 500
    }
  }, desc));
}
function FChip({
  children,
  on,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13.5,
      cursor: 'pointer',
      padding: '8px 14px',
      borderRadius: 11,
      border: '2.5px solid var(--ink)',
      background: on ? 'var(--ink)' : 'var(--paper)',
      color: on ? 'var(--paper)' : 'var(--ink)',
      boxShadow: on ? 'none' : '2px 2px 0 var(--ink)',
      transform: on ? 'translate(2px,2px)' : 'none',
      transition: 'all .12s'
    }
  }, children);
}
function FLobby({
  go,
  players
}) {
  const [mode, setMode] = React.useState('word-hint');
  const [rule, setRule] = React.useState('A');
  const [source, setSource] = React.useState('lib');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement(GameHeader, {
    eyebrow: "Sala",
    title: "XK4P",
    action: /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm"
    }, /*#__PURE__*/React.createElement(Ico, {
      name: "copy",
      size: 16
    }), " Copiar")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, players.length, " na sala"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 12.5,
      fontWeight: 600,
      color: 'var(--ink-soft)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: 99,
      background: 'var(--teal)',
      border: '1.5px solid var(--ink)'
    }
  }), " ao vivo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, players.map((p, i) => /*#__PURE__*/React.createElement(PlayerCard, {
    key: p.id,
    nick: p.nick,
    color: p.color,
    connected: p.connected,
    isHost: p.isHost,
    isMe: p.isMe,
    tilt: i % 2 ? 4 : -4,
    iconBasePath: IC
  })))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Config do host")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 1",
    name: "Palavra & Dica",
    desc: "Civis recebem a palavra. O impostor, s\xF3 uma dica.",
    on: mode === 'word-hint',
    onClick: () => setMode('word-hint')
  }), /*#__PURE__*/React.createElement(FModeCard, {
    tag: "Modo 2",
    name: "Impostor Disfar\xE7ado",
    desc: "Todos recebem um nome. Um destoa \u2014 e nem sabe.",
    on: mode === 'hidden-name',
    onClick: () => setMode('hidden-name')
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Conte\xFAdo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: source === 'lib',
    onClick: () => setSource('lib')
  }, "Biblioteca"), /*#__PURE__*/React.createElement(FChip, {
    on: source === 'host',
    onClick: () => setSource('host')
  }, "Host digita"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Regra de vit\xF3ria")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'A',
    onClick: () => setRule('A')
  }, "Pegou, perdeu"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'B',
    onClick: () => setRule('B')
  }, "\xDAltima chance"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'C',
    onClick: () => setRule('C')
  }, "Passou batido"), /*#__PURE__*/React.createElement(FChip, {
    on: rule === 'D',
    onClick: () => setRule('D')
  }, "Empate")))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 20px 26px'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    fullWidth: true,
    size: "lg",
    onClick: () => go('clue')
  }, "Come\xE7ar o jogo ", /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 19
  }))));
}
Object.assign(window, {
  FLanding,
  FJoin,
  FLobby
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "scratch/bg-options/festa-a.jsx", error: String((e && e.message) || e) }); }

// scratch/bg-options/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "scratch/bg-options/ios-frame.jsx", error: String((e && e.message) || e) }); }

// scratch/mode-carousel/ModeCarousel.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — ModeCarousel (v4)
// Carrossel de modos de jogo: 1 cor por modo, ícone em marca d'água
// no canto sup. direito + trama halftone. Selecionado = cor cheia e
// aceso; não-selecionados = mesma cor clareada e opacos. Sem check.
//
// Deps: React, Badge (do design-system), e um <Ico> baseado em
// lucide-static (incluído abaixo). Exporta ModeCarousel + MODES p/ window.
// ───────────────────────────────────────────────────────────────

// Ícone via lucide-static (biblioteca completa) — máscara com currentColor.
// Em produção troque por <Icon basePath="assets/icons"> do bundle se preferir.
const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({
  name,
  size = 20,
  color = 'var(--ink)',
  style
}) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  });
}

// Os 4 modos. Ícones = conjunto "A" (literais).
const MODES = [{
  id: 'word-hint',
  name: 'Palavra & Dica',
  desc: 'Civis recebem a palavra. O impostor, só uma dica.',
  color: 'marigold',
  icon: 'lightbulb'
}, {
  id: 'hidden-name',
  name: 'Impostor Disfarçado',
  desc: 'Todos recebem um nome. Um destoa — e nem sabe.',
  color: 'tomato',
  icon: 'venetian-mask'
}, {
  id: 'theme',
  name: 'Tema Secreto',
  desc: 'Civis sabem o tema. O impostor improvisa.',
  color: 'indigo',
  icon: 'key-round'
}, {
  id: 'teammates',
  name: 'Quem Conhece Melhor',
  desc: 'Em times: quem responde igual ao colega pontua.',
  color: 'teal',
  icon: 'heart-handshake'
}];
function ModeCard({
  m,
  index,
  selected,
  onSelect
}) {
  const on = selected;
  const fullColor = `var(--${m.color})`;
  const mutedBg = `color-mix(in oklch, var(--${m.color}) 16%, var(--paper) 84%)`;
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => onSelect(m.id),
    style: {
      position: 'relative',
      overflow: 'hidden',
      flex: '0 0 auto',
      width: 208,
      scrollSnapAlign: 'start',
      textAlign: 'left',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      background: on ? fullColor : mutedBg,
      color: 'var(--ink)',
      opacity: on ? 1 : 0.5,
      border: '2.5px solid var(--ink)',
      borderRadius: 18,
      boxShadow: on ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: on ? 'translate(-1px,-1px) scale(1.02)' : 'translate(2px,2px) scale(1)',
      padding: 15,
      transition: 'all .16s ease'
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      top: -16,
      right: -12,
      transform: 'rotate(-12deg)',
      opacity: on ? 0.26 : 0.15,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: m.icon,
    size: 104,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      opacity: on ? 0.45 : 0.18,
      backgroundImage: 'radial-gradient(circle, var(--ink) 1px, transparent 1.3px)',
      backgroundSize: '10px 10px',
      WebkitMaskImage: 'radial-gradient(ellipse 150px 150px at 100% 0%, black 0%, transparent 70%)',
      maskImage: 'radial-gradient(ellipse 150px 150px at 100% 0%, black 0%, transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      width: 42,
      height: 42,
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: on ? '2px 2px 0 var(--ink)' : 'none',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: m.icon,
    size: 20,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: on ? 'paper' : 'neutral'
  }, `Modo ${index + 1}`)), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: '-0.02em',
      marginTop: 8,
      lineHeight: 1.05
    }
  }, m.name), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      fontSize: 13,
      color: on ? 'var(--ink)' : 'var(--ink-soft)',
      marginTop: 5,
      lineHeight: 1.35,
      fontWeight: 500
    }
  }, m.desc));
}
function ModeCarousel({
  modes = MODES,
  value,
  onSelect
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      overflowX: 'auto',
      margin: '0 -18px',
      padding: '2px 18px 8px',
      scrollSnapType: 'x mandatory',
      WebkitOverflowScrolling: 'touch'
    }
  }, modes.map((m, i) => /*#__PURE__*/React.createElement(ModeCard, {
    key: m.id,
    m: m,
    index: i,
    selected: value === m.id,
    onSelect: onSelect
  })));
}
Object.assign(window, {
  ModeCarousel,
  ModeCard,
  MODES,
  Ico
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "scratch/mode-carousel/ModeCarousel.jsx", error: String((e && e.message) || e) }); }

// scratch/mode-carousel/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "scratch/mode-carousel/ios-frame.jsx", error: String((e && e.message) || e) }); }

// tours-modos/tours-modos.jsx
try { (() => {
// ───────────────────────────────────────────────────────────────
// Camaleão — Tours de onboarding de TODOS os modos (data-driven)
// Um registro TOURS keyed por id de modo. O componente TourSheet é o
// mesmo pra todos; só os dados mudam. Carregado por tours-modos.html.
// ───────────────────────────────────────────────────────────────

const LUCIDE = 'https://unpkg.com/lucide-static@latest/icons';
function Ico({
  name,
  size = 20,
  color = 'var(--ink)',
  style
}) {
  const url = `url(${LUCIDE}/${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color,
      WebkitMask: `${url} center / contain no-repeat`,
      mask: `${url} center / contain no-repeat`,
      ...style
    }
  });
}
const PCOLOR = {
  tomato: '#E14B33',
  marigold: '#F4B53F',
  teal: '#1E8F76',
  indigo: '#3A47A6',
  magenta: '#C0418A',
  sky: '#3E8FD0',
  plum: '#7A4FB5',
  olive: '#8A9A3B'
};
function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  onClick,
  style
}) {
  const [p, setP] = React.useState(false);
  const pads = {
      sm: '8px 16px',
      md: '13px 22px',
      lg: '16px 26px'
    },
    fs = {
      sm: 14,
      md: 16,
      lg: 18
    };
  const skins = {
    primary: {
      background: 'var(--ink)',
      color: 'var(--paper)'
    },
    accent: {
      background: 'var(--tomato)',
      color: 'var(--ink)'
    },
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    secondary: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--ink-soft)',
      border: '2.5px solid transparent',
      noShadow: true
    }
  };
  const sk = skins[variant];
  const noSh = sk.noShadow;
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    onClick: onClick,
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    onMouseLeave: () => setP(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: full ? '100%' : 'auto',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      border: sk.border || '2.5px solid var(--ink)',
      borderRadius: 14,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      boxShadow: noSh ? 'none' : p ? '1px 1px 0 var(--ink)' : '4px 4px 0 var(--ink)',
      transform: !noSh && p ? 'translate(2px,2px)' : 'none',
      transition: 'transform .12s, box-shadow .12s',
      padding: pads[size],
      fontSize: fs[size],
      ...sk,
      ...style
    }
  }, children);
}
function Badge({
  children,
  tone = 'gold',
  style
}) {
  const tones = {
    gold: {
      background: 'var(--marigold)',
      color: 'var(--ink)'
    },
    neutral: {
      background: 'var(--paper-3)',
      color: 'var(--ink)'
    },
    paper: {
      background: 'var(--paper)',
      color: 'var(--ink)'
    },
    teal: {
      background: 'var(--teal)',
      color: 'var(--paper)'
    },
    tomato: {
      background: 'var(--tomato)',
      color: 'var(--paper)'
    },
    indigo: {
      background: 'var(--indigo)',
      color: 'var(--paper)'
    },
    plum: {
      background: '#7A4FB5',
      color: 'var(--paper)'
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 8,
      border: '2px solid var(--ink)',
      fontFamily: 'var(--font-display)',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...tones[tone],
      ...style
    }
  }, children);
}
function Avatar({
  nick = '?',
  color = 'tomato',
  size = 44,
  shadow = true,
  tilt = 0,
  ring = false
}) {
  const init = (nick || '?').slice(0, 1).toUpperCase(),
    hex = PCOLOR[color] || color,
    sh = Math.max(2, Math.round(size * 0.07));
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      boxSizing: 'border-box',
      background: hex,
      color: 'var(--ink)',
      border: ring ? '3.5px solid var(--ink)' : '2.5px solid var(--ink)',
      borderRadius: Math.round(size * 0.32),
      boxShadow: shadow ? `${sh}px ${sh}px 0 var(--ink)` : 'none',
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: Math.round(size * 0.42),
      letterSpacing: '-0.02em',
      transform: tilt ? `rotate(${tilt}deg)` : 'none',
      flexShrink: 0
    }
  }, init);
}
function IconBtn({
  name,
  label,
  onClick
}) {
  const [p, setP] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": label,
    onClick: onClick,
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    onMouseLeave: () => setP(false),
    style: {
      width: 38,
      height: 38,
      borderRadius: 12,
      border: '2.5px solid var(--ink)',
      background: 'rgba(255,255,255,0.16)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
      boxShadow: p ? '1px 1px 0 var(--ink)' : '2px 2px 0 var(--ink)',
      transform: p ? 'translate(1px,1px)' : 'none',
      transition: 'all .12s'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: name,
    size: 18,
    color: "var(--paper)"
  }));
}

// ── ilustrações por passo (reutilizáveis entre modos) ──
function MiniCard({
  bg = 'var(--paper)',
  fg = 'var(--ink)',
  label,
  value,
  w
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      background: bg,
      border: '2.5px solid var(--ink)',
      borderRadius: 14,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: '12px 14px',
      minWidth: w || 96
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: fg,
      opacity: 0.7
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 17,
      color: fg,
      marginTop: 4,
      lineHeight: 1.05
    }
  }, value));
}
function StepArt({
  kind
}) {
  if (kind === 'avatars3') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      justifyContent: 'center'
    }
  }, [['Bia', 'indigo', -6, true], ['Léo', 'tomato', 0, false], ['Ana', 'teal', 6, false]].map(([n, c, t, r], i) => /*#__PURE__*/React.createElement(Avatar, {
    key: i,
    nick: n,
    color: c,
    size: 56,
    tilt: t,
    ring: r
  })));
  if (kind === 'twocards') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(MiniCard, {
    bg: "var(--marigold)",
    label: "Civis",
    value: "A palavra"
  }), /*#__PURE__*/React.createElement(MiniCard, {
    bg: "var(--tomato)",
    fg: "var(--paper)",
    label: "Impostor",
    value: "S\xF3 a dica"
  }));
  if (kind === 'onecard') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(MiniCard, {
    bg: "var(--paper-2)",
    label: "Voc\xEA recebe",
    value: "Um nome s\xF3",
    w: 150
  }));
  if (kind === 'names') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center',
      flexWrap: 'wrap'
    }
  }, ['Messi', 'Messi', 'Messi', 'Neymar'].map((n, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 14,
      padding: '7px 12px',
      borderRadius: 10,
      border: '2.5px solid var(--ink)',
      background: i === 3 ? 'var(--tomato)' : 'var(--paper)',
      color: i === 3 ? 'var(--paper)' : 'var(--ink)',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, n)));
  if (kind === 'turns') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "Bia",
    color: "indigo",
    size: 40
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: 99,
      padding: '6px 12px',
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 13,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, "\"cantora...\""), /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement(Avatar, {
    nick: "L\xE9o",
    color: "tomato",
    size: 40
  }));
  if (kind === 'chat') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 7,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      background: 'var(--paper)',
      border: '2.5px solid var(--ink)',
      borderRadius: '14px 14px 14px 4px',
      padding: '7px 12px',
      fontWeight: 600,
      fontSize: 13,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, "\"Como ele joga?\""), /*#__PURE__*/React.createElement("span", {
    style: {
      background: 'var(--marigold)',
      border: '2.5px solid var(--ink)',
      borderRadius: '14px 14px 4px 14px',
      padding: '7px 12px',
      fontWeight: 600,
      fontSize: 13,
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, "\"Ahn... bem?\""));
  if (kind === 'qtypes') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      alignItems: 'center'
    }
  }, [['Sobre um colega', 'gold'], ['Sobre o time', 'teal'], ['Sobre um alvo', 'tomato']].map(([t, tone], i) => /*#__PURE__*/React.createElement(Badge, {
    key: i,
    tone: tone
  }, t)));
  if (kind === 'scoring') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(MiniCard, {
    label: "2 de 3",
    value: "+5"
  }), /*#__PURE__*/React.createElement(MiniCard, {
    bg: "var(--marigold)",
    label: "os 3!",
    value: "+10"
  }));
  if (kind === 'vote') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 9,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, [['Léo', 'tomato'], ['Ana', 'teal'], ['Rafa', 'marigold']].map(([n, c], i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: n,
    color: c,
    size: i === 0 ? 52 : 44,
    ring: i === 0
  }), i === 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: -6,
      right: -6,
      width: 20,
      height: 20,
      borderRadius: 99,
      background: 'var(--ink)',
      border: '2px solid var(--paper)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "check",
    size: 11,
    color: "var(--paper)"
  })))));
  if (kind === 'revealAB') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      background: 'var(--indigo)',
      border: '2.5px solid var(--ink)',
      borderRadius: 12,
      boxShadow: '3px 3px 0 var(--ink)',
      padding: '10px 13px'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "eye",
    size: 16,
    color: "var(--paper)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 14,
      color: 'var(--paper)'
    }
  }, "Time A")), /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      background: 'var(--paper-2)',
      border: '2.5px solid var(--ink)',
      borderRadius: 12,
      padding: '10px 13px'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "eye-off",
    size: 16,
    color: "var(--ink-soft)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 14,
      color: 'var(--ink-soft)'
    }
  }, "Time B")));
  if (kind === 'revealMask') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "L\xE9o",
    color: "tomato",
    size: 64,
    tilt: -4
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      bottom: -8,
      left: '50%',
      transform: 'translateX(-50%)'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "tomato"
  }, "Era o impostor"))));
  if (kind === 'list10') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 5,
      alignItems: 'stretch',
      maxWidth: 220,
      margin: '0 auto'
    }
  }, [1, 2, 3].map(n => /*#__PURE__*/React.createElement("div", {
    key: n,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      background: 'var(--paper)',
      border: '2px solid var(--ink)',
      borderRadius: 10,
      padding: '6px 10px',
      boxShadow: '2px 2px 0 var(--ink)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 14,
      width: 16
    }
  }, n), /*#__PURE__*/React.createElement("span", {
    style: {
      height: 8,
      borderRadius: 4,
      background: 'var(--paper-3)',
      flex: 1
    }
  }))));
  if (kind === 'pending') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(MiniCard, {
    bg: "var(--paper-2)",
    label: "Pendente",
    value: "\"Nova D\xE9lhi?\"",
    w: 180
  }));
  if (kind === 'doubt') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    nick: "L\xE9o",
    color: "tomato",
    size: 48
  }), /*#__PURE__*/React.createElement(Badge, {
    tone: "tomato"
  }, "Duvido!"), /*#__PURE__*/React.createElement(Avatar, {
    nick: "Ana",
    color: "teal",
    size: 48
  }));
  if (kind === 'lives') return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "heart",
    size: 28,
    color: "var(--tomato)"
  }), /*#__PURE__*/React.createElement(Ico, {
    name: "heart",
    size: 28,
    color: "var(--tomato)"
  }), /*#__PURE__*/React.createElement(Ico, {
    name: "heart",
    size: 28,
    color: "var(--paper-3)"
  }));
  return null;
}

// ══════════════════════════════════════════════════════════════
// REGISTRO — um objeto por modo. Adicionar modo = adicionar entrada.
// ══════════════════════════════════════════════════════════════
const TOURS = {
  'word-hint': {
    id: 'word-hint',
    mode: 'Palavra & Dica',
    short: 'Palavra & Dica',
    accent: 'tomato',
    icon: 'lightbulb',
    steps: [{
      icon: 'venetian-mask',
      tag: 'O jogo',
      title: 'Ache o impostor',
      body: 'Todos recebem a mesma palavra secreta — menos um. Descubram quem está blefando.',
      art: 'twocards'
    }, {
      icon: 'eye',
      tag: 'Seu card',
      title: 'Palavra ou dica',
      body: 'Civis veem a palavra. O impostor vê só uma dica vaga e precisa fingir que sabe.',
      art: 'twocards'
    }, {
      icon: 'megaphone',
      tag: 'As dicas',
      title: 'Um de cada vez',
      body: 'Em turnos, cada um dá uma dica sobre a palavra — sem entregar de graça pro impostor.',
      art: 'turns'
    }, {
      icon: 'vote',
      tag: 'A decisão',
      title: 'Votem e revelem',
      body: 'Discutam, votem em quem acham que é o impostor, e descubram se acertaram.',
      art: 'vote'
    }]
  },
  'hidden-name': {
    id: 'hidden-name',
    mode: 'Impostor Disfarçado',
    short: 'Impostor Disfarçado',
    accent: 'plum',
    icon: 'venetian-mask',
    steps: [{
      icon: 'users',
      tag: 'O jogo',
      title: 'Um nome destoa',
      body: 'Todo mundo recebe um nome parecido. Um recebe o diferente — e nem sabe que é o impostor.',
      art: 'names'
    }, {
      icon: 'id-card',
      tag: 'Seu card',
      title: 'Você vê um nome',
      body: 'Pode ser o nome do grupo... ou o que destoa. Você não sabe qual dos dois é o seu caso.',
      art: 'onecard'
    }, {
      icon: 'message-circle',
      tag: 'A rodada',
      title: 'Investiguem',
      body: 'Façam perguntas sobre "seu" nome. Quem estiver perdido vai se enrolar nas respostas.',
      art: 'chat'
    }, {
      icon: 'vote',
      tag: 'A decisão',
      title: 'Votem e revelem',
      body: 'Apontem quem parece deslocado. No fim, o disfarce cai.',
      art: 'vote'
    }]
  },
  'quem-conhece': {
    id: 'quem-conhece',
    mode: 'Quem te Conhece Melhor',
    short: 'Quem te Conhece',
    accent: 'indigo',
    icon: 'users-round',
    steps: [{
      icon: 'users-round',
      tag: 'O objetivo',
      title: 'Pensem igual',
      body: 'Vocês jogam em times fixos de 3. A cada pergunta, quanto mais parecidas as respostas do time, mais pontos.',
      art: 'avatars3'
    }, {
      icon: 'layers',
      tag: 'As perguntas',
      title: 'Três tipos',
      body: 'Toda rodada cai um destes tipos. O app avisa qual é com uma etiqueta colorida no topo.',
      art: 'qtypes'
    }, {
      icon: 'scale',
      tag: 'Pontuação',
      title: 'O app julga sozinho',
      body: 'Nada de voto nem juiz. O servidor compara as respostas do time e distribui os pontos.',
      art: 'scoring'
    }, {
      icon: 'eye',
      tag: 'A virada',
      title: 'Revelação encenada',
      body: 'Quando todos responderem, o host revela um time por vez — dá tempo da galera rir. Quem começa alterna a cada rodada.',
      art: 'revealAB'
    }]
  },
  'top10': {
    id: 'top10',
    mode: 'Top 10 & Duvido',
    short: 'Top 10',
    accent: 'teal',
    icon: 'list-ordered',
    steps: [{
      icon: 'eye-off',
      tag: 'O jogo',
      title: 'Uma lista secreta',
      body: 'Um tema é revelado a todos (ex.: cidades mais populosas). Os 10 itens da lista só o servidor conhece.',
      art: 'list10'
    }, {
      icon: 'megaphone',
      tag: 'Sua vez',
      title: 'Diga um item',
      body: 'Em turnos, cada um fala um item que acha que está na lista. Ninguém sabe se é verdade — nem o servidor revela na hora.',
      art: 'pending'
    }, {
      icon: 'shield-alert',
      tag: 'Duvido!',
      title: 'Aposte que é blefe',
      body: 'A qualquer momento, com uma resposta pendente, alguém pode gritar "Duvido!". Errou a aposta, perde uma vida — dos dois lados.',
      art: 'doubt'
    }, {
      icon: 'heart',
      tag: 'As vidas',
      title: 'Última vida, fora',
      body: 'Cada um começa com vidas (padrão 1). Quem fica de pé vence — e no fim a lista inteira é revelada, com quem blefou e quem caiu.',
      art: 'lives'
    }]
  }
};
const TOUR_ORDER = ['word-hint', 'hidden-name', 'quem-conhece', 'top10'];

// ══════════════════════════════════════════════════════════════
// TourSheet — igual pra todos os modos
// ══════════════════════════════════════════════════════════════
function TourSheet({
  open,
  onClose,
  tour
}) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (open) setI(0);
  }, [open, tour]);
  const steps = tour.steps,
    last = i === steps.length - 1,
    s = steps[i];
  const finish = () => {
    try {
      localStorage.setItem('camaleao:tour:' + tour.id, '1');
    } catch (e) {}
    onClose();
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: finish,
    style: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(33,27,20,0.5)',
      zIndex: 50,
      opacity: open ? 1 : 0,
      pointerEvents: open ? 'auto' : 'none',
      transition: 'opacity .26s ease'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 60,
      background: 'var(--paper)',
      borderTop: '3px solid var(--ink)',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      display: 'flex',
      flexDirection: 'column',
      transform: open ? 'translateY(0)' : 'translateY(101%)',
      transition: 'transform .32s cubic-bezier(0.2,0,0.1,1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px 4px',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: tour.accent
  }, tour.draft ? 'Rascunho' : 'Como jogar'), /*#__PURE__*/React.createElement("button", {
    onClick: finish,
    "aria-label": "Fechar",
    style: {
      width: 32,
      height: 32,
      borderRadius: 10,
      border: '2.5px solid var(--ink)',
      background: 'var(--paper)',
      boxShadow: '2px 2px 0 var(--ink)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "x",
    size: 15
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 22px 4px',
      minHeight: 300
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 60,
      height: 60,
      borderRadius: 17,
      border: '3px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-4deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: s.icon,
    size: 28,
    color: "var(--ink)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--ink-soft)'
    }
  }, s.tag), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 28,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '6px 0 0'
    }
  }, s.title), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      fontWeight: 500,
      lineHeight: 1.45,
      color: 'var(--ink-soft)',
      margin: '10px auto 20px',
      maxWidth: 300
    }
  }, s.body)), /*#__PURE__*/React.createElement(StepArt, {
    kind: s.art
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7,
      justifyContent: 'center',
      padding: '18px 0 6px',
      flexShrink: 0
    }
  }, steps.map((_, k) => /*#__PURE__*/React.createElement("button", {
    key: k,
    onClick: () => setI(k),
    "aria-label": 'Passo ' + (k + 1),
    style: {
      width: k === i ? 26 : 11,
      height: 11,
      borderRadius: 99,
      border: '2px solid var(--ink)',
      background: k === i ? 'var(--ink)' : 'var(--paper)',
      cursor: 'pointer',
      padding: 0,
      transition: 'width .2s'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      padding: '8px 18px 18px',
      flexShrink: 0
    }
  }, i > 0 && /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg",
    onClick: () => setI(i - 1)
  }, /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-left",
    size: 17
  })), !last ? /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setI(i + 1)
  }, "Pr\xF3ximo ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 17
  })) : /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: finish
  }, tour.draft ? 'Fechar' : 'Bora jogar!', " ", !tour.draft && /*#__PURE__*/React.createElement(Ico, {
    name: "play",
    size: 17
  })))));
}

// ── tela do modo (fundo) parametrizada pelo tour ──
function accentHex(a) {
  return {
    tomato: 'var(--tomato)',
    plum: '#7A4FB5',
    indigo: 'var(--indigo)',
    teal: 'var(--teal)'
  }[a] || 'var(--tomato)';
}
function ModeScreen({
  tour,
  autoOpen,
  onSeenChange
}) {
  const [open, setOpen] = React.useState(autoOpen);
  React.useEffect(() => {
    setOpen(autoOpen);
  }, [autoOpen, tour]);
  const seen = (() => {
    try {
      return localStorage.getItem('camaleao:tour:' + tour.id) === '1';
    } catch (e) {
      return false;
    }
  })();
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--paper)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      background: accentHex(tour.accent),
      borderBottom: '2.5px solid var(--ink)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 10.5,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--paper)',
      opacity: 0.85
    }
  }, "Modo"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 20,
      color: 'var(--paper)',
      lineHeight: 1.05,
      marginTop: 1
    }
  }, tour.mode)), /*#__PURE__*/React.createElement(IconBtn, {
    name: "help-circle",
    label: "Como jogar",
    onClick: () => setOpen(true)
  })), /*#__PURE__*/React.createElement("div", {
    className: "scrollarea",
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '22px 18px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 64,
      height: 64,
      borderRadius: 18,
      border: '3px solid var(--ink)',
      background: 'var(--marigold)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '4px 4px 0 var(--ink)',
      transform: 'rotate(-4deg)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    name: tour.icon,
    size: 30,
    color: "var(--ink)"
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '-0.03em',
      color: 'var(--ink)',
      margin: '18px 0 0'
    }
  }, tour.mode), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14.5,
      color: 'var(--ink-soft)',
      fontWeight: 500,
      margin: '12px 0 0',
      maxWidth: 280,
      lineHeight: 1.45
    }
  }, "Tela do modo. O tour ", seen ? 'já foi visto' : 'abre na 1ª vez', " \u2014 toque no ", /*#__PURE__*/React.createElement("strong", null, "?"), " pra rever quando quiser.")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px 18px',
      flexShrink: 0,
      borderTop: '2px solid var(--paper-3)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg"
  }, "Entrar no modo ", /*#__PURE__*/React.createElement(Ico, {
    name: "arrow-right",
    size: 18
  }))), /*#__PURE__*/React.createElement(TourSheet, {
    open: open,
    onClose: () => {
      setOpen(false);
      onSeenChange && onSeenChange();
    },
    tour: tour
  }));
}

// ── app com seletor de modo ──
function App() {
  const [modeId, setModeId] = React.useState('word-hint');
  const [tick, setTick] = React.useState(0);
  const tour = TOURS[modeId];
  const seen = (() => {
    try {
      return localStorage.getItem('camaleao:tour:' + modeId) === '1';
    } catch (e) {
      return false;
    }
  })();
  // ao trocar de modo, abre o tour automaticamente se ainda não foi visto
  const [autoOpen, setAutoOpen] = React.useState(!seen);
  React.useEffect(() => {
    const s = (() => {
      try {
        return localStorage.getItem('camaleao:tour:' + modeId) === '1';
      } catch (e) {
        return false;
      }
    })();
    setAutoOpen(!s);
  }, [modeId, tick]);
  React.useEffect(() => {
    const rail = document.getElementById('flow');
    rail.innerHTML = '';
    TOUR_ORDER.forEach(id => {
      const t = TOURS[id];
      const b = document.createElement('button');
      b.textContent = t.short + (t.draft ? ' ·rascunho' : '');
      b.dataset.on = String(modeId === id);
      b.onclick = () => setModeId(id);
      rail.appendChild(b);
    });
    const reset = document.getElementById('resetbtn');
    if (reset) reset.onclick = () => {
      try {
        localStorage.removeItem('camaleao:tour:' + modeId);
      } catch (e) {}
      setTick(t => t + 1);
    };
  }, [modeId]);
  return /*#__PURE__*/React.createElement(ModeScreen, {
    key: modeId + ':' + tick,
    tour: tour,
    autoOpen: autoOpen,
    onSeenChange: () => setTick(t => t + 1)
  });
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "tours-modos/tours-modos.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.GameHeader = __ds_scope.GameHeader;

__ds_ns.PlayerCard = __ds_scope.PlayerCard;

__ds_ns.SecretCard = __ds_scope.SecretCard;

__ds_ns.VoteOption = __ds_scope.VoteOption;

})();
