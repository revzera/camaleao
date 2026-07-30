**SecretCard** — the centerpiece: each player's full-screen secret card, styled as a printed playing card. Starts as a tap-to-reveal cover (privacy), then shows the word (civilian, paper) or "Você é o impostor" + hint (impostor, tomato).

```jsx
<SecretCard role="civilian" word="Sabrina Carpenter" category="Pessoa" />
<SecretCard role="impostor" hint="diva pop" />
<SecretCard role="civilian" word="Praia" compact defaultRevealed />
```

`compact` shrinks it for placement above the clue input. The impostor card is tomato; civilian is paper.
