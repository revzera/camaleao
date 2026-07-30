**IconButton** — squircle icon action (close, back, share, copy) with ink border + hard shadow. Pass a Lucide icon as children; always set `label`.

```jsx
<IconButton label="Fechar"><Icon name="x" /></IconButton>
<IconButton variant="accent" label="Compartilhar"><Icon name="share-2" color="var(--ink)" /></IconButton>
```

Variants: `surface` (paper, default), `accent` (tomato), `ghost`. Default 46px.
