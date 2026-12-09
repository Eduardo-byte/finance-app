package expo.modules.localai

import android.content.Context
import android.os.SystemClock
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.Content
import com.google.ai.edge.litertlm.Contents
import com.google.ai.edge.litertlm.ConversationConfig
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import com.google.ai.edge.litertlm.Message
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

internal class LiteRtLmRuntime {
  private val mutex = Mutex()

  @Volatile
  private var engine: Engine? = null

  @Volatile
  private var loadedModelPath: String? = null

  @Volatile
  private var activeBackend: String? = null

  @Volatile
  private var visionEnabled: Boolean = false

  fun currentLoadedModelPath(): String? = loadedModelPath

  fun currentBackend(): String? = activeBackend

  suspend fun loadModel(
    context: Context,
    modelPath: String,
    preferredBackend: String = "auto",
    maxNumTokens: Int? = null,
    enableVision: Boolean = false
  ): Map<String, Any?> = mutex.withLock {
    withContext(Dispatchers.IO) {
      val normalizedPath = normalizeLocalPath(modelPath)
      val modelFile = File(normalizedPath)
      if (!modelFile.exists() || !modelFile.isFile || !modelFile.canRead()) {
        throw IllegalArgumentException("Local model file was not found or cannot be read.")
      }

      val canonicalPath = modelFile.canonicalPath
      val normalizedBackend = preferredBackend.trim().lowercase(Locale.US).ifEmpty { "auto" }

      val existingEngine = engine
      if (
        existingEngine != null &&
        existingEngine.isInitialized() &&
        loadedModelPath == canonicalPath &&
        visionEnabled == enableVision &&
        (normalizedBackend == "auto" || activeBackend == normalizedBackend)
      ) {
        return@withContext mapOf(
          "loaded" to true,
          "reused" to true,
          "modelPath" to canonicalPath,
          "backendUsed" to (activeBackend ?: "cpu"),
          "visionEnabled" to visionEnabled,
          "loadTimeMs" to 0
        )
      }

      unloadLocked()

      val cacheDir = File(context.cacheDir, "litertlm-cache").apply {
        if (!exists()) mkdirs()
      }.absolutePath

      val backendCandidates = when (normalizedBackend) {
        "gpu" -> listOf("gpu" to Backend.GPU())
        "cpu" -> listOf("cpu" to Backend.CPU())
        else -> listOf("gpu" to Backend.GPU(), "cpu" to Backend.CPU())
      }

      var lastError: Throwable? = null
      val startMs = SystemClock.elapsedRealtime()

      for ((backendLabel, backendInstance) in backendCandidates) {
        var candidateEngine: Engine? = null
        try {
          val config = EngineConfig(
            modelPath = canonicalPath,
            backend = backendInstance,
            visionBackend = if (enableVision) backendInstance else null,
            maxNumTokens = maxNumTokens,
            cacheDir = cacheDir
          )
          candidateEngine = Engine(config)
          candidateEngine.initialize()

          engine = candidateEngine
          loadedModelPath = canonicalPath
          activeBackend = backendLabel
          visionEnabled = enableVision

          val elapsed = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()
          return@withContext mapOf(
            "loaded" to true,
            "reused" to false,
            "modelPath" to canonicalPath,
            "backendUsed" to backendLabel,
            "visionEnabled" to enableVision,
            "loadTimeMs" to elapsed
          )
        } catch (error: Throwable) {
          lastError = error
          runCatching { candidateEngine?.close() }
        }
      }

      throw IllegalStateException(
        "Could not initialize the on-device model: ${lastError?.message ?: "unknown error"}",
        lastError
      )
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

      val activeEngine = engine
        ?: throw IllegalStateException("No on-device model is currently loaded.")

      val startMs = SystemClock.elapsedRealtime()
      val conversationConfig = ConversationConfig(
        systemInstruction = systemInstruction?.trim()?.takeIf { it.isNotEmpty() }?.let {
          Contents.of(it)
        }
      )

      val replyText = activeEngine.createConversation(conversationConfig).use { conversation ->
        val responseMessage = conversation.sendMessage(trimmedPrompt)
        extractTextFromMessage(responseMessage)
      }

      val durationMs = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()
      mapOf(
        "text" to replyText,
        "provider" to "litert_lm",
        "backendUsed" to (activeBackend ?: "cpu"),
        "modelPath" to loadedModelPath,
        "durationMs" to durationMs
      )
    }
  }

  suspend fun generateWithImage(
    prompt: String,
    imagePath: String,
    systemInstruction: String? = null
  ): Map<String, Any?> = mutex.withLock {
    withContext(Dispatchers.IO) {
      val trimmedPrompt = prompt.trim()
      if (trimmedPrompt.isEmpty()) {
        throw IllegalArgumentException("Prompt cannot be empty.")
      }

      val normalizedImagePath = normalizeLocalPath(imagePath)
      val imageFile = File(normalizedImagePath)
      if (!imageFile.exists() || !imageFile.isFile || !imageFile.canRead()) {
        throw IllegalArgumentException("Image file was not found or cannot be read.")
      }

      val activeEngine = engine
        ?: throw IllegalStateException("No on-device model is currently loaded.")

      if (!visionEnabled) {
        throw IllegalStateException(
          "The currently loaded model was initialized without vision support. Reload with enableVision set to true."
        )
      }

      val startMs = SystemClock.elapsedRealtime()
      val conversationConfig = ConversationConfig(
        systemInstruction = systemInstruction?.trim()?.takeIf { it.isNotEmpty() }?.let {
          Contents.of(it)
        }
      )

      val replyText = activeEngine.createConversation(conversationConfig).use { conversation ->
        val multimodalContents = Contents.of(
          Content.ImageFile(imageFile.canonicalPath),
          Content.Text(trimmedPrompt)
        )
        val responseMessage = conversation.sendMessage(multimodalContents)
        extractTextFromMessage(responseMessage)
      }

      val durationMs = (SystemClock.elapsedRealtime() - startMs).coerceAtLeast(0L).toInt()
      mapOf(
        "text" to replyText,
        "provider" to "litert_lm",
        "backendUsed" to (activeBackend ?: "cpu"),
        "modelPath" to loadedModelPath,
        "durationMs" to durationMs
      )
    }
  }

  suspend fun unload(): Boolean = mutex.withLock {
    withContext(Dispatchers.IO) {
      unloadLocked()
    }
  }

  fun closeQuietly() {
    runCatching { engine?.close() }
    engine = null
    loadedModelPath = null
    activeBackend = null
    visionEnabled = false
  }

  private fun unloadLocked(): Boolean {
    val hadEngine = engine != null
    runCatching { engine?.close() }
    engine = null
    loadedModelPath = null
    activeBackend = null
    visionEnabled = false
    return hadEngine
  }

  private fun extractTextFromMessage(message: Message): String {
    val parts = message.contents.contents
      .filterIsInstance<Content.Text>()
      .joinToString(separator = "") { it.text }
      .trim()

    if (parts.isNotEmpty()) {
      return parts
    }
    return message.toString().trim()
  }

  private fun normalizeLocalPath(rawPath: String): String {
    val trimmed = rawPath.trim()
    return if (trimmed.startsWith("file://")) {
      trimmed.removePrefix("file://")
    } else {
      trimmed
    }
  }
}
