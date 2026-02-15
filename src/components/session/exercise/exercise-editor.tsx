import { useForm } from "@tanstack/react-form";
import { uuid } from "expo-modules-core";
import { Stack, useLocalSearchParams, router } from "expo-router";
import { useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Alert, View, Button } from "react-native";

import {
  useKeyboard,
  getUniqueExerciseTitles,
  exerciseFormSchema,
} from "../../../global";
import { useAllSessionData } from "../../../global/hooks/useAllSessionData";
import type { ExerciseProps, SessionProps } from "../../../global/types";
import { useSessionsStore, useTemplatesStore } from "../../../store";
import { TEMPLATES, SESSIONS } from "../../../store/keys";
import { Input } from "../../forms";

interface ExerciseEditorProps {
  isTemplate?: boolean;
}

export const ExerciseEditor = ({ isTemplate }: ExerciseEditorProps) => {
  const { t } = useTranslation();
  const { isKeyboardVisible } = useKeyboard();

  const params = useLocalSearchParams<{
    sessionID: string;
    exerciseID?: string;
  }>();
  const { sessionID, exerciseID } = params;

  const allSessions = useAllSessionData();

  const storeKey = isTemplate ? TEMPLATES : SESSIONS;
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore;

  const store = useStore();
  const sessions = (store as unknown as Record<string, unknown>)[
    storeKey
  ] as SessionProps[];
  const { addExercise, editExercise, deleteExercise } = store;

  const targetSession = useMemo(
    () => sessions.find((s: SessionProps) => s.id === sessionID),
    [sessions, sessionID],
  );

  const targetExercise = useMemo(
    () =>
      targetSession?.exercises?.find((e: ExerciseProps) => e.id === exerciseID),
    [targetSession, exerciseID],
  );

  const form = useForm({
    defaultValues: {
      title: targetExercise?.title || "",
      comment: targetExercise?.comment || "",
    },
  });

  const saveExercise = useCallback(() => {
    if (!sessionID) return;

    const formValues = form.state.values;
    const result = exerciseFormSchema.safeParse(formValues);

    if (!result.success) {
      alert(t("alert.fillRequired"));
      return;
    }

    const exerciseData: ExerciseProps = {
      id: exerciseID || uuid.v4(),
      title: result.data.title.trim(),
      comment: result.data.comment.trim(),
    };

    if (exerciseID) {
      editExercise(sessionID, exerciseID, exerciseData);
      router.dismissTo({
        pathname: `/${isTemplate ? "template" : "session"}/[sessionID]`,
        params: { sessionID },
      });
      return;
    }

    addExercise(sessionID, exerciseData);
    router.dismissTo({
      pathname: `/${isTemplate ? "template" : "session"}/[sessionID]/exercise/[exerciseID]`,
      params: { sessionID, exerciseID: exerciseData.id },
    });
  }, [addExercise, editExercise, form, exerciseID, sessionID, isTemplate, t]);

  const confirmDelete = useCallback(() => {
    if (!sessionID || !exerciseID) return;

    Alert.alert(
      t("alert.deleteExercise.title"),
      t("areYouSure"),
      [
        { text: t("action.cancel"), style: "cancel" },
        {
          text: t("action.confirm"),
          style: "default",
          onPress: () => {
            deleteExercise(sessionID, exerciseID);
            router.dismissTo({
              pathname: `/${isTemplate ? "template" : "session"}/[sessionID]`,
              params: { sessionID },
            });
          },
        },
      ],
      { cancelable: true },
    );
  }, [t, deleteExercise, exerciseID, sessionID, isTemplate]);

  const title = useMemo(() => {
    let res = exerciseID
      ? t("header.editExercise")
      : t("header.createExercise");

    if (targetExercise?.title) {
      res += ` (${targetExercise.title})`;
    }

    return (isTemplate ? "*" : "") + res;
  }, [t, exerciseID, targetExercise?.title, isTemplate]);

  const uniqueExerciseTitles = useMemo(
    () => getUniqueExerciseTitles(allSessions),
    [allSessions],
  );

  return (
    <>
      <Stack.Screen options={{ title, headerBackVisible: false }} />

      <View style={styles.formWrap}>
        <form.Field name="title">
          {(field) => (
            <Input
              style={styles.field}
              label={t("label.title")}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              onBlur={field.handleBlur}
              name="title"
              autocomplete={uniqueExerciseTitles}
              required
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
            />
          )}
        </form.Field>
      </View>

      {!isKeyboardVisible && (
        <>
          {targetExercise && (
            <View style={{ ...styles.btn, bottom: 40 }}>
              <Button
                title={t("action.deleteExercise")}
                color="red"
                onPress={confirmDelete}
              />
            </View>
          )}

          <View style={styles.btn}>
            <Button
              title={
                targetExercise
                  ? t("action.updateExercise")
                  : t("action.addExercise")
              }
              onPress={saveExercise}
            />
          </View>
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  formWrap: { flex: 1 },
  field: { marginTop: 20 },
  btn: { position: "absolute", bottom: 0, width: "100%" },
});
