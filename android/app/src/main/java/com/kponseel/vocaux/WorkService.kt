package com.kponseel.vocaux

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.content.ContextCompat

/** Service au premier plan : garde l'app en vie (écran éteint, app fermée) pendant une transcription
 *  ou un téléchargement, et affiche la progression dans une notification. */
class WorkService : Service() {
    private var wake: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val type = if (Build.VERSION.SDK_INT >= 35) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROCESSING
                   else ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
        startForeground(ID, build(this, text, progress), type)
        if (wake == null) wake = getSystemService(PowerManager::class.java)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "vocaux:work").apply { acquire(6 * 60 * 60 * 1000L) }
        return START_NOT_STICKY
    }

    // Android peut limiter la durée d'un service de traitement média : on termine proprement.
    override fun onTimeout(startId: Int, fgsType: Int) { stopSelf() }

    override fun onDestroy() { wake?.release(); wake = null }

    companion object {
        private const val ID = 1
        private const val CHANNEL = "work"
        @Volatile private var text = "Préparation…"
        @Volatile private var progress = -1f
        @Volatile private var running = false

        private fun build(ctx: Context, t: String, p: Float): Notification {
            val nm = ctx.getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(NotificationChannel(CHANNEL, "Transcription", NotificationManager.IMPORTANCE_LOW))
            val open = PendingIntent.getActivity(ctx, 0, Intent(ctx, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
            return Notification.Builder(ctx, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_btn_speak_now)
                .setContentTitle("Vocaux")
                .setContentText(t)
                .setContentIntent(open)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .apply { if (p >= 0) setProgress(100, (p * 100).toInt(), false) else setProgress(0, 0, true) }
                .build()
        }

        fun start(ctx: Context) {
            if (running) return
            running = true; text = "Préparation…"; progress = -1f
            runCatching { ContextCompat.startForegroundService(ctx, Intent(ctx, WorkService::class.java)) }
        }

        fun update(ctx: Context, t: String, p: Float) {
            text = t; progress = p
            if (running) runCatching { ctx.getSystemService(NotificationManager::class.java).notify(ID, build(ctx, t, p)) }
        }

        fun stop(ctx: Context) {
            running = false
            runCatching { ctx.stopService(Intent(ctx, WorkService::class.java)) }
        }
    }
}
