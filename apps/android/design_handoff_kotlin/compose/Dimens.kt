package com.camaleao.ui.theme

import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.Dp
import androidx.compose.foundation.shape.RoundedCornerShape

// ─────────────────────────────────────────────────────────────
// Camaleão — Spacing, radius, borders, elevation, motion · "Festa"
// The defining gesture: a THICK ink border + a HARD offset shadow
// (no blur). Press pushes the element INTO its shadow. Chunky radii.
//
// NOTE ON UNITS: the web design is specified in CSS px at a 390px-wide
// phone canvas. Compose dp maps 1:1 to CSS px here — use these values
// as dp directly. Do not scale.
// ─────────────────────────────────────────────────────────────

object Spacing {
    val s1: Dp = 4.dp
    val s2: Dp = 8.dp
    val s3: Dp = 12.dp
    val s4: Dp = 16.dp
    val s5: Dp = 20.dp
    val s6: Dp = 28.dp
    val s7: Dp = 40.dp
    val s8: Dp = 64.dp
}

object Radii {
    val xs    = RoundedCornerShape(8.dp)    // tags
    val input = RoundedCornerShape(13.dp)   // inputs, chips
    val btn   = RoundedCornerShape(14.dp)   // buttons
    val card  = RoundedCornerShape(18.dp)   // default card
    val lg    = RoundedCornerShape(22.dp)   // playing-card / spotlight panels
    val full  = RoundedCornerShape(percent = 50) // presence dots
    /** Avatar squircle radius is proportional: size * 0.32 */
    fun avatar(size: Dp) = RoundedCornerShape(size * 0.32f)
}

object Borders {
    val width: Dp     = 2.5.dp  // structural ink outline
    val widthThin: Dp = 2.dp
    val widthRing: Dp = 3.5.dp  // Avatar `ring` — selection / active turn
}

/** Elevation = hard offset shadow, NO blur. Offsets are x==y. */
object HardShadow {
    val sm: Dp      = 2.dp
    val default: Dp = 4.dp
    val lg: Dp      = 5.dp
    val pressed: Dp = 1.dp
    /** Press gesture: translate content by this, shadow shrinks to `pressed`. */
    val pressShift: Dp = 2.dp
}

object Layout {
    val phoneWidth: Dp = 390.dp
    val contentMax: Dp = 400.dp
    val tapMin: Dp     = 44.dp   // never go below this for hit targets
}

object Motion {
    const val DUR_PRESS_MS = 120
    const val DUR_BASE_MS  = 180
    // CSS cubic-bezier(0.2, 0, 0.1, 1) → Compose CubicBezierEasing(0.2f, 0f, 0.1f, 1f)
}
