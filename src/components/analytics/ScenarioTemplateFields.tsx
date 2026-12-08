import React from "react";
import { View, StyleSheet, Switch } from "react-native";
import { ScenarioFieldDescriptor } from "../../utils/scenarioTemplates";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { Input } from "../ui/Input";

interface ScenarioTemplateFieldsProps {
  fields: ScenarioFieldDescriptor[];
  formValues: Record<string, string>;
  onChangeField: (key: string, value: string) => void;
}

export const ScenarioTemplateFields = ({
  fields,
  formValues,
  onChangeField,
}: ScenarioTemplateFieldsProps) => {
  const { colors, radius } = useAppTheme();

  return (
    <View style={{ gap: 6 }}>
      {fields.map((field) => {
        if (field.kind === "boolean") {
          const isOn = formValues[field.key] === "true";
          return (
            <View
              key={field.key}
              style={[
                styles.switchRow,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radius.md,
                },
              ]}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color="textPrimary"
                style={{ flex: 1, paddingRight: 10 }}
              >
                {field.label}
              </AppText>
              <Switch
                value={isOn}
                onValueChange={(checked) =>
                  onChangeField(field.key, checked ? "true" : "false")
                }
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>
          );
        }

        const keyboardType =
          field.kind === "date"
            ? "default"
            : field.kind === "integer"
              ? "number-pad"
              : "numbers-and-punctuation";

        return (
          <View key={field.key}>
            <Input
              label={field.label}
              value={formValues[field.key] ?? ""}
              onChangeText={(text) => onChangeField(field.key, text)}
              placeholder={field.placeholder}
              keyboardType={keyboardType}
            />
            {field.helper ? (
              <AppText
                variant="label"
                color="textSecondary"
                style={{ marginTop: -8, marginBottom: 4 }}
              >
                {field.helper}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
