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
import { Button, View, Pressable, ScrollView, Text } from "react-native";

import {
  Muscles,
  useKeyboard,
  MusclesReadable,
  exerciseDataFormSchema,
} from "../../global";
import { ExerciseDataProps } from "../../global/types";
import { useExerciseDataStore } from "../../store";
import { EXERCISE_DATA } from "../../store/keys";
import { Input, Checkbox, Select } from "../forms";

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

      <ScrollView className="flex-1">
        <Checkbox form={form} name="unilateral" label={t("label.unilateral")} />

        <Input
          form={form}
          name="bodyWeightRate"
          className="mt-5"
          label={t("label.bodyWeightRate")}
          inputMode="numeric"
        />

        <form.Field name="loadingDistribution">
          {(field) => (
            <>
              {!!field.state.value.length && (
                <View className="mt-5 mb-3 flex-row">
                  <Text className="w-[40%]">
                    {t("label.muscleGroup").toUpperCase()}
                  </Text>
                  <Text className="w-[35%]">
                    {`${t("label.loadFraction").toUpperCase()} (%)`}
                  </Text>
                </View>
              )}

              {field.state.value.map((_item, index) => (
                <View key={index} className="flex-row">
                  <Select
                    form={form}
                    name={`loadingDistribution[${index}].key`}
                    label=" "
                    options={muscleOptions}
                    className="w-[40%]"
                  />

                  <Input
                    form={form}
                    name={`loadingDistribution[${index}].value`}
                    label=" "
                    inputMode="numeric"
                    className="w-[35%]"
                  />

                  <Pressable
                    className="w-[10%] h-10 items-center justify-center mt-5 ml-[10%]"
                    onPress={() =>
                      form.removeFieldValue("loadingDistribution", index)
                    }
                  >
                    <AntDesign name="close-circle" size={32} />
                  </Pressable>
                </View>
              ))}

              <View className="mt-3">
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
        <View>
          {targetExerciseData && (
            <Button
              title={t("action.delete")}
              onPress={removeExerciseData}
              color="red"
            />
          )}
          <Button title={t("action.save")} onPress={saveExerciseData} />
        </View>
      )}
    </>
  );
};
