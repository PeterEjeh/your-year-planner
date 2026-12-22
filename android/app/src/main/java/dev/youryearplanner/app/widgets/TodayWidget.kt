package dev.youryearplanner.app.widgets

import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.*
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import dev.youryearplanner.app.MainActivity
import org.json.JSONObject

object WidgetSnapshotStore {
    const val PREFS = "yyp_widget_prefs"
    const val KEY = "snapshot"

    fun read(context: Context): JSONObject {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
        return try { if (raw != null) JSONObject(raw) else JSONObject() } catch (_: Exception) { JSONObject() }
    }

    fun openIntent(context: Context, route: String): Intent =
        Intent(context, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("route", route)
        }

    fun palette(theme: String): WidgetColors = when (theme) {
        "blush" -> WidgetColors(
            bg = Color(0xFFFFFCF8),
            card = Color(0xFFF9E2E7),
            ink = Color(0xFF5E1A2C),
            sub = Color(0xFF8E4459),
            accent = Color(0xFFC94A6E)
        )
        "summit" -> WidgetColors(
            bg = Color(0xFF212E3B),
            card = Color(0xFF2A3949),
            ink = Color(0xFFEDE5D6),
            sub = Color(0xFFA9B1B4),
            accent = Color(0xFFE07A3F)
        )
        else -> WidgetColors(
            bg = Color(0xFFF7F8F3),
            card = Color(0xFFE1EDDD),
            ink = Color(0xFF26352B),
            sub = Color(0xFF586B5E),
            accent = Color(0xFF5D9A58)
        )
    }
}

data class WidgetColors(val bg: Color, val card: Color, val ink: Color, val sub: Color, val accent: Color)

class TodayWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetSnapshotStore.read(context)
        val c = WidgetSnapshotStore.palette(snap.optString("theme", "meadow"))
        val greeting = snap.optString("greeting", "Good morning")
        val name = snap.optString("name", "")
        val habitsDone = snap.optInt("habitsDone", 0)
        val habitsTotal = snap.optInt("habitsTotal", 0)
        val water = snap.optInt("water", 0)
        val waterGoal = snap.optInt("waterGoal", 8)

        provideContent {
            TodayWidgetContent(
                context,
                c,
                "$greeting${if (name.isNotEmpty()) ", $name" else ""}",
                habitsDone,
                habitsTotal,
                water,
                waterGoal
            )
        }
    }
}

@Composable
private fun TodayWidgetContent(
    context: Context,
    c: WidgetColors,
    title: String,
    habitsDone: Int,
    habitsTotal: Int,
    water: Int,
    waterGoal: Int
) {
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(c.bg)
            .cornerRadius(22.dp)
            .padding(14.dp)
            .clickable(actionStartActivity(WidgetSnapshotStore.openIntent(context, "#/today"))),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "TODAY",
            style = TextStyle(color = ColorProvider(c.accent), fontSize = 10.sp, fontWeight = FontWeight.Bold)
        )
        Text(
            text = title,
            style = TextStyle(color = ColorProvider(c.ink), fontSize = 17.sp, fontWeight = FontWeight.Bold)
        )
        Spacer(modifier = GlanceModifier.height(10.dp))
        Row(modifier = GlanceModifier.fillMaxWidth()) {
            MetricPill(c, "Habits", "$habitsDone / $habitsTotal", GlanceModifier.defaultWeight())
            Spacer(modifier = GlanceModifier.width(8.dp))
            MetricPill(c, "Water", "$water / $waterGoal", GlanceModifier.defaultWeight())
        }
    }
}

@Composable
private fun MetricPill(c: WidgetColors, label: String, value: String, modifier: GlanceModifier) {
    Column(
        modifier = modifier
            .background(c.card)
            .cornerRadius(14.dp)
            .padding(10.dp)
    ) {
        Text(text = label, style = TextStyle(color = ColorProvider(c.sub), fontSize = 11.sp))
        Text(text = value, style = TextStyle(color = ColorProvider(c.ink), fontSize = 16.sp, fontWeight = FontWeight.Bold))
    }
}

class TodayWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = TodayWidget()
}
