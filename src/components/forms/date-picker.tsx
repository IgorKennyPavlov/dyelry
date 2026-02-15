import RNDateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState, useCallback } from "react";
import { StyleSheet, View, Text, Pressable, ViewStyle } from "react-native";

import { formCommonStyles } from "../../global";

interface DatePickerProps {
  name?: string;
  value: Date;
  onChange: (event: DateTimePickerEvent, date?: Date) => void;
  label?: string;
  style?: ViewStyle;
  required?: boolean;
}

export const DatePicker = (props: DatePickerProps) => {
  const { name, label, style, value, required, onChange } = props;

  const [showDatePicker, setShowDatePicker] = useState(false);
  const dateChangeHandler = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      setShowDatePicker(false);
      onChange(event, date);
    },
    [onChange],
  );

  return (
    <View style={style}>
      <Text style={styles.label}>
        {required && <Text style={styles.required}>* </Text>}
        {label || name}
      </Text>

      <Pressable style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
        <Text style={styles.dateField}>
          {value?.toLocaleDateString("ru-RU")}
        </Text>
      </Pressable>

      {showDatePicker && (
        <RNDateTimePicker
          value={value}
          locale="ru-RU"
          onChange={dateChangeHandler}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  dateBtn: {
    height: 44,
    fontSize: 20,
    borderWidth: 1,
    borderColor: "#000",
    justifyContent: "center",
  },
  dateField: { fontSize: 20 },
});
