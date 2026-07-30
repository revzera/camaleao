package com.camaleao.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.camaleao.R

// ─────────────────────────────────────────────────────────────
// Camaleão — Typography · "Festa"
// Bricolage Grotesque (chunky display/headline) + Hanken Grotesk (body).
// Hierarchy is carried by WEIGHT (700/800) + size. Uppercase wide-tracked
// tags are the recurring printed-label motif.
//
// FONTS: both are variable woff2 on web. For Android, download the static
// TTFs (Bricolage Grotesque 600/700/800, Hanken Grotesk 500/600/700) from
// Google Fonts into res/font/ — or use the downloadable-fonts provider.
// ─────────────────────────────────────────────────────────────

val BricolageGrotesque = FontFamily(
    Font(R.font.bricolage_grotesque_semibold, FontWeight.SemiBold),
    Font(R.font.bricolage_grotesque_bold, FontWeight.Bold),
    Font(R.font.bricolage_grotesque_extrabold, FontWeight.ExtraBold),
)

val HankenGrotesk = FontFamily(
    Font(R.font.hanken_grotesk_medium, FontWeight.Medium),
    Font(R.font.hanken_grotesk_semibold, FontWeight.SemiBold),
    Font(R.font.hanken_grotesk_bold, FontWeight.Bold),
)

// ── Display (Bricolage, chunky, tight tracking) ──

/** Hero wordmark. Web uses clamp(54,15vw,78) — on a 390dp phone that lands at ~58sp. */
val DisplayXl = TextStyle(
    fontFamily = BricolageGrotesque, fontWeight = FontWeight.ExtraBold,
    fontSize = 58.sp, lineHeight = 53.sp, letterSpacing = (-0.04).em,
)

/** Screen titles. */
val DisplayLg = TextStyle(
    fontFamily = BricolageGrotesque, fontWeight = FontWeight.ExtraBold,
    fontSize = 38.sp, lineHeight = 38.sp, letterSpacing = (-0.03).em,
)

/** The secret word, verdicts. */
val DisplayMd = TextStyle(
    fontFamily = BricolageGrotesque, fontWeight = FontWeight.ExtraBold,
    fontSize = 30.sp, lineHeight = 31.sp, letterSpacing = (-0.03).em,
)

/** Headline (Bricolage 700). */
val Headline = TextStyle(
    fontFamily = BricolageGrotesque, fontWeight = FontWeight.Bold,
    fontSize = 19.sp, lineHeight = 22.sp, letterSpacing = (-0.02).em,
)

// ── Body (Hanken) ──

val BodyLg = TextStyle(
    fontFamily = HankenGrotesk, fontWeight = FontWeight.Medium,
    fontSize = 17.sp, lineHeight = 24.sp,
)

val Body = TextStyle(
    fontFamily = HankenGrotesk, fontWeight = FontWeight.Medium,
    fontSize = 15.sp, lineHeight = 21.sp,
)

val BodySm = TextStyle(
    fontFamily = HankenGrotesk, fontWeight = FontWeight.SemiBold,
    fontSize = 14.sp, lineHeight = 20.sp,
)

/**
 * Tag / eyebrow — the printed-label motif (SALA, FASE, 4 NA SALA…).
 * ALWAYS render the text uppercased at the call site (Compose has no
 * text-transform); the wide tracking is the signature.
 */
val Tag = TextStyle(
    fontFamily = BricolageGrotesque, fontWeight = FontWeight.Bold,
    fontSize = 11.sp, lineHeight = 13.sp, letterSpacing = 0.1.em,
)

val Caption = TextStyle(
    fontFamily = HankenGrotesk, fontWeight = FontWeight.SemiBold,
    fontSize = 13.sp, lineHeight = 17.sp,
)

/** Material3 mapping, if you want the stock Material components to inherit Festa. */
val CamaleaoTypography = Typography(
    displayLarge = DisplayXl,
    displayMedium = DisplayLg,
    displaySmall = DisplayMd,
    titleLarge = Headline,
    bodyLarge = BodyLg,
    bodyMedium = Body,
    bodySmall = BodySm,
    labelLarge = Tag,
    labelSmall = Caption,
)
