import { Picker } from "@react-native-picker/picker";
import {
  View,
  Text,
  StyleSheet,
  type TextStyle,
  ViewStyle,
} from "react-native";

import { formCommonStyles } from "../../global";

interface SelectOption {
  value: any;
  label: string;
  style?: TextStyle;
}

interface SelectProps {
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  name?: string;
  options: SelectOption[];
  label?: string;
  style?: ViewStyle;
  required?: boolean;
}

export const Select = (props: SelectProps) => {
  const { value, onChange, onBlur, name, label, style, options, required } =
    props;
  return (
    <View style={style}>
      <Text style={styles.label}>
        {required && <Text style={styles.required}>* </Text>}
        {label || name}
      </Text>

      <Picker
        style={styles.selectField}
        selectedValue={value}
        onValueChange={onChange}
        onBlur={onBlur}
      >
        {options.map(({ value, label, style }) => (
          <Picker.Item style={style} key={label} label={label} value={value} />
        ))}
      </Picker>
    </View>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  selectField: { minHeight: 44, fontSize: 20, textAlign: "left" },
});
