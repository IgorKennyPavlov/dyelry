import { useForm } from "@tanstack/react-form";
import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  router,
} from "expo-router";
import { useCallback, useState, useRef, RefObject, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Text,
  Button,
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";

import {
  Feels,
  Sides,
  getIntervalSeconds,
  useKeyboard,
  FeelsReadable,
  FeelsColors,
  SidesReadable,
  setFormSchema,
} from "../../../../global";
import type { SessionProps, ExerciseProps } from "../../../../global/types";
import {
  useExerciseDataStore,
  useSessionsStore,
  useTemplatesStore,
} from "../../../../store";
import { EXERCISE_DATA, TEMPLATES, SESSIONS } from "../../../../store/keys";
import { Input, Select } from "../../../forms";

interface SetEditorProps {
  isTemplate?: boolean;
}

export const SetEditor = ({ isTemplate }: SetEditorProps) => {
  const { t } = useTranslation();
  const { isKeyboardVisible } = useKeyboard();

  const { [EXERCISE_DATA]: exerciseData } = useExerciseDataStore();

  const storeKey = isTemplate ? TEMPLATES : SESSIONS;
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore;
  const store = useStore();
  const sessions = (store as unknown as Record<string, unknown>)[
    storeKey
  ] as SessionProps[];
  const { addSet, editSet, deleteSet } = store;

  const params = useLocalSearchParams<{
    sessionID: string;
    exerciseID: string;
    setID: string;
  }>();
  const { sessionID, exerciseID, setID } = params;

  const targetSession = useMemo(
    () => sessions.find((s: SessionProps) => s.id === sessionID),
    [sessions, sessionID],
  );

  const targetExercise = useMemo(
    () =>
      targetSession?.exercises?.find((e: ExerciseProps) => e.id === exerciseID),
    [targetSession, exerciseID],
  );

  const targetSet = useMemo(
    () => targetExercise?.sets?.find((s) => s.id === setID),
    [targetExercise, setID],
  );

  const [timer, setTimer] = useState(0);
  const intervalId: RefObject<number | null> = useRef(null);

  const isEditing =
    targetSet?.weight !== undefined && targetSet.reps !== undefined;

  const form = useForm({
    defaultValues: {
      weight: String(targetSet?.weight || ""),
      reps: String(targetSet?.reps || ""),
      feels: targetSet?.feels || Feels.Ok,
      comment: String(targetSet?.comment || ""),
      side: targetSet?.side as Sides | undefined,
    },
  });

  useFocusEffect(
    useCallback(() => {
      if (isEditing || !targetSet?.end) return;

      intervalId.current = window.setInterval(() => {
        setTimer(getIntervalSeconds(new Date(), targetSet.end as Date));
      }, 1000);

      return () => clearInterval(intervalId.current as number);
    }, [isEditing, targetSet?.end]),
  );

  const isUnilateral = useMemo(
    () =>
      targetExercise?.title
        ? exerciseData[targetExercise.title]?.unilateral
        : undefined,
    [exerciseData, targetExercise],
  );

  const editSetParams = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return;

    const formValues = form.state.values;
    const result = setFormSchema.safeParse(formValues);

    if (!result.success) {
      alert(t("alert.fillRequired"));
      return;
    }

    if (isUnilateral && !result.data.side) {
      alert(t("alert.selectSideForUnilateral"));
      return;
    }

    const updatedSet = {
      weight: +result.data.weight,
      reps: +result.data.reps,
      feels: result.data.feels as Feels,
      side: result.data.side as Sides | undefined,
      comment: result.data.comment.trim(),
    };

    if (targetSet) {
      editSet(sessionID, exerciseID, setID, updatedSet);
    } else {
      addSet(sessionID, exerciseID, { id: setID, ...updatedSet });
    }

    router.dismissTo({
      pathname: `/${isTemplate ? "template" : "session"}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID },
    });
  }, [
    t,
    form,
    editSet,
    sessionID,
    exerciseID,
    setID,
    targetSet,
    addSet,
    isTemplate,
    isUnilateral,
  ]);

  const confirmDelete = useCallback(() => {
    if (!sessionID || !exerciseID || !setID) return;

    Alert.alert(
      t("alert.deleteSet.title"),
      t("areYouSure"),
      [
        { text: t("action.cancel"), style: "cancel" },
        {
          text: t("action.confirm"),
          style: "default",
          onPress: () => {
            deleteSet(sessionID, exerciseID, setID);
            router.dismissTo({
              pathname: `/${isTemplate ? "template" : "session"}/[sessionID]/exercise/[exerciseID]`,
              params: { sessionID, exerciseID },
            });
          },
        },
      ],
      { cancelable: true },
    );
  }, [t, deleteSet, exerciseID, sessionID, setID, isTemplate]);

  const title = useMemo(() => {
    let res = isEditing ? t("header.editSet") : t("header.inputSetParams");

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`;
    }

    return res;
  }, [t, isEditing, targetExercise?.title]);

  const feelingOptions = useMemo(
    () =>
      Array.from(FeelsReadable.entries()).map(([value, translationKey]) => {
        return {
          label: t(translationKey),
          value,
          style: { color: FeelsColors.get(value) },
        };
      }),
    [t],
  );

  const sideOptions = useMemo(
    () =>
      Array.from(SidesReadable.entries()).map(([value, translationKey]) => {
        return { label: t(translationKey), value: String(value) };
      }),
    [t],
  );

  return (
    <>
      <Stack.Screen options={{ title }} />

      <ScrollView style={styles.formWrap}>
        {isUnilateral && (
          <form.Field name="side">
            {(field) => (
              <Select
                style={styles.field}
                label={t("label.side")}
                value={field.state.value}
                onChange={(val) => field.handleChange(val)}
                onBlur={field.handleBlur}
                name="side"
                options={[
                  { label: t("label.selectSide"), value: undefined },
                  ...sideOptions,
                ]}
                required
              />
            )}
          </form.Field>
        )}

        <form.Field name="weight">
          {(field) => (
            <Input
              style={styles.field}
              label={t("label.weight")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="weight"
              inputMode="numeric"
              required
            />
          )}
        </form.Field>
        <form.Field name="reps">
          {(field) => (
            <Input
              style={styles.field}
              label={t("label.reps")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="reps"
              inputMode="numeric"
              required
            />
          )}
        </form.Field>
        <form.Field name="feels">
          {(field) => (
            <Select
              style={styles.field}
              label={t("label.feels")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="feels"
              options={feelingOptions}
            />
          )}
        </form.Field>
        <form.Field name="comment">
          {(field) => (
            <Input
              style={styles.field}
              label={t("label.comment")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="comment"
              multiline
            />
          )}
        </form.Field>

        {!isEditing && (
          <View style={styles.timerWrap}>
            <Text>{t("label.restTimer").toUpperCase()}:</Text>
            <Text style={styles.timer}>{String(timer)}</Text>
          </View>
        )}
      </ScrollView>

      {!isKeyboardVisible && (
        <>
          <View style={{ ...styles.btn, bottom: 36 }}>
            <Button
              title={t("action.deleteSet")}
              color="red"
              onPress={confirmDelete}
            />
          </View>

          <View style={styles.btn}>
            <Button title={t("action.saveSet")} onPress={editSetParams} />
          </View>
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  formWrap: { flex: 1, marginBottom: 70 },
  field: { marginTop: 20 },
  timerWrap: { marginTop: 20 },
  timer: { fontSize: 44, color: "green" },
  btn: { position: "absolute", bottom: 0, width: "100%" },
});
