import { useThemeStore } from "../store/useThemeStore";

describe("useThemeStore", () => {
  beforeEach(() => {
    // Reset state before each test
    useThemeStore.setState({ isDarkMode: false });
  });

  it("should default isDarkMode to false", () => {
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });

  it("should toggle theme from light to dark and vice-versa", () => {
    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(true);

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });
});
