**Icon** — monochrome Lucide glyph tinted to any ink via CSS mask. The system's single icon style (consistent 2px stroke). `name` maps to `assets/icons/<name>.svg`.

```jsx
<Icon name="crown" size={16} color="var(--ink-muted)" />
<Icon name="venetian-mask" size={28} />   {/* the impostor mask */}
<Icon name="vote" /> <Icon name="eye" /> <Icon name="users" />
```

Set `basePath` to the relative path of `assets/icons` from your file. Inherits `currentColor` by default.
