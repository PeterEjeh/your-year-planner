package dev.youryearplanner.app.widgets

import android.content.Context
import androidx.glance.appwidget.updateAll
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Capacitor plugin receiving the compact planner snapshot from app/sync.js
 * and refreshing the Today, Health, and Journal Jetpack Glance widgets.
 */
@CapacitorPlugin(name = "WidgetBridge")
class WidgetBridgePlugin : Plugin() {

    @PluginMethod
    fun update(call: PluginCall) {
        val raw = call.data?.toString() ?: "{}"
        val ctx = context.applicationContext
        ctx.getSharedPreferences(WidgetSnapshotStore.PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(WidgetSnapshotStore.KEY, raw)
            .apply()

        CoroutineScope(Dispatchers.IO).launch {
            try {
                TodayWidget().updateAll(ctx)
                HealthWidget().updateAll(ctx)
                JournalWidget().updateAll(ctx)
            } catch (_: Exception) {
                // Ignore if widgets aren't placed on home screen yet
            }
        }
        call.resolve()
    }
}
