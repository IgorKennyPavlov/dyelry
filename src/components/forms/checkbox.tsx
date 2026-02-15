import { Checkbox as ExpoCheckbox } from "expo-checkbox";
import { View, Text, StyleSheet, ViewStyle } from "react-native";

import { formCommonStyles } from "../../global";

interface CheckboxProps {
  value: boolean;
  onChange: (value: boolean) => void;
  name?: string;
  label?: string;
  style?: ViewStyle;
  required?: boolean;
}

export const Checkbox = (props: CheckboxProps) => {
  const { value, onChange, name, label, style, required } = props;

  return (
    <View style={{ ...styles.selectField, ...style }}>
      <ExpoCheckbox
        value={value}
        onValueChange={onChange}
        color={value ? "#4630EB" : undefined}
      />

      <Text style={styles.label}>
        {required && <Text style={styles.required}>* </Text>}
        {label || name}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  selectField: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    height: 44,
  },
});
