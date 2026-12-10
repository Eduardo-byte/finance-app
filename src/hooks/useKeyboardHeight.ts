import { useEffect, useState } from "react";
import { Keyboard, KeyboardEvent, Platform } from "react-native";

export interface KeyboardMetrics {
  keyboardHeight: number;
  keyboardScreenY: number;
  isKeyboardVisible: boolean;
}

export function computeAndroidKeyboardLift(params: {
  keyboardHeight: number;
  baseLayoutHeight: number;
  currentLayoutHeight: number;
  bottomInset?: number;
  parentHandlesBottomInset?: boolean;
}): number {
  const {
    keyboardHeight,
    baseLayoutHeight,
    currentLayoutHeight,
    bottomInset = 0,
    parentHandlesBottomInset = false,
  } = params;
  if (!Number.isFinite(keyboardHeight) || keyboardHeight <= 0) {
    return 0;
  }

  const safeBottomInset =
    Number.isFinite(bottomInset) && bottomInset > 0 ? bottomInset : 0;

  // On Android 15/16 edge-to-edge, Keyboard.endCoordinates.height excludes
  // the bottom gesture bar inset. When a parent SafeAreaView already pads the
  // bottom (Modal), subtract it; when a tab screen extends to the physical
  // screen bottom (tabBarHideOnKeyboard), include it so the dock clears the IME.
  const targetLift = parentHandlesBottomInset
    ? Math.max(0, Math.round(keyboardHeight - safeBottomInset))
    : Math.round(keyboardHeight + safeBottomInset);

  const osShrink =
    Number.isFinite(baseLayoutHeight) &&
    baseLayoutHeight > 0 &&
    Number.isFinite(currentLayoutHeight) &&
    currentLayoutHeight > 0
      ? Math.max(0, Math.round(baseLayoutHeight - currentLayoutHeight))
      : 0;

  // If the Android window/dialog already shrunk via adjustResize, subtract
  // the OS shrink so we never double-pad the chat input dock.
  return Math.max(0, targetLift - osShrink);
}

export function useKeyboardHeight(): KeyboardMetrics {
  const [metrics, setMetrics] = useState<KeyboardMetrics>({
    keyboardHeight: 0,
    keyboardScreenY: 0,
    isKeyboardVisible: false,
  });

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const handleShow = (event: KeyboardEvent) => {
      const height = Math.max(0, event.endCoordinates?.height ?? 0);
      const screenY = Math.max(0, event.endCoordinates?.screenY ?? 0);
      setMetrics({
        keyboardHeight: height,
        keyboardScreenY: screenY,
        isKeyboardVisible: height > 0,
      });
    };

    const handleHide = () => {
      setMetrics({
        keyboardHeight: 0,
        keyboardScreenY: 0,
        isKeyboardVisible: false,
      });
    };

    const showSubscription = Keyboard.addListener(showEvent, handleShow);
    const hideSubscription = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return metrics;
}
