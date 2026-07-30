**PlayerCard** — a roster row for the lobby and in-game lists. Composes Avatar + Badge on a bordered paper card.

```jsx
<PlayerCard nick="Bia" color="indigo" isMe isHost connected />
<PlayerCard nick="Ana" color="teal" isTurn badge={<Badge tone="success">Sua vez</Badge>} />
<PlayerCard nick="Rafa" color="plum" connected={false} />
```

`isTurn` fills the row marigold. `isHost` auto-adds the Host tag. Pass extra status via `badge`. Set `iconBasePath` to reach assets/icons.
