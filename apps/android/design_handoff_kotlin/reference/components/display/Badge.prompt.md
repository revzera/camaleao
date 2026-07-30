**Badge** — the printed-label "tag": a bordered uppercase chip. Doubles as the eyebrow label (SALA, FASE, HOST) and as role/status markers.

```jsx
<Badge tone="gold">Sala XK4P</Badge>
<Badge tone="impostor" icon={<Icon name="venetian-mask" size={11} color="var(--paper)" />}>Impostor</Badge>
<Badge tone="success">Sua vez</Badge>
<Badge tone="neutral">5 na sala</Badge>
```

Tones: `gold` `neutral` `impostor` `civilian` `success` `danger` `info` `paper`. Always uppercase, always bordered.
