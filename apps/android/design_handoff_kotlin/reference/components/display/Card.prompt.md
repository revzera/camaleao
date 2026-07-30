**Card** — bordered paper container with a hard offset shadow; the base surface. `accent`/`gold`/`teal` fill it with a riso ink; `sunken` is a quieter inset panel.

```jsx
<Card padding={20}>...</Card>
<Card variant="gold" tilt={-2} padding={16}>Modo selecionado</Card>
<Card variant="accent" padding={24}>Resultado</Card>
<Card variant="sunken" shadow={false}>As dicas</Card>
```

Default radius 18px. `interactive` makes it press into its shadow; `tilt` adds a playful rotation.
