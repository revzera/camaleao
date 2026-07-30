**Avatar** — a squircle "sticker" tile: the player's color behind their initial, thick ink border, optional hard shadow + presence dot. Identity = initial + color (no photos).

```jsx
<Avatar nick="Bia" color="indigo" connected />
<Avatar nick="Léo" color="tomato" tilt={-5} size={56} />
<Avatar nick="Ana" color="teal" ring />        {/* selected / your turn */}
<Avatar nick="?" color="marigold" shadow={false} />
```

`color`: token name (`tomato` `marigold` `teal` `indigo` `magenta` `sky` `plum` `olive`) or any CSS color. `connected`: `true` teal · `false` muted · `null` none. `tilt` adds a playful rotation; `ring` thickens the border.
