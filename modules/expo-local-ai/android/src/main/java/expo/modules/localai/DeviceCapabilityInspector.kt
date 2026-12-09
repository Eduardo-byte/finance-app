package expo.modules.localai

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.round

internal data class DeviceMemorySnapshot(
  val totalRamGb: Double,
  val availableRamGb: Double
)

internal object DeviceCapabilityInspector {
  const val MODELS_SUBDIR = "cadence-models"
  const val RECOMMENDED_E4B_RAM_THRESHOLD_GB = 11.0

  private val SUPPORTED_MODEL_EXTENSIONS = setOf("litertlm", "task")
  private const val BYTES_PER_GIB = 1024.0 * 1024.0 * 1024.0

  fun inspectMemory(context: Context): DeviceMemorySnapshot {
    val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
      ?: return DeviceMemorySnapshot(totalRamGb = 0.0, availableRamGb = 0.0)

    val memoryInfo = ActivityManager.MemoryInfo()
    activityManager.getMemoryInfo(memoryInfo)

    return DeviceMemorySnapshot(
      totalRamGb = bytesToRoundedGb(memoryInfo.totalMem),
      availableRamGb = bytesToRoundedGb(memoryInfo.availMem)
    )
  }

  fun recommendModel(totalRamGb: Double): String {
    return if (totalRamGb >= RECOMMENDED_E4B_RAM_THRESHOLD_GB) {
      "gemma-4-e4b"
    } else {
      "gemma-4-e2b"
    }
  }

  fun getModelsDirectory(context: Context): File {
    val directory = File(context.filesDir, MODELS_SUBDIR)
    if (!directory.exists()) {
      directory.mkdirs()
    }
    return directory
  }

  fun listInstalledModels(context: Context): List<Map<String, Any?>> {
    val directory = getModelsDirectory(context)
    val files = directory.listFiles() ?: return emptyList()

    return files
      .filter { file ->
        file.isFile &&
          file.length() > 0L &&
          SUPPORTED_MODEL_EXTENSIONS.contains(file.extension.lowercase(Locale.US))
      }
      .sortedByDescending { it.lastModified() }
      .map { file ->
        mapOf(
          "id" to file.name,
          "fileName" to file.name,
          "filePath" to file.absolutePath,
          "sizeBytes" to file.length().toDouble(),
          "format" to file.extension.lowercase(Locale.US),
          "inferredModelKey" to inferModelKey(file.name),
          "modifiedAt" to formatIsoUtc(file.lastModified())
        )
      }
  }

  fun deleteModelFile(context: Context, fileName: String): Boolean {
    val trimmed = fileName.trim()
    if (
      trimmed.isEmpty() ||
      trimmed.contains("/") ||
      trimmed.contains("\\") ||
      trimmed.contains("..")
    ) {
      throw IllegalArgumentException("Invalid local model file name.")
    }

    val directory = getModelsDirectory(context)
    val canonicalDir = directory.canonicalFile
    val targetFile = File(canonicalDir, trimmed).canonicalFile

    val expectedPrefix = canonicalDir.path + File.separator
    if (!targetFile.path.startsWith(expectedPrefix)) {
      throw SecurityException("Model deletion is restricted to the local models directory.")
    }

    if (!targetFile.exists() || !targetFile.isFile) {
      return false
    }

    return targetFile.delete()
  }

  fun inferModelKey(fileName: String): String {
    val lower = fileName.lowercase(Locale.US)
    return when {
      lower.contains("e4b") || lower.contains("4b") -> "gemma-4-e4b"
      lower.contains("e2b") || lower.contains("2b") -> "gemma-4-e2b"
      else -> "custom"
    }
  }

  fun deviceModelName(): String {
    val manufacturer = Build.MANUFACTURER?.trim().orEmpty()
    val model = Build.MODEL?.trim().orEmpty()
    if (manufacturer.isEmpty()) return model.ifEmpty { "Android" }
    if (model.lowercase(Locale.US).startsWith(manufacturer.lowercase(Locale.US))) {
      return model
    }
    return "$manufacturer $model".trim()
  }

  private fun bytesToRoundedGb(bytes: Long): Double {
    if (bytes <= 0L) return 0.0
    val rawGb = bytes.toDouble() / BYTES_PER_GIB
    return round(rawGb * 100.0) / 100.0
  }

  private fun formatIsoUtc(epochMillis: Long): String {
    val formatter = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
    formatter.timeZone = TimeZone.getTimeZone("UTC")
    return formatter.format(Date(epochMillis))
  }
}
