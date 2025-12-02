package com.anonymous.wisp

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Launch
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import java.io.IOException
import java.util.concurrent.TimeUnit

class RecordingActivity : ComponentActivity() {

    private var mediaRecorder: MediaRecorder? = null
    private var mediaPlayer: MediaPlayer? = null
    private var audioFilePath: String? = null
    private val RECORD_AUDIO_PERMISSION_CODE = 1

    private val handler = Handler(Looper.getMainLooper())
    private var runnable: Runnable? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (checkPermission()) {
            startRecording()
        } else {
            requestPermission()
        }

        setContent {
            // Using default Material3 theme since we don't have WispWidgetTheme
            MaterialTheme {
                RecordingScreen(
                    onStopRecording = { stopRecording() },
                    onSend = { sendAudioAndFinish() },
                    onCancel = { finish() },
                    onOpenApp = { openMainApp() }
                )
            }
        }
    }

    @Composable
    fun RecordingScreen(
        onStopRecording: () -> Unit,
        onSend: () -> Unit,
        onCancel: () -> Unit,
        onOpenApp: () -> Unit
    ) {
        var showPlaybackControls by remember { mutableStateOf(false) }
        var isPlaying by remember { mutableStateOf(false) }
        var progress by remember { mutableFloatStateOf(0f) }
        var duration by remember { mutableIntStateOf(0) }
        var currentTime by remember { mutableIntStateOf(0) }

        val onPlaybackComplete: () -> Unit = {
            isPlaying = false
            progress = 0f
            currentTime = 0
            mediaPlayer?.release()
            mediaPlayer = null
            runnable?.let { handler.removeCallbacks(it) }
        }

        val onRecordingStopped = {
            showPlaybackControls = true
            // Prepare mediaplayer to get duration
            MediaPlayer().apply {
                try {
                    setDataSource(audioFilePath)
                    prepare()
                    duration = this.duration
                    release()
                } catch (e: IOException) {
                    duration = 0
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black.copy(alpha = 0.6f))
                .clickable(indication = null, interactionSource = remember { MutableInteractionSource() }) {
                    if (!showPlaybackControls) {
                        onStopRecording()
                        onRecordingStopped()
                    }
                }
        ) {
            if (!showPlaybackControls) {
                Box(modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 48.dp)) {
                    WispRecordingIndicator()
                }
            } else {
                PlaybackControls(
                    isPlaying = isPlaying,
                    progress = progress,
                    time = "${formatTime(currentTime)} / ${formatTime(duration)}",
                    onPlayPause = {
                        isPlaying = !isPlaying
                        startPlayback(isPlaying, onPlaybackComplete) { currentPos ->
                            currentTime = currentPos
                            progress = if (duration > 0) currentPos.toFloat() / duration.toFloat() else 0f
                        }
                    },
                    onSeek = { newProgress ->
                        progress = newProgress
                        currentTime = (newProgress * duration).toInt()
                        mediaPlayer?.seekTo(currentTime)
                    },
                    onSend = onSend,
                    onCancel = onCancel,
                    onOpenApp = onOpenApp
                )
            }
        }
    }

    @OptIn(ExperimentalMaterial3Api::class)
    @Composable
    fun PlaybackControls(
        isPlaying: Boolean,
        progress: Float,
        time: String,
        onPlayPause: () -> Unit,
        onSeek: (Float) -> Unit,
        onSend: () -> Unit,
        onCancel: () -> Unit,
        onOpenApp: () -> Unit
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Slider(
                value = progress,
                onValueChange = onSeek,
                modifier = Modifier.padding(horizontal = 40.dp),
                colors = SliderDefaults.colors(
                    thumbColor = Color(0xFF3AB6D8),  // Using hardcoded color instead of colorResource
                    activeTrackColor = Color(0xFF3AB6D8),
                    inactiveTrackColor = Color(0xFF3AB6D8).copy(alpha = 0.3f)
                ),
                thumb = {
                    Box(
                        modifier = Modifier
                            .size(20.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF3AB6D8))
                            .border(1.dp, Color.White.copy(alpha = 0.5f), CircleShape)
                    )
                }
            )
            Text(text = time, color = Color.White, modifier = Modifier.padding(top = 8.dp))
            Row(
                modifier = Modifier.padding(top = 24.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                val iconTint = Color(0xFF3AB6D8)
                IconButton(onClick = onCancel) { Icon(Icons.Filled.Close, contentDescription = "Cancel", tint = iconTint) }
                Spacer(modifier = Modifier.width(16.dp))
                IconButton(onClick = onPlayPause, modifier = Modifier.size(80.dp)) {
                    Icon(if (isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow, contentDescription = "Play/Pause", tint = iconTint, modifier = Modifier.fillMaxSize())
                }
                Spacer(modifier = Modifier.width(16.dp))
                IconButton(onClick = onSend) { Icon(Icons.Filled.Send, contentDescription = "Send", tint = iconTint) }
                Spacer(modifier = Modifier.width(16.dp))
                IconButton(onClick = onOpenApp) { Icon(Icons.Filled.Launch, contentDescription = "Open App", tint = iconTint) }
            }
        }
    }

    private fun checkPermission(): Boolean {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
    }

    private fun requestPermission() {
        ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), RECORD_AUDIO_PERMISSION_CODE)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == RECORD_AUDIO_PERMISSION_CODE) {
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                startRecording()
            } else {
                Toast.makeText(this, "Permission denied", Toast.LENGTH_SHORT).show()
                finish()
            }
        }
    }

    private fun startRecording() {
        audioFilePath = "${externalCacheDir?.absolutePath}/wisp_recording.3gp"
        mediaRecorder = MediaRecorder().apply {
            setAudioSource(MediaRecorder.AudioSource.MIC)
            setOutputFormat(MediaRecorder.OutputFormat.THREE_GPP)
            setAudioEncoder(MediaRecorder.AudioEncoder.AMR_NB)
            setOutputFile(audioFilePath)
            try {
                prepare()
                start()
            } catch (e: IOException) {
                handleRecordingError(e)
            }
        }
    }

    private fun stopRecording() {
        try {
            mediaRecorder?.stop()
        } catch (e: Exception) {
            // Can happen if recording is too short.
        } finally {
            mediaRecorder?.release()
            mediaRecorder = null
        }
    }

    private fun startPlayback(playing: Boolean, onComplete: () -> Unit, onProgress: (Int) -> Unit) {
        if (!playing) {
            mediaPlayer?.pause()
            runnable?.let { handler.removeCallbacks(it) }
            return
        }

        if (mediaPlayer != null && !mediaPlayer!!.isPlaying) {
            mediaPlayer?.start()
            updateSeekBar(onProgress)
            return
        }

        mediaPlayer = MediaPlayer().apply {
            try {
                setDataSource(audioFilePath)
                prepareAsync()
                setOnPreparedListener { mp ->
                    mp.start()
                    updateSeekBar(onProgress)
                }
                setOnCompletionListener { onComplete() }
            } catch (e: IOException) {
                Toast.makeText(this@RecordingActivity, "Playback failed", Toast.LENGTH_SHORT).show()
                onComplete()
            }
        }
    }

    private fun updateSeekBar(onProgress: (Int) -> Unit) {
        runnable = Runnable {
            mediaPlayer?.let {
                if (it.isPlaying) {
                    onProgress(it.currentPosition)
                    handler.postDelayed(runnable!!, 100)
                }
            }
        }
        handler.post(runnable!!)
    }

    private fun formatTime(milliseconds: Int): String {
        val minutes = TimeUnit.MILLISECONDS.toMinutes(milliseconds.toLong())
        val seconds = TimeUnit.MILLISECONDS.toSeconds(milliseconds.toLong()) % 60
        return String.format("%d:%02d", minutes, seconds)
    }

    private fun sendAudioAndFinish() {
        audioFilePath?.let { sendAudioToMainApp(it) }
        finish()
    }

    private fun openMainApp() {
        val intent = packageManager.getLaunchIntentForPackage("com.anonymous.wisp")
        if (intent != null) {
            startActivity(intent)
            finish()
        } else {
            Toast.makeText(this, "Main app not found", Toast.LENGTH_SHORT).show()
        }
    }

    private fun sendAudioToMainApp(filePath: String) {
        val intent = Intent().apply {
            action = "com.anonymous.wisp.action.AUDIO_RECORDED"
            putExtra("audioFilePath", filePath)
            `package` = "com.anonymous.wisp"
            addFlags(Intent.FLAG_INCLUDE_STOPPED_PACKAGES)
        }
        sendBroadcast(intent)
    }

    private fun handleRecordingError(e: IOException) {
        Toast.makeText(this, "Recording failed: ${e.message}", Toast.LENGTH_LONG).show()
        finish()
    }

    override fun onDestroy() {
        super.onDestroy()
        mediaRecorder?.release()
        mediaPlayer?.release()
        runnable?.let { handler.removeCallbacks(it) }
    }
}
