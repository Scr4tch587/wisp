package com.anonymous.wisp

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.dp

@Composable
fun WispRecordingIndicator() {
    val infiniteTransition = rememberInfiniteTransition(label = "Orb Animation")

    // Breathing animation for the container
    val breath by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.1f,
        animationSpec = infiniteRepeatable(
            animation = tween(2000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "Breath"
    )

    // Rotation animations for the ribbons
    val rotateSlow by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(16000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "Rotate Slow"
    )

    val rotateMed by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(12000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "Rotate Medium"
    )

    val rotateFast by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(8000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "Rotate Fast"
    )

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.size(160.dp) // Main container size
    ) {
        // 1. Ambient Glow (Blur Modifier works on API 31+, creates soft background)
        Canvas(modifier = Modifier.size(180.dp).blur(10.dp)) {
            drawCircle(
                color = Color(0xFF2563EB).copy(alpha = 0.4f),
                radius = size.minDimension / 2.5f * breath // Apply breathing to the glow
            )
        }

        // 2. Ribbons (The Liquid Light)
        Canvas(modifier = Modifier.size(140.dp).blur(20.dp)) {
            val center = Offset(size.width / 2, size.height / 2)
            val ribbonSize = Size(size.width * 0.9f, size.height * 0.3f)

            // Ribbon 1: Cyan/Teal
            rotate(rotateSlow) {
                drawOval(
                    brush = Brush.linearGradient(
                        colors = listOf(Color(0xCC67E8F9), Color(0x662DD4BF), Color.Transparent)
                    ),
                    topLeft = Offset(center.x - ribbonSize.width / 2, center.y - ribbonSize.height / 2),
                    size = ribbonSize,
                )
            }

            // Ribbon 2: Indigo/Violet
            rotate(rotateMed) {
                drawOval(
                    brush = Brush.linearGradient(
                        colors = listOf(Color(0xCC818CF8), Color(0x66A78BFA), Color.Transparent)
                    ),
                    topLeft = Offset(center.x - ribbonSize.width / 2, center.y - ribbonSize.height / 2),
                    size = ribbonSize,
                )
            }

            // Ribbon 3: Blue/Sky (New)
            rotate(rotateFast) {
                drawOval(
                    brush = Brush.linearGradient(
                        colors = listOf(Color(0xCC67E8F9), Color(0x662DD4BF), Color.Transparent)
                    ),
                    topLeft = Offset(center.x - ribbonSize.width / 2, center.y - ribbonSize.height / 2),
                    size = ribbonSize,
                )
            }
        }

        // 3. Core (White Hot Center)
        Canvas(modifier = Modifier.size(40.dp).blur(20.dp)) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color.White, Color.White.copy(alpha = 0.5f), Color.Transparent)
                )
            )
        }

        // 4. Gloss Overlay (Glass Surface)
        Canvas(modifier = Modifier.size(150.dp).blur(3.dp)) {
            drawCircle(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Blue.copy(alpha = 0.75f), Color.Transparent),
                    startY = 0f,
                    endY = size.height
                ),
                radius = size.minDimension / 2.25f * breath

            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        Color.Blue.copy(alpha = 0.75f),
                        Color.Transparent
                    ),
                    center = Offset(size.width / 2.25f, size.height / 2),
                    radius = size.minDimension / 2.25f * breath
                )
            )
        }
    }
}
