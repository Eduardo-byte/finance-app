import * as fs from "fs";
import * as path from "path";
import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import { Keyboard, Platform } from "react-native";
import {
  computeAndroidKeyboardLift,
  useKeyboardHeight,
  type KeyboardMetrics,
} from "../hooks/useKeyboardHeight";

describe("Milestone 15.1 — useKeyboardHeight & Android IME lift math", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("computes exact Android lift across edge-to-edge tabs, resized modals, and hidden tab bars without double-padding", () => {
    // Case 1: AI Assistant tab (Android 15/16 edge-to-edge, no OS resize, tab bar hides so container GROWS 700 -> 780, gesture bar inset 24)
    expect(
      computeAndroidKeyboardLift({
        keyboardHeight: 342,
        baseLayoutHeight: 700,
        currentLayoutHeight: 780,
        bottomInset: 24,
        parentHandlesBottomInset: false,
      }),
    ).toBe(366);

    // Case 2: Dashboard AI Modal inside SafeAreaView where Android Dialog adjustResize ALREADY shrank 820 -> 502 (inset 24)
    expect(
      computeAndroidKeyboardLift({
        keyboardHeight: 342,
        baseLayoutHeight: 820,
        currentLayoutHeight: 502,
        bottomInset: 24,
        parentHandlesBottomInset: true,
      }),
    ).toBe(0);

    // Case 3: Modal inside SafeAreaView on a device where Dialog did NOT resize (820 -> 820, inset 24)
    expect(
      computeAndroidKeyboardLift({
        keyboardHeight: 342,
        baseLayoutHeight: 820,
        currentLayoutHeight: 820,
        bottomInset: 24,
        parentHandlesBottomInset: true,
      }),
    ).toBe(318);

    // Case 4: Fallback when layout hasn't measured yet
    expect(
      computeAndroidKeyboardLift({
        keyboardHeight: 315,
        baseLayoutHeight: 0,
        currentLayoutHeight: 0,
      }),
    ).toBe(315);

    // Case 5: Keyboard hidden
    expect(
      computeAndroidKeyboardLift({
        keyboardHeight: 0,
        baseLayoutHeight: 700,
        currentLayoutHeight: 700,
      }),
    ).toBe(0);
  });

  it("tracks keyboard show/hide events and cleans up listeners on unmount", () => {
    const handlers: Record<string, (event?: unknown) => void> = {};
    const removeShow = jest.fn();
    const removeHide = jest.fn();

    jest.spyOn(Keyboard, "addListener").mockImplementation(((
      eventName: string,
      cb: (event?: unknown) => void,
    ) => {
      handlers[eventName] = cb;
      return {
        remove: eventName.includes("Show") ? removeShow : removeHide,
      };
    }) as unknown as typeof Keyboard.addListener);

    let latest: KeyboardMetrics | null = null;
    const Harness = () => {
      latest = useKeyboardHeight();
      return null;
    };

    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(<Harness />);
    });

    const showKey =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideKey =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    expect(handlers[showKey]).toBeDefined();
    expect(handlers[hideKey]).toBeDefined();
    expect(latest).toEqual({
      keyboardHeight: 0,
      keyboardScreenY: 0,
      isKeyboardVisible: false,
    });

    act(() => {
      handlers[showKey]({ endCoordinates: { height: 324, screenY: 591 } });
    });
    expect(latest).toEqual({
      keyboardHeight: 324,
      keyboardScreenY: 591,
      isKeyboardVisible: true,
    });

    act(() => {
      handlers[hideKey]();
    });
    expect(latest).toEqual({
      keyboardHeight: 0,
      keyboardScreenY: 0,
      isKeyboardVisible: false,
    });

    act(() => {
      renderer.unmount();
    });
    expect(removeShow).toHaveBeenCalledTimes(1);
    expect(removeHide).toHaveBeenCalledTimes(1);
  });

  it("applies Android keyboard lift on a plain View instead of a disabled KeyboardAvoidingView (prevents RN 0.83 paddingBottom: 0 clobber)", () => {
    const threadPath = path.resolve(
      __dirname,
      "../ai/components/AiChatThread.tsx",
    );
    const source = fs.readFileSync(threadPath, "utf8");
    expect(source).toContain('Platform.OS === "ios"');
    expect(source).toContain("paddingBottom: androidKeyboardLift");
    expect(source).not.toContain('enabled={Platform.OS === "ios"}');
    expect(source.split(/\r?\n/).length).toBeLessThan(500);
  });
});
