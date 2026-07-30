**Input** — single-line text field; the only text-entry primitive. "Sunken paper" look: thick ink border, inset shadow at rest, hard offset shadow on focus.

```jsx
<Input value={nick} onChange={e => setNick(e.target.value)} placeholder="Seu nome" maxLength={32} autoFocus />
<Input value={code} onChange={e => setCode(e.target.value)} align="center" placeholder="CÓDIGO" />
<Input value={word} onChange={...} error />
```

Props: `error` (tomato border), `align` (`left` | `center`).
