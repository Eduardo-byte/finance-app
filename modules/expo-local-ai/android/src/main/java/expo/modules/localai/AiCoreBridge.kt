package expo.modules.localai

import android.graphics.BitmapFactory
import android.os.Build
import android.os.SystemClock
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerativeModel
import com.google.mlkit.genai.prompt.ImagePart
import com.google.mlkit.genai.prompt.ModelPreference
import com.google.mlkit.genai.prompt.ModelReleaseStage
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import com.google.mlkit.genai.prompt.generationConfig
import com.google.mlkit.genai.prompt.modelConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

internal data class AiCoreAvailability(
  val available: Boolean,
  val status: String,
  val models: List<Map<String, Any?>>
)

internal data class AiCoreProfileSpec(
  val variant: String,
  val id: String,
  val label: String,
  val description: String,
  val preference: Int,
  val releaseStage: Int
)

internal class AiCoreBridge {
  private val mutex = Mutex()
  private val clients = mutableMapOf<String, GenerativeModel>()

  private val profileSpecs: List<AiCoreProfileSpec> = listOf(
    AiCoreProfileSpec(
      variant = "full",
      id = "aicore:full",
      label = "Gemini Nano 4 Full [TPU]",
      description = "Built-in multimodal model based on Gemma 4 E4B on Google Tensor TPU.",
      preference = ModelPreference.FULL,
      releaseStage = ModelReleaseStage.STABLE
    ),
    AiCoreProfileSpec(
      variant = "fast",
      id = "aicore:fast",
      label = "Gemini Nano 4 Fast [TPU]",
      description = "Built-in fast model based on Gemma 4 E2B on Google Tensor TPU.",
      preference = ModelPreference.FAST,
      releaseStage = ModelReleaseStage.STABLE
    ),
    AiCoreProfileSpec(
      variant = "full_preview",
      id = "aicore:full_preview",
      label = "Gemini Nano 4 Full [Preview, TPU]",
      description = "Preview multimodal model based on Gemma 4 E4B on Tensor TPU.",
      preference = ModelPreference.FULL,
      releaseStage = ModelReleaseStage.PREVIEW
    ),
    AiCoreProfileSpec(
      variant = "fast_preview",
      id = "aicore:fast_preview",
      label = "Gemini Nano 4 Fast [Preview, TPU]",
      description = "Preview efficient model based on Gemma 4 E2B on Tensor TPU.",
      preference = ModelPreference.FAST,
      releaseStage = ModelReleaseStage.PREVIEW
    )
  )

  suspend fun checkAvailability(): AiCoreAvailability = mutex.withLock {
    withContext(Dispatchers.IO) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        return@withContext AiCoreAvailability(
          available = false,
          status = "unavailable",
          models = emptyList()
        )
      }

      val discoveredModels = mutableListOf<Map<String, Any?>>()
      var anyAvailable = false
      var anyDownloading = false
      var anyDownloadable = false

      for (spec in profileSpecs) {
        try {
          val model = getOrCreateClientLocked(spec)
          val rawStatus = model.checkStatus()
          val mappedStatus = mapFeatureStatus(rawStatus)
          if (mappedStatus == "unavailable") {
            continue
          }

          val isReady = rawStatus == FeatureStatus.AVAILABLE
          if (isReady) anyAvailable = true
          if (rawStatus == FeatureStatus.DOWNLOADING) anyDownloading = true
          if (rawStatus == FeatureStatus.DOWNLOADABLE) anyDownloadable = true

          val baseModelName = runCatching { model.getBaseModelName() }
            .getOrNull()
            ?.trim()
            ?.takeIf { it.isNotEmpty() }

          discoveredModels.add(
            mapOf(
              "id" to spec.id,
              "variant" to spec.variant,
              "label" to spec.label,
              "description" to spec.description,
              "status" to mappedStatus,
              "available" to isReady,
              "baseModelName" to baseModelName
            )
          )
        } catch (_: Throwable) {
          // Skip profiles not supported on this device cleanly
        }
      }

      val aggregateStatus = when {
        anyAvailable -> "available"
        anyDownloading -> "downloading"
        anyDownloadable -> "downloadable"
        else -> "unavailable"
      }

      AiCoreAvailability(
        available = anyAvailable,
        status = aggregateStatus,
        models = discoveredModels
      )
    }
  }

  suspend fun generateText(
    prompt: String,
    systemInstruction: String? = null,
    variant: String? = null
  ): Map<String, Any?> = mutex.withLock {
    withContext(Dispatchers.IO) {
      val trimmedPrompt = prompt.trim()
      if (trimmedPrompt.isEmpty()) {
        throw IllegalArgumentException("Prompt cannot be empty.")
      }

      val spec = resolveProfileSpec(variant)
      val model = resolveReadyModelLocked(spec)
      val effectivePrompt = buildEffectivePrompt(trimmedPrompt, systemInstruction)

      val startMs = SystemClock.elapsedRealtime()
      val response = model.generateContent(effectivePrompt)
      val text = response.candidates.firstOrNull()?.text.orEmpty().trim()
      val durationMs = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()

      mapOf(
        "text" to text,
        "provider" to "aicore",
        "backendUsed" to "aicore:${spec.variant}",
        "modelPath" to null,
        "durationMs" to durationMs
      )
    }
  }

  suspend fun generateWithImage(
    prompt: String,
    imagePath: String,
    systemInstruction: String? = null,
    variant: String? = null
  ): Map<String, Any?> = mutex.withLock {
    withContext(Dispatchers.IO) {
      val trimmedPrompt = prompt.trim()
      if (trimmedPrompt.isEmpty()) {
        throw IllegalArgumentException("Prompt cannot be empty.")
      }

      val normalizedPath = imagePath.trim().removePrefix("file://")
      val imageFile = File(normalizedPath)
      if (!imageFile.exists() || !imageFile.isFile || !imageFile.canRead()) {
        throw IllegalArgumentException("Image file was not found or cannot be read.")
      }

      val bitmap = BitmapFactory.decodeFile(imageFile.canonicalPath)
        ?: throw IllegalArgumentException("Could not decode the selected image file.")

      try {
        val spec = resolveProfileSpec(variant)
        val model = resolveReadyModelLocked(spec)
        val effectivePrompt = buildEffectivePrompt(trimmedPrompt, systemInstruction)

        val request = generateContentRequest(
          ImagePart(bitmap),
          TextPart(effectivePrompt)
        ) {}

        val startMs = SystemClock.elapsedRealtime()
        val response = model.generateContent(request)
        val text = response.candidates.firstOrNull()?.text.orEmpty().trim()
        val durationMs = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()

        mapOf(
          "text" to text,
          "provider" to "aicore",
          "backendUsed" to "aicore:${spec.variant}",
          "modelPath" to null,
          "durationMs" to durationMs
        )
      } finally {
        bitmap.recycle()
      }
    }
  }

  fun closeQuietly() {
    for (model in clients.values) {
      runCatching { model.close() }
    }
    clients.clear()
  }

  private suspend fun resolveReadyModelLocked(spec: AiCoreProfileSpec): GenerativeModel {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      throw IllegalStateException("Android AICore requires Android 8.0 or newer.")
    }

    val model = try {
      getOrCreateClientLocked(spec)
    } catch (error: Throwable) {
      throw IllegalStateException("Android AICore is not available on this device.", error)
    }

    val status = try {
      model.checkStatus()
    } catch (_: Throwable) {
      FeatureStatus.UNAVAILABLE
    }

    if (status != FeatureStatus.AVAILABLE) {
      throw IllegalStateException("${spec.label} is not ready on this device.")
    }

    return model
  }

  private fun getOrCreateClientLocked(spec: AiCoreProfileSpec): GenerativeModel {
    val existing = clients[spec.variant]
    if (existing != null) {
      return existing
    }

    val config = generationConfig {
      modelConfig = modelConfig {
        preference = spec.preference
        releaseStage = spec.releaseStage
      }
    }
    val created = Generation.getClient(config)
    clients[spec.variant] = created
    return created
  }

  private fun resolveProfileSpec(rawVariant: String?): AiCoreProfileSpec {
    val normalized = rawVariant
      ?.trim()
      ?.lowercase(Locale.US)
      ?.removePrefix("aicore:")
      .orEmpty()

    return profileSpecs.firstOrNull { it.variant == normalized } ?: profileSpecs.first()
  }

  private fun buildEffectivePrompt(prompt: String, systemInstruction: String?): String {
    return systemInstruction?.trim()?.takeIf { it.isNotEmpty() }?.let { system ->
      "Instructions:\n$system\n\nUser request:\n$prompt"
    } ?: prompt
  }

  private fun mapFeatureStatus(status: Int): String {
    return when (status) {
      FeatureStatus.AVAILABLE -> "available"
      FeatureStatus.DOWNLOADABLE -> "downloadable"
      FeatureStatus.DOWNLOADING -> "downloading"
      else -> "unavailable"
    }
  }
}
