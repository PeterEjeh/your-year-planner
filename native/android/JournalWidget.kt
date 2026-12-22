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
import androidx.glance.text.FontStyle
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider

class JournalWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetSnapshotStore.read(context)
        val c = WidgetSnapshotStore.palette(snap.optString("theme", "meadow"))
        val prompt = snap.optString("journalPrompt", "What made today feel like yours?")
        val words = snap.optInt("journalWords", 0)

        provideContent {
            JournalWidgetContent(context, c, prompt, words)
        }
    }
}

@Composable
private fun JournalWidgetContent(
    context: Context,
    c: WidgetColors,
    prompt: String,
    words: Int
) {
    val openIntent = Intent(Intent.ACTION_VIEW).apply {
        setPackage(context.packageName)
        putExtra("route", "#/journal")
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
        Row(modifier = GlanceModifier.fillMaxWidth()) {
            Text(
                text = "JOURNAL",
                style = TextStyle(color = ColorProvider(c.accent), fontSize = 10.sp, fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = GlanceModifier.defaultWeight())
            Text(
                text = if (words > 0) "$words words" else "Tap to write",
                style = TextStyle(color = ColorProvider(c.sub), fontSize = 11.sp)
            )
        }
        Spacer(modifier = GlanceModifier.height(6.dp))
        Text(
            text = prompt,
            maxLines = 2,
            style = TextStyle(color = ColorProvider(c.ink), fontSize = 14.sp, fontStyle = FontStyle.Italic)
        )
    }
}

class JournalWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = JournalWidget()
}
