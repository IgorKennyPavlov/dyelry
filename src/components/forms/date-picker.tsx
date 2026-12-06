import RNDateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState, useCallback } from "react";
import { View, Text, Pressable } from "react-native";

import { formClasses } from "../../global";

interface DatePickerProps {
  name?: string;
  value: Date;
  onChange: (event: DateTimePickerEvent, date?: Date) => void;
  label?: string;
  className?: string;
  required?: boolean;
}

export const DatePicker = (props: DatePickerProps) => {
  const { name, label, className, value, required, onChange } = props;

  const [showDatePicker, setShowDatePicker] = useState(false);
  const dateChangeHandler = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      setShowDatePicker(false);
      onChange(event, date);
    },
    [onChange],
  );

  return (
    <View className={className}>
      <Text className={formClasses.label}>
        {required && <Text className={formClasses.required}>* </Text>}
        {label || name}
      </Text>

      <Pressable
        className="h-11 border border-black justify-center px-2"
        onPress={() => setShowDatePicker(true)}
      >
        <Text className="text-xl">{value?.toLocaleDateString("ru-RU")}</Text>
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
