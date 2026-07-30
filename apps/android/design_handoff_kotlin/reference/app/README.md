# Camaleão App — UI Kit ("Festa")

The **primary** UI kit: a high-fidelity, click-through recreation of the **Camaleão** mobile game in the **Festa** aesthetic (warm paper, ink borders, hard shadows, chunky type, riso inks), framed in an iPhone bezel. It **composes the design-system components** from the bundle (`window.CamaleODesignSystem_e6cc17`) — no primitives are reimplemented here.

## Run it
Open `index.html`. A pill rail above the phone jumps between the eight screens; the in-screen buttons also advance the flow (Criar sala → lobby → Começar o jogo → dicas → discussão → votação → palpite → resultado → jogar de novo).

## Screens
1. **Landing** — create a room; name field + "Criar sala", framed by tilted sticker avatars.
2. **Entrar** — join with a nick, an 8-color sticker picker, and a live avatar preview.
3. **Lobby** — colored header band, sticker roster, host config (mode cards, content source, win rule).
4. **Dicas** (`clueGiving`) — the secret playing-card on top, whose turn it is, the clue input on your turn, the running clue list.
5. **Discussão** — talk-out-loud prompt + clue recap; host "Abrir votação".
6. **Votação** — "Quem é o impostor?", chunky progress pips, a 2-column grid of candidate sticker tiles, post-vote confirmation.
7. **Palpite** (`impostorGuess`, rule B) — the impostor's word-guess; a waiting state for everyone else.
8. **Resultado** (`reveal`) — a poster verdict (teal / tomato), the impostor revealed, and the word vs. hint cards. Host "Jogar de novo".

## Files
- `index.html` — orchestrator: iOS frame, fixture data, screen switcher, flow rail. Links `styles.css` and loads `_ds_bundle.js`.
- `festa-a.jsx` — `FLanding`, `FJoin`, `FLobby` (+ local `FModeCard`, `FChip` compositions).
- `festa-b.jsx` — `FClue`, `FDiscussion`, `FVoting`, `FGuess`, `FReveal` (+ local `FClueRow`).
- `ios-frame.jsx` — iPhone device bezel (starter component).

## Notes
- All primitives (Button, Input, Avatar, Badge, Card, Icon, GameHeader, PlayerCard, SecretCard, VoteOption) come from the design-system bundle.
- The clue/discussion/voting/guess/reveal screens are not yet in the codebase; they follow the documented spec in the Festa language.
- Icons render as real Lucide glyphs in a browser; flat-DOM screenshot tools may show them as squares.
