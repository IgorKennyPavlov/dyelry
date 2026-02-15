import { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputContentSizeChangeEvent,
  ViewStyle,
  Pressable,
  ScrollView,
  Dimensions,
} from "react-native";
import { InputModeOptions } from "react-native/Libraries/Components/TextInput/TextInput";

import { FormWithField } from "./form-types";
import { formCommonStyles } from "../../global";

interface FormInputProps {
  form: FormWithField;
  name: string;
  label?: string;
  style?: ViewStyle;
  inputMode?: InputModeOptions;
  multiline?: boolean;
  autocomplete?: string[];
  required?: boolean;
}

export const Input = (props: FormInputProps) => {
  const {
    form,
    name,
    label,
    style,
    inputMode,
    multiline,
    required,
    autocomplete,
  } = props;

  const [commentHeight, setCommentHeight] = useState(0);
  const [valueChanged, setValueChanged] = useState(false);

  const updateHeight = useCallback(
    (e: TextInputContentSizeChangeEvent) => {
      if (multiline) {
        setCommentHeight(e.nativeEvent.contentSize.height + 24);
      }
    },
    [multiline],
  );

  return (
    <form.Field name={name}>
      {(field) => {
        const renderAutocompleteList = (options: string[]) => {
          const filtered = options.filter((option) =>
            option
              .toLowerCase()
              .includes(field.state.value.trim().toLowerCase()),
          );

          if (!filtered.length) return;

          return (
            <>
              <Pressable
                onPress={() => setValueChanged(false)}
                style={styles.autocompleteDismissOverlay}
              />
              <ScrollView style={styles.autocompleteList}>
                {filtered.map((option, idx) => (
                  <Pressable
                    key={idx}
                    style={styles.autocompleteOption}
                    onPress={() => {
                      setValueChanged(false);
                      field.handleChange(option);
                    }}
                  >
                    <Text style={styles.autocompleteOptionTitle}>{option}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          );
        };

        return (
          <View style={style}>
            <Text style={styles.label}>
              {required && <Text style={styles.required}>* </Text>}
              {label || name}
            </Text>

            <TextInput
              inputMode={inputMode}
              multiline={multiline}
              style={{
                ...styles.textField,
                height: multiline ? commentHeight : 44,
              }}
              value={field.state.value}
              onChangeText={(val: string) => {
                setValueChanged(true);
                field.handleChange(val);
              }}
              onBlur={field.handleBlur}
              onContentSizeChange={updateHeight}
            />
            {autocomplete &&
              field.state.value.trim() &&
              valueChanged &&
              renderAutocompleteList(autocomplete)}
          </View>
        );
      }}
    </form.Field>
  );
};

const styles = StyleSheet.create({
  ...formCommonStyles,
  textField: {
    fontSize: 20,
    borderWidth: 1,
    borderColor: "#000",
    justifyContent: "center",
  },
  autocompleteDismissOverlay: {
    position: "absolute",
    minHeight: Dimensions.get("window").height,
    minWidth: Dimensions.get("window").width,
  },
  autocompleteList: {
    position: "absolute",
    top: "100%",
    zIndex: 9,
    width: "100%",
    maxHeight: 200,
    borderWidth: 1,
    borderTopWidth: 0,
    backgroundColor: "#fff",
    borderColor: "#000",
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  autocompleteOption: {
    height: 40,
    justifyContent: "center",
    marginHorizontal: 12,
  },
  autocompleteOptionTitle: {
    fontSize: 20,
  },
});
