import AntDesign from "@expo/vector-icons/AntDesign";
import { useForm } from "@tanstack/react-form";
import {
  Stack,
  useFocusEffect,
  router,
  useLocalSearchParams,
} from "expo-router";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Text,
} from "react-native";

import {
  Muscles,
  useKeyboard,
  MusclesReadable,
  exerciseDataFormSchema,
} from "../../global";
import { ExerciseDataProps } from "../../global/types";
import { useExerciseDataStore } from "../../store";
import { EXERCISE_DATA } from "../../store/keys";
import { Select, Input, Checkbox } from "../forms";

interface LoadingDistributionItem {
  key: Muscles;
  value: string;
}

export const ExerciseDataEditor = () => {
  const { t } = useTranslation();
  const { isKeyboardVisible } = useKeyboard();
  const {
    [EXERCISE_DATA]: exercises,
    addExerciseData,
    editExerciseData,
    deleteExerciseData,
  } = useExerciseDataStore();

  const { exerciseTitle } = useLocalSearchParams<{
    exerciseTitle: string;
  }>();

  const targetExerciseData = useMemo(() => {
    return exercises[exerciseTitle || ""] || null;
  }, [exercises, exerciseTitle]);

  const storedLoadingDistribution = useMemo(() => {
    const entries = targetExerciseData
      ? (Object.entries(targetExerciseData.loadingDistribution) as unknown as [
          Muscles,
          string,
        ][])
      : [];

    return entries.map(([key, value]) => ({ key, value: String(value) }));
  }, [targetExerciseData]);
  const isEditing = useMemo(() => !!targetExerciseData, [targetExerciseData]);

  const form = useForm({
    defaultValues: {
      unilateral: targetExerciseData?.unilateral || false,
      bodyWeightRate: String(targetExerciseData?.bodyWeightRate || ""),
      loadingDistribution:
        storedLoadingDistribution as LoadingDistributionItem[],
    },
  });

  useFocusEffect(
    useCallback(() => {
      form.setFieldValue("unilateral", targetExerciseData?.unilateral || false);
      form.setFieldValue(
        "bodyWeightRate",
        String(targetExerciseData?.bodyWeightRate || ""),
      );
      form.setFieldValue(
        "loadingDistribution",
        storedLoadingDistribution as LoadingDistributionItem[],
      );

      return () => {
        form.reset();
      };
    }, [form, storedLoadingDistribution, targetExerciseData]),
  );

  const saveExerciseData = useCallback(() => {
    const formValues = form.state.values;
    const result = exerciseDataFormSchema.safeParse(formValues);

    if (!result.success) {
      const errorMessage = result.error.issues[0]?.message;
      if (errorMessage === "100PercentOverflow") {
        alert(t("alert.100PercentOverflow"));
      } else if (errorMessage === "removeDuplicates") {
        alert(t("alert.removeDuplicates"));
      } else {
        alert(t("alert.fillRequired"));
      }
      return;
    }

    const { unilateral, bodyWeightRate, loadingDistribution } = result.data;

    const loadingDistributionDict = Object.fromEntries(
      loadingDistribution
        .map((item) => ({ ...item, value: Number(item.value) }))
        .filter((item) => item.value)
        .map(({ key, value }) => [key, value]),
    ) as Record<Muscles, number>;

    const exerciseDataValue: ExerciseDataProps = {
      unilateral,
      loadingDistribution: loadingDistributionDict,
    };

    if (Number(bodyWeightRate)) {
      exerciseDataValue.bodyWeightRate = Number(bodyWeightRate);
    }

    if (isEditing) {
      editExerciseData(exerciseTitle as string, exerciseDataValue);
    } else {
      addExerciseData(exerciseTitle as string, exerciseDataValue);
    }
    router.dismissTo("/exercise-data");
  }, [t, addExerciseData, editExerciseData, form, isEditing, exerciseTitle]);

  const removeExerciseData = useCallback(() => {
    deleteExerciseData(exerciseTitle as string);
    router.dismissTo("/exercise-data");
  }, [deleteExerciseData, exerciseTitle]);

  const title = useMemo(() => {
    return `${(isEditing ? t("action.edit") : t("action.add")).toUpperCase()} (${exerciseTitle})`;
  }, [t, isEditing, exerciseTitle]);

  const muscleOptions = useMemo(
    () =>
      Array.from(MusclesReadable.entries()).map(([value, translationKey]) => {
        return { label: t(translationKey), value: String(value) };
      }),
    [t],
  );

  return (
    <>
      <Stack.Screen options={{ title, headerBackVisible: false }} />

      <ScrollView
        style={{
          ...styles.formWrap,
          ...(targetExerciseData ? { marginBottom: 80 } : {}),
          ...(isKeyboardVisible ? { marginBottom: 0 } : {}),
        }}
      >
        <form.Field name="unilateral">
          {(field) => (
            <Checkbox
              label={t("label.unilateral")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              name="unilateral"
            />
          )}
        </form.Field>

        <form.Field name="bodyWeightRate">
          {(field) => (
            <Input
              style={styles.field}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="bodyWeightRate"
              label={t("label.bodyWeightRate")}
              inputMode="numeric"
            />
          )}
        </form.Field>

        <form.Field name="loadingDistribution">
          {(field) => (
            <>
              {!!field.state.value.length && (
                <View
                  style={{
                    marginTop: 20,
                    marginBottom: 12,
                    flexDirection: "row",
                  }}
                >
                  <Text style={{ width: "40%" }}>
                    {t("label.muscleGroup").toUpperCase()}
                  </Text>
                  <Text style={{ width: "35%" }}>
                    {`${t("label.loadFraction").toUpperCase()} (%)`}
                  </Text>
                </View>
              )}

              {field.state.value.map((_item, index) => (
                <View key={index} style={styles.pairedFieldWrap}>
                  <form.Field name={`loadingDistribution[${index}].key`}>
                    {(subField) => (
                      <Select
                        style={{ width: "40%" }}
                        label=" "
                        value={subField.state.value}
                        onChange={(val) => subField.handleChange(val)}
                        onBlur={subField.handleBlur}
                        name={`loadingDistribution[${index}].key`}
                        options={muscleOptions}
                      />
                    )}
                  </form.Field>

                  <form.Field name={`loadingDistribution[${index}].value`}>
                    {(subField) => (
                      <Input
                        style={{ width: "35%" }}
                        label=" "
                        value={subField.state.value as string}
                        onChange={(val) => subField.handleChange(val)}
                        onBlur={subField.handleBlur}
                        name={`loadingDistribution[${index}].value`}
                        inputMode="numeric"
                      />
                    )}
                  </form.Field>

                  <Pressable
                    style={styles.deleteBtn}
                    onPress={() =>
                      form.removeFieldValue("loadingDistribution", index)
                    }
                  >
                    <AntDesign name="close-circle" size={32} />
                  </Pressable>
                </View>
              ))}

              <View style={{ marginTop: 12 }}>
                <Button
                  title={`${t("action.addMuscleGroup")}`}
                  onPress={() =>
                    form.pushFieldValue("loadingDistribution", {
                      key: Muscles.Pecs,
                      value: "0",
                    })
                  }
                />
              </View>
            </>
          )}
        </form.Field>
      </ScrollView>

      {!isKeyboardVisible && (
        <>
          {targetExerciseData && (
            <View style={{ ...styles.btn, bottom: 40 }}>
              <Button
                title={t("action.delete")}
                onPress={removeExerciseData}
                color="red"
              />
            </View>
          )}
          <View style={styles.btn}>
            <Button title={t("action.save")} onPress={saveExerciseData} />
          </View>
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  formWrap: { flex: 1, marginBottom: 40 },
  field: { marginTop: 20 },
  pairedFieldWrap: { flexDirection: "row" },
  deleteBtn: {
    width: "10%",
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginLeft: "10%",
  },
  btn: { position: "absolute", bottom: 0, width: "100%" },
});
