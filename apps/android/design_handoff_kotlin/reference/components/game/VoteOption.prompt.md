**VoteOption** — a big selectable candidate tile for the voting grid: a sticker avatar over the nick. Selected fills with the player's color and lifts into a deeper shadow.

```jsx
<VoteOption nick="Léo" color="tomato" selected={pick === 'leo'} onSelect={() => setPick('leo')} />
<VoteOption nick="Ana" color="teal" votes={2} onSelect={...} />
```

Use in a 2-column grid. Keep `votes={null}` during secret voting; pass a number to show tallies in the reveal.
