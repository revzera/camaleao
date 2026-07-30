**Button** — the chunky tactile CTA: thick ink border + hard offset shadow that presses inward on click. Use for every action.

```jsx
<Button variant="accent" fullWidth size="lg">Criar sala</Button>
<Button variant="primary">Entrar na sala</Button>
<Button variant="secondary" size="sm">Copiar</Button>
<Button variant="ghost" size="sm">Pular turno (host)</Button>
```

Variants: `primary` (ink) · `accent` (tomato) · `gold` (marigold) · `teal` · `secondary` (paper outline) · `ghost`. Sizes: `sm` `md` `lg`. Props: `fullWidth`, `loading`, `disabled`. Pair with an `<Icon>` child for a leading/trailing glyph.
