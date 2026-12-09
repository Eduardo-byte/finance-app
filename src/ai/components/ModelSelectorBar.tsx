import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Sparkles, Bot, Cpu, Server, Smartphone } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";
import { AiModelOption } from "../types/ai";

interface ModelSelectorBarProps {
  models: AiModelOption[];
  selectedModelId: string;
  onSelectModel: (model: AiModelOption) => void;
}

export const ModelSelectorBar = ({
  models,
  selectedModelId,
  onSelectModel,
}: ModelSelectorBarProps) => {
  const { colors } = useAppTheme();

  const renderProviderIcon = (
    provider: AiModelOption["provider"],
    isSelected: boolean,
  ) => {
    const iconColor = isSelected ? "#ffffff" : colors.textSecondary;
    if (provider === "auto") return <Sparkles size={13} color={iconColor} />;
    if (provider === "on_device")
      return <Smartphone size={13} color={iconColor} />;
    if (provider === "openai") return <Bot size={13} color={iconColor} />;
    if (provider === "gemini") return <Cpu size={13} color={iconColor} />;
    return <Server size={13} color={iconColor} />;
  };

  return (
    <View
      style={[
        styles.container,
        { borderBottomColor: colors.border, backgroundColor: colors.surface },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {models.map((item) => {
          const isSelected = selectedModelId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : colors.surfaceMuted,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => onSelectModel(item)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Select ${item.name}`}
            >
              {renderProviderIcon(item.provider, isSelected)}
              <AppText
                variant="caption"
                weight={isSelected ? "bold" : "medium"}
                style={[
                  styles.chipLabel,
                  { color: isSelected ? "#ffffff" : colors.textSecondary },
                ]}
              >
                {item.name}
              </AppText>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: item.available
                      ? isSelected
                        ? "#86EFAC"
                        : colors.success
                      : isSelected
                        ? "rgba(255,255,255,0.45)"
                        : colors.border,
                  },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 12,
    alignItems: "center",
    flexDirection: "row",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  chipLabel: {
    marginLeft: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 6,
  },
});
