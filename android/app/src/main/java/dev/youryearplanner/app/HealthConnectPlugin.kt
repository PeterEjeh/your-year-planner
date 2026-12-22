package dev.youryearplanner.app

import android.content.Intent
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

/**
 * Capacitor plugin bridging Android Health Connect (receives synced data from Samsung Health).
 */
@CapacitorPlugin(name = "HealthConnect")
class HealthConnectPlugin : Plugin() {

    private val permissions = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(ExerciseSessionRecord::class)
    )

    private fun client(): HealthConnectClient? {
        val status = HealthConnectClient.getSdkStatus(context)
        return if (status == HealthConnectClient.SDK_AVAILABLE) {
            HealthConnectClient.getOrCreate(context)
        } else null
    }

    @PluginMethod
    fun requestPermissions(call: PluginCall) {
        val hc = client()
        if (hc == null) {
            call.reject("Health Connect is not installed or unavailable on this device.")
            return
        }
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val granted = hc.permissionController.getGrantedPermissions()
                val allGranted = granted.containsAll(permissions)
                if (!allGranted) {
                    val settingsIntent = Intent("androidx.health.ACTION_HEALTH_CONNECT_SETTINGS")
                    settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    try {
                        context.startActivity(settingsIntent)
                    } catch (_: Exception) {
                        // Ignore if settings intent is unavailable on a custom ROM
                    }
                }
                val res = JSObject()
                res.put("granted", allGranted)
                call.resolve(res)
            } catch (e: Exception) {
                call.reject("Health Connect permission check failed: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun readSummary(call: PluginCall) {
        val hc = client()
        if (hc == null) {
            call.reject("Health Connect is not available on this device.")
            return
        }
        val daysBack = call.getInt("days", 14) ?: 14
        val zone = ZoneId.systemDefault()
        val today = LocalDate.now(zone)

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val resultArray = JSArray()
                for (i in 0 until daysBack) {
                    val date = today.minusDays(i.toLong())
                    val startOfDay: Instant = date.atStartOfDay(zone).toInstant()
                    val endOfDay: Instant = date.plusDays(1).atStartOfDay(zone).toInstant()

                    val stepsRes = hc.readRecords(
                        ReadRecordsRequest(StepsRecord::class, TimeRangeFilter.between(startOfDay, endOfDay))
                    )
                    val totalSteps = stepsRes.records.sumOf { it.count }

                    val sleepStart = date.minusDays(1).atTime(18, 0).atZone(zone).toInstant()
                    val sleepRes = hc.readRecords(
                        ReadRecordsRequest(SleepSessionRecord::class, TimeRangeFilter.between(sleepStart, endOfDay))
                    )
                    val sleepMinutes = sleepRes.records.sumOf {
                        ChronoUnit.MINUTES.between(it.startTime, it.endTime)
                    }

                    val exRes = hc.readRecords(
                        ReadRecordsRequest(ExerciseSessionRecord::class, TimeRangeFilter.between(startOfDay, endOfDay))
                    )
                    val workouts = JSArray()
                    exRes.records.forEach { rec ->
                        val mins = ChronoUnit.MINUTES.between(rec.startTime, rec.endTime)
                        val w = JSObject()
                        w.put("type", rec.title ?: mapExerciseType(rec.exerciseType))
                        w.put("minutes", mins)
                        workouts.put(w)
                    }

                    val dayObj = JSObject()
                    dayObj.put("date", date.toString())
                    dayObj.put("steps", totalSteps)
                    dayObj.put("sleepHours", sleepMinutes / 60.0)
                    dayObj.put("workouts", workouts)
                    resultArray.put(dayObj)
                }
                val out = JSObject()
                out.put("days", resultArray)
                call.resolve(out)
            } catch (e: Exception) {
                call.reject("Failed to read Health Connect data: ${e.message}")
            }
        }
    }

    private fun mapExerciseType(type: Int): String = when (type) {
        ExerciseSessionRecord.EXERCISE_TYPE_WALKING -> "Walk"
        ExerciseSessionRecord.EXERCISE_TYPE_RUNNING -> "Run"
        ExerciseSessionRecord.EXERCISE_TYPE_YOGA -> "Yoga"
        ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING -> "Strength"
        ExerciseSessionRecord.EXERCISE_TYPE_BIKING -> "Cycle"
        ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL -> "Swim"
        else -> "Workout"
    }
}
