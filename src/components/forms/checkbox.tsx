import { Checkbox as ExpoCheckbox } from "expo-checkbox";
import { View, Text, StyleSheet, ViewStyle } from "react-native";

import { FormWithField } from "./form-types";
import { formCommonStyles } from "../../global";

interface CheckboxProps {
  form: FormWithField;
  name: string;
  label?: string;
  style?: ViewStyle;
  required?: boolean;
}

export const Checkbox = (props: CheckboxProps) => {
  const { form, name, label, style, required } = props;

  // Render with form integration
  return (
    <form.Field name={name}>
      {(field) => (
        <View style={{ ...styles.checkboxField, ...style }}>
          <ExpoCheckbox
            value={field.state.value}
            onValueChange={field.handleChange}
            color={field.state.value ? "#4630EB" : undefined}
          />

          <Text style={styles.label}>
            {required && <Text style={styles.required}>* </Text>}
            {label || name}
          </Text>
        </View>
      )}
    </form.Field>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  checkboxField: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    height: 44,
  },
});
