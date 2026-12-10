import React from "react";
import { TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import { useAppTheme } from "../../theme";

interface AppIconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  style?: ViewStyle | ViewStyle[];
  disabled?: boolean;
  accessibilityLabel?: string;
}

export const AppIconButton = ({
  icon,
  onPress,
  style,
  disabled = false,
  accessibilityLabel,
}: AppIconButtonProps) => {
  const { colors, radius } = useAppTheme();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: colors.surfaceMuted, borderRadius: radius.full },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {icon}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
