package expo.modules.localai

import android.content.Context
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

internal class LoadModelOptions : Record {
  @Field
  val modelPath: String = ""

  @Field
  val preferredBackend: String = "auto"

  @Field
  val maxNumTokens: Int? = null

  @Field
  val enableVision: Boolean = false
}

internal class GenerateTextOptions : Record {
  @Field
  val prompt: String = ""

  @Field
  val systemInstruction: String? = null

  @Field
  val variant: String? = null
}

internal class GenerateWithImageOptions : Record {
  @Field
  val prompt: String = ""

  @Field
  val imagePath: String = ""

  @Field
  val systemInstruction: String? = null

  @Field
  val variant: String? = null
}

class ExpoLocalAiModule : Module() {
  private val liteRtLmRuntime = LiteRtLmRuntime()
  private val aiCoreBridge = AiCoreBridge()

  private val reactContext: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ExpoLocalAi")

    AsyncFunction("getDeviceCapabilitiesAsync") Coroutine { ->
      val context = reactContext
      val memory = DeviceCapabilityInspector.inspectMemory(context)
      val recommendedModel = DeviceCapabilityInspector.recommendModel(memory.totalRamGb)
      val aiCore = aiCoreBridge.checkAvailability()
      val installedLocalModels = DeviceCapabilityInspector.listInstalledModels(context)
      val modelsDirectory = DeviceCapabilityInspector.getModelsDirectory(context).absolutePath

      mapOf(
        "platform" to "android",
        "nativeModuleAvailable" to true,
        "runtimeEnvironment" to "android_native",
        "deviceModel" to DeviceCapabilityInspector.deviceModelName(),
        "androidApiLevel" to Build.VERSION.SDK_INT,
        "totalRamGb" to memory.totalRamGb,
        "availableRamGb" to memory.availableRamGb,
        "recommendedModel" to recommendedModel,
        "aicoreAvailable" to aiCore.available,
        "aicoreStatus" to aiCore.status,
        "aicoreModels" to aiCore.models,
        "modelsDirectory" to modelsDirectory,
        "installedLocalModels" to installedLocalModels,
        "loadedModelPath" to liteRtLmRuntime.currentLoadedModelPath(),
        "activeBackend" to liteRtLmRuntime.currentBackend()
      )
    }

    AsyncFunction("listInstalledModelsAsync") {
      DeviceCapabilityInspector.listInstalledModels(reactContext)
    }

    AsyncFunction("getModelsDirectoryAsync") {
      DeviceCapabilityInspector.getModelsDirectory(reactContext).absolutePath
    }

    AsyncFunction("loadModelAsync") Coroutine { options: LoadModelOptions ->
      liteRtLmRuntime.loadModel(
        context = reactContext,
        modelPath = options.modelPath,
        preferredBackend = options.preferredBackend,
        maxNumTokens = options.maxNumTokens,
        enableVision = options.enableVision
      )
    }

    AsyncFunction("generateTextAsync") Coroutine { options: GenerateTextOptions ->
      liteRtLmRuntime.generateText(
        prompt = options.prompt,
        systemInstruction = options.systemInstruction
      )
    }

    AsyncFunction("generateWithImageAsync") Coroutine { options: GenerateWithImageOptions ->
      liteRtLmRuntime.generateWithImage(
        prompt = options.prompt,
        imagePath = options.imagePath,
        systemInstruction = options.systemInstruction
      )
    }

    AsyncFunction("generateWithAiCoreAsync") Coroutine { options: GenerateTextOptions ->
      aiCoreBridge.generateText(
        prompt = options.prompt,
        systemInstruction = options.systemInstruction,
        variant = options.variant
      )
    }

    AsyncFunction("generateWithAiCoreImageAsync") Coroutine { options: GenerateWithImageOptions ->
      aiCoreBridge.generateWithImage(
        prompt = options.prompt,
        imagePath = options.imagePath,
        systemInstruction = options.systemInstruction,
        variant = options.variant
      )
    }

    AsyncFunction("unloadModelAsync") Coroutine { ->
      liteRtLmRuntime.unload()
    }

    AsyncFunction("deleteModelAsync") Coroutine { fileName: String ->
      val trimmed = fileName.trim()
      val loaded = liteRtLmRuntime.currentLoadedModelPath()
      if (loaded != null && trimmed.isNotEmpty() && loaded.endsWith("/$trimmed")) {
        liteRtLmRuntime.unload()
      }
      DeviceCapabilityInspector.deleteModelFile(reactContext, trimmed)
    }

    OnDestroy {
      liteRtLmRuntime.closeQuietly()
      aiCoreBridge.closeQuietly()
    }
  }
}
