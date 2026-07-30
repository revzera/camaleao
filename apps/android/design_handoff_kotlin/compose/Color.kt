package com.camaleao.ui.theme

import androidx.compose.ui.graphics.Color

// ─────────────────────────────────────────────────────────────
// Camaleão — Color tokens · "Festa" (risograph / board-game night)
// Warm printed-paper canvas, ink-black, saturated riso-ink accents.
// There is NO dark mode — this system is LIGHT only.
// ─────────────────────────────────────────────────────────────

// Paper surfaces (warm cream, three deepenings)
val Paper   = Color(0xFFF6EDDC) // page — warm bone
val Paper2  = Color(0xFFEFE3C9) // card alt / sunken panel
val Paper3  = Color(0xFFE2D2AE) // deepest tint — neutral chips, wells

// Ink
val Ink      = Color(0xFF211B14) // near-black warm — text, borders, shadow
val InkSoft  = Color(0xFF7A6C57) // muted warm — secondary text
val InkFaint = Color(0xFFA99A82) // placeholder / disabled

// Riso-ink accents (the printed palette)
val Tomato   = Color(0xFFE14B33) // primary accent · impostor · danger
val Marigold = Color(0xFFF4B53F) // highlight · tags · "selected"
val Teal     = Color(0xFF1E8F76) // success · presence · civilian win
val Indigo   = Color(0xFF3A47A6) // cool accent · info

// Player identity colors (8-swatch picker on join) — order matters
val PlayerTomato   = Color(0xFFE14B33)
val PlayerMarigold = Color(0xFFF4B53F)
val PlayerTeal     = Color(0xFF1E8F76)
val PlayerIndigo   = Color(0xFF3A47A6)
val PlayerMagenta  = Color(0xFFC0418A)
val PlayerSky      = Color(0xFF3E8FD0)
val PlayerPlum     = Color(0xFF7A4FB5)
val PlayerOlive    = Color(0xFF8A9A3B)

enum class PlayerColor(val color: Color) {
    TOMATO(PlayerTomato), MARIGOLD(PlayerMarigold), TEAL(PlayerTeal), INDIGO(PlayerIndigo),
    MAGENTA(PlayerMagenta), SKY(PlayerSky), PLUM(PlayerPlum), OLIVE(PlayerOlive);
}

// Semantic
val Success = Teal
val Danger  = Tomato
val Warning = Marigold
val Info    = Indigo

// Semantic roles
val RoleCivilian = Marigold // civilians hold the word
val RoleImpostor = Tomato   // the chameleon hiding in plain sight

// Semantic aliases — prefer these in components
val BgPage       = Paper
val BgCard       = Paper
val BgCardSunken = Paper2
val BgWell       = Paper3
val TextPrimary  = Ink
val TextSecondary = InkSoft
val BorderDefault = Ink
