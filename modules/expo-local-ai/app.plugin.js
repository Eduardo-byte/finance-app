const fs = require("fs");
const path = require("path");
const {
  withAndroidManifest,
  withDangerousMod,
  withGradleProperties,
  withProjectBuildGradle,
} = require("@expo/config-plugins");

const MIN_ANDROID_SDK_VERSION = 26;
const MIN_KOTLIN_VERSION = "2.3.0";
const OPTIONAL_NATIVE_LIBRARIES = [
  "libOpenCL.so",
  "libOpenCL-pixel.so",
  "libvndksupport.so",
];

function isSemverLessThan(current, target) {
  const currentParts = String(current)
    .split(".")
    .map((part) => Number.parseInt(part, 10));
  const targetParts = String(target)
    .split(".")
    .map((part) => Number.parseInt(part, 10));

  for (let index = 0; index < 3; index += 1) {
    const a = Number.isFinite(currentParts[index]) ? currentParts[index] : 0;
    const b = Number.isFinite(targetParts[index]) ? targetParts[index] : 0;
    if (a < b) return true;
    if (a > b) return false;
  }
  return false;
}

function withLocalAiGradleProperties(config) {
  return withGradleProperties(config, (modConfig) => {
    const properties = modConfig.modResults;

    const existingMinSdk = properties.find(
      (item) =>
        item.type === "property" && item.key === "android.minSdkVersion",
    );
    if (existingMinSdk) {
      const parsed = Number.parseInt(String(existingMinSdk.value), 10);
      if (!Number.isFinite(parsed) || parsed < MIN_ANDROID_SDK_VERSION) {
        existingMinSdk.value = String(MIN_ANDROID_SDK_VERSION);
      }
    } else {
      properties.push({
        type: "property",
        key: "android.minSdkVersion",
        value: String(MIN_ANDROID_SDK_VERSION),
      });
    }

    // LiteRT-LM 0.20.x ships Kotlin 2.4 metadata; Expo SDK 55 officially supports
    // Kotlin 2.3.0 via android.kotlinVersion, which reads metadata up to 2.4.0.
    const existingKotlin = properties.find(
      (item) => item.type === "property" && item.key === "android.kotlinVersion",
    );
    if (existingKotlin) {
      if (isSemverLessThan(existingKotlin.value, MIN_KOTLIN_VERSION)) {
        existingKotlin.value = MIN_KOTLIN_VERSION;
      }
    } else {
      properties.push({
        type: "property",
        key: "android.kotlinVersion",
        value: MIN_KOTLIN_VERSION,
      });
    }

    return modConfig;
  });
}

function withOptionalGpuNativeLibraries(config) {
  return withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults.manifest.application?.[0];
    if (!application) {
      return modConfig;
    }

    const existingList = application["uses-native-library"] ?? [];
    const existingNames = new Set(
      existingList
        .map((entry) => entry?.$?.["android:name"])
        .filter((name) => typeof name === "string"),
    );

    for (const libraryName of OPTIONAL_NATIVE_LIBRARIES) {
      if (!existingNames.has(libraryName)) {
        existingList.push({
          $: {
            "android:name": libraryName,
            "android:required": "false",
          },
        });
      }
    }

    application["uses-native-library"] = existingList;
    return modConfig;
  });
}

function withLocalAiKotlinClasspath(config) {
  return withProjectBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== "groovy") {
      return modConfig;
    }

    const pattern =
      /classpath\(\s*['"]org\.jetbrains\.kotlin:kotlin-gradle-plugin(?::[^'"]+)?['"]\s*\)/g;
    if (pattern.test(modConfig.modResults.contents)) {
      modConfig.modResults.contents = modConfig.modResults.contents.replace(
        pattern,
        `classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:\${findProperty('android.kotlinVersion') ?: '${MIN_KOTLIN_VERSION}'}")`,
      );
    }

    return modConfig;
  });
}

/**
 * Pure helper to patch react-native-gesture-handler 2.30.x for Kotlin 2.3.0+,
 * where local variable `val rootViewTag` shadows Java synthetic property
 * `ReactRootView.rootViewTag` (`Function invocation 'getRootViewTag()' expected`).
 */
function patchGestureHandlerKotlinSource(source) {
  return source.replace(
    /it\.rootView\s+is\s+ReactRootView\s+&&\s+it\.rootView\.rootViewTag\s*==\s*rootViewTag/g,
    "it.rootView is ReactRootView && it.rootView.getRootViewTag() == rootViewTag",
  );
}

function withGestureHandlerKotlin23Compat(config) {
  return withDangerousMod(config, [
    "android",
    async (modConfig) => {
      const targetFile = path.join(
        modConfig.modRequest.projectRoot,
        "node_modules",
        "react-native-gesture-handler",
        "android",
        "src",
        "main",
        "java",
        "com",
        "swmansion",
        "gesturehandler",
        "react",
        "RNGestureHandlerModule.kt",
      );

      if (fs.existsSync(targetFile)) {
        const current = fs.readFileSync(targetFile, "utf8");
        const patched = patchGestureHandlerKotlinSource(current);
        if (patched !== current) {
          fs.writeFileSync(targetFile, patched, "utf8");
        }
      }

      return modConfig;
    },
  ]);
}

function withExpoLocalAi(config) {
  let updated = withLocalAiGradleProperties(config);
  updated = withLocalAiKotlinClasspath(updated);
  updated = withOptionalGpuNativeLibraries(updated);
  updated = withGestureHandlerKotlin23Compat(updated);
  return updated;
}

withExpoLocalAi.patchGestureHandlerKotlinSource =
  patchGestureHandlerKotlinSource;

module.exports = withExpoLocalAi;
