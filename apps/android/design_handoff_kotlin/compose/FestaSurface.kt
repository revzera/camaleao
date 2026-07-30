package com.camaleao.ui.theme

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

// ─────────────────────────────────────────────────────────────
// Camaleão — the "Festa" surface gesture, as reusable modifiers.
//
// THE ONE RULE: depth is a THICK ink border + a HARD offset shadow with
// ZERO blur. Never use Material elevation / soft shadows anywhere in this
// app — that single substitution destroys the whole aesthetic.
// ─────────────────────────────────────────────────────────────

/**
 * Draws the hard offset shadow behind the element. No blur, no alpha —
 * a solid ink copy of the shape, offset down-right by [offset].
 *
 * Compose's `shadow()` cannot do this (it always blurs), so we draw it.
 */
fun Modifier.hardShadow(
    offset: Dp = HardShadow.default,
    shape: Shape,
    color: Color = Ink,
): Modifier = this.drawBehind {
    val dx = offset.toPx()
    val outline: Outline = shape.createOutline(
        Size(size.width, size.height), layoutDirection, this
    )
    translate(dx, dx) { drawOutline(outline, color = color) }
}

private inline fun androidx.compose.ui.graphics.drawscope.DrawScope.translate(
    dx: Float, dy: Float, block: androidx.compose.ui.graphics.drawscope.DrawScope.() -> Unit
) = androidx.compose.ui.graphics.drawscope.translate(dx, dy) { block() }

/**
 * The complete Festa surface: hard shadow + fill + thick ink border, clipped
 * to [shape]. This is the base for Card, Button, Input, Avatar, chips — the
 * whole system is this one treatment at different radii and fills.
 */
fun Modifier.festaSurface(
    fill: Color = Paper,
    shape: Shape = Radii.card,
    shadow: Dp = HardShadow.default,
    borderWidth: Dp = Borders.width,
    borderColor: Color = Ink,
): Modifier = this
    .then(if (shadow > 0.dp) Modifier.hardShadow(shadow, shape) else Modifier)
    .clip(shape)
    .background(fill)
    .border(borderWidth, borderColor, shape)

/**
 * The signature PRESS gesture: while held, the element moves
 * translate(+2dp, +2dp) and its shadow collapses 4dp → 1dp, so it visibly
 * sinks INTO its own shadow. Duration 120ms.
 *
 * Usage:
 *   val interaction = remember { MutableInteractionSource() }
 *   val press = rememberFestaPress(interaction)
 *   Box(Modifier.festaPressOffset(press).festaSurface(shadow = press.shadow))
 */
@Stable
class FestaPressState(val pressed: Boolean) {
    val shadow: Dp get() = if (pressed) HardShadow.pressed else HardShadow.default
    val shift: Dp get() = if (pressed) HardShadow.pressShift else 0.dp
}

@Composable
fun rememberFestaPress(interactionSource: MutableInteractionSource): FestaPressState {
    val pressed by interactionSource.collectIsPressedAsState()
    return remember(pressed) { FestaPressState(pressed) }
}

fun Modifier.festaPressOffset(state: FestaPressState): Modifier =
    this.offset(state.shift, state.shift)

/**
 * The risograph grain overlay. On web it's a fixed fractal-noise SVG at
 * 8% opacity, multiply-blended over the whole canvas.
 *
 * On Android: ship a seamless 160×160 grayscale noise PNG in res/drawable
 * and tile it over the root scaffold at alpha 0.08 with BlendMode.Multiply.
 * It must be non-interactive (draw it in an overlay Box that ignores input).
 */
const val GRAIN_ALPHA = 0.08f
const val GRAIN_TILE_DP = 160
