package dev.youryearplanner.app.widgets

import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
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

class HealthWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetSnapshotStore.read(context)
        val c = WidgetSnapshotStore.palette(snap.optString("theme", "meadow"))
        val steps = snap.optInt("steps", 0)
        val stepsGoal = snap.optInt("stepsGoal", 8000)
        val sleep = snap.optDouble("sleep", 0.0)
        val sleepGoal = snap.optDouble("sleepGoal", 8.0)

        provideContent {
            HealthWidgetContent(context, c, steps, stepsGoal, sleep, sleepGoal)
        }
    }
}

@Composable
private fun HealthWidgetContent(
    context: Context,
    c: WidgetColors,
    steps: Int,
    stepsGoal: Int,
    sleep: Double,
    sleepGoal: Double
) {
    val openIntent = Intent(Intent.ACTION_VIEW).apply {
        setPackage(context.packageName)
        putExtra("route", "#/health")
    }
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(c.bg)
            .cornerRadius(22.dp)
            .padding(14.dp)
            .clickable(actionStartActivity(openIntent)),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "HEALTH",
            style = TextStyle(color = ColorProvider(c.accent), fontSize = 10.sp, fontWeight = FontWeight.Bold)
        )
        Spacer(modifier = GlanceModifier.height(6.dp))
        Text(
            text = "%,d".format(steps),
            style = TextStyle(color = ColorProvider(c.ink), fontSize = 24.sp, fontWeight = FontWeight.Bold)
        )
        Text(
            text = "of %,d steps".format(stepsGoal),
            style = TextStyle(color = ColorProvider(c.sub), fontSize = 11.sp)
        )
        Spacer(modifier = GlanceModifier.height(10.dp))
        val sleepStr = if (sleep > 0) "%.1f h".format(sleep) else "–"
        Text(
            text = "Sleep: $sleepStr / %.0f h".format(sleepGoal),
            style = TextStyle(color = ColorProvider(c.ink), fontSize = 12.sp, fontWeight = FontWeight.Medium)
        )
    }
}

class HealthWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = HealthWidget()
}
