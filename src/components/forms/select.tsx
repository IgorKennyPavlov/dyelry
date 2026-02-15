import { Picker } from "@react-native-picker/picker";
import {
  View,
  Text,
  StyleSheet,
  type TextStyle,
  ViewStyle,
} from "react-native";

import { FormWithField } from "./form-types";
import { formCommonStyles } from "../../global";

interface SelectOption {
  label: string;
  value?: string | number;
  style?: TextStyle;
}

interface SelectProps {
  form: FormWithField;
  name: string;
  options: SelectOption[];
  label?: string;
  style?: ViewStyle;
  required?: boolean;
}

export const Select = (props: SelectProps) => {
  const { form, name, label, style, options, required } = props;

  return (
    <form.Field name={name}>
      {(field) => (
        <View style={style}>
          <Text style={styles.label}>
            {required && <Text style={styles.required}>* </Text>}
            {label || name}
          </Text>

          <Picker
            style={styles.selectField}
            selectedValue={field.state.value}
            onValueChange={field.handleChange}
            onBlur={field.handleBlur}
          >
            {options.map(({ value, label, style }) => (
              <Picker.Item
                style={style}
                key={label}
                label={label}
                value={value}
              />
            ))}
          </Picker>
        </View>
      )}
    </form.Field>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  selectField: { minHeight: 44, fontSize: 20, textAlign: "left" },
});
