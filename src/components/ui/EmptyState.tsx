import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "./AppText";
import { AppButton } from "./AppButton";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  buttonTitle?: string;
  onButtonPress?: () => void;
  style?: ViewStyle | ViewStyle[];
}

export const EmptyState = ({
  title,
  description,
  icon,
  buttonTitle,
  onButtonPress,
  style,
}: EmptyStateProps) => {
  const { spacing } = useAppTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }, style]}>
      {icon && (
        <View style={[styles.iconContainer, { marginBottom: spacing.md }]}>
          {icon}
        </View>
      )}
      <AppText
        variant="cardTitle"
        weight="bold"
        align="center"
        style={{ marginBottom: spacing.xs }}
      >
        {title}
      </AppText>
      <AppText
        variant="body"
        color="textSecondary"
        align="center"
        style={{ marginBottom: spacing.lg }}
      >
        {description}
      </AppText>
      {buttonTitle && onButtonPress && (
        <AppButton
          title={buttonTitle}
          onPress={onButtonPress}
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    width: "100%",
    marginVertical: 20,
  },
  iconContainer: {
    opacity: 0.8,
  },
  button: {
    minWidth: 160,
  },
});
