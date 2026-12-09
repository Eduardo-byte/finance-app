package expo.modules.localai

import android.os.Build
import android.os.SystemClock
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerativeModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

internal data class AiCoreAvailability(
  val available: Boolean,
  val status: String
)

internal class AiCoreBridge {
  private val mutex = Mutex()

  @Volatile
  private var client: GenerativeModel? = null

  suspend fun checkAvailability(): AiCoreAvailability = mutex.withLock {
    withContext(Dispatchers.IO) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        return@withContext AiCoreAvailability(available = false, status = "unavailable")
      }

      try {
        val model = getOrCreateClientLocked()
        when (model.checkStatus()) {
          FeatureStatus.AVAILABLE -> AiCoreAvailability(available = true, status = "available")
          FeatureStatus.DOWNLOADABLE -> AiCoreAvailability(available = false, status = "downloadable")
          FeatureStatus.DOWNLOADING -> AiCoreAvailability(available = false, status = "downloading")
          else -> AiCoreAvailability(available = false, status = "unavailable")
        }
      } catch (_: Throwable) {
        AiCoreAvailability(available = false, status = "unavailable")
      }
    }
  }

  suspend fun generateText(
    prompt: String,
    systemInstruction: String? = null
  ): Map<String, Any?> = mutex.withLock {
    withContext(Dispatchers.IO) {
      val trimmedPrompt = prompt.trim()
      if (trimmedPrompt.isEmpty()) {
        throw IllegalArgumentException("Prompt cannot be empty.")
      }

      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        throw IllegalStateException("Android AICore requires Android 8.0 or newer.")
      }

      val model = try {
        getOrCreateClientLocked()
      } catch (error: Throwable) {
        throw IllegalStateException("Android AICore is not available on this device.", error)
      }

      val status = try {
        model.checkStatus()
      } catch (_: Throwable) {
        FeatureStatus.UNAVAILABLE
      }

      if (status != FeatureStatus.AVAILABLE) {
        throw IllegalStateException("Android AICore is not ready on this device.")
      }

      val effectivePrompt = systemInstruction?.trim()?.takeIf { it.isNotEmpty() }?.let { system ->
        "Instructions:\n$system\n\nUser request:\n$trimmedPrompt"
      } ?: trimmedPrompt

      val startMs = SystemClock.elapsedRealtime()
      val response = model.generateContent(effectivePrompt)
      val text = response.candidates.firstOrNull()?.text.orEmpty().trim()
      val durationMs = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()

      mapOf(
        "text" to text,
        "provider" to "aicore",
        "backendUsed" to "aicore",
        "modelPath" to null,
        "durationMs" to durationMs
      )
    }
  }

  fun closeQuietly() {
    runCatching { client?.close() }
    client = null
  }

  private fun getOrCreateClientLocked(): GenerativeModel {
    val existing = client
    if (existing != null) {
      return existing
    }
    val created = Generation.getClient()
    client = created
    return created
  }
}
