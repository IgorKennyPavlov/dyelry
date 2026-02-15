import { useForm } from "@tanstack/react-form";
import { uuid } from "expo-modules-core";
import {
  Tabs,
  useFocusEffect,
  useLocalSearchParams,
  router,
} from "expo-router";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button, View, StyleSheet, Alert, Dimensions } from "react-native";

import { useKeyboard, getSessionTitle } from "../../global";
import type { SessionProps } from "../../global/types";
import { useSessionsStore, useTemplatesStore } from "../../store";
import { TEMPLATES, SESSIONS } from "../../store/keys";
import { Input } from "../forms";

interface SessionEditorProps {
  isTemplate?: boolean;
}

const REPLACER = ["id", "title", "exercises", "sets", "weight", "reps", "side"];

export const SessionEditor = ({ isTemplate }: SessionEditorProps) => {
  const { t } = useTranslation();
  const { isKeyboardVisible } = useKeyboard();

  const { sessionID } = useLocalSearchParams<{
    sessionID?: string;
  }>();

  const { addSession: addTemplateSession } = useTemplatesStore();

  const storeKey = isTemplate ? TEMPLATES : SESSIONS;
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore;

  const store = useStore();
  const sessions = (store as unknown as Record<string, unknown>)[
    storeKey
  ] as SessionProps[];
  const { addSession, editSession, deleteSession } = store;

  const targetSession = useMemo(
    () => sessions.find((s: SessionProps) => s.id === sessionID),
    [sessions, sessionID],
  );

  const title = useMemo(
    () => getSessionTitle(targetSession, isTemplate),
    [targetSession, isTemplate],
  );

  const form = useForm({
    defaultValues: {
      title: "",
      comment: "",
    },
  });

  useFocusEffect(
    useCallback(() => {
      form.setFieldValue("title", targetSession?.title || "");
      form.setFieldValue("comment", targetSession?.comment || "");
    }, [form, targetSession]),
  );

  const saveSession = useCallback(() => {
    const { comment, title } = form.state.values;
    const sessionData: SessionProps = {
      id: sessionID || uuid.v4(),
      comment: comment.trim(),
      title: title.trim(),
    };

    if (sessionID) {
      editSession(sessionID, sessionData);
      router.dismissTo(`/${isTemplate ? "template" : "session"}`);
      return;
    }

    addSession(sessionData);
    router.dismissTo({
      pathname: `/${isTemplate ? "template" : "session"}/[sessionID]`,
      params: { sessionID: sessionData.id },
    });
  }, [addSession, editSession, form, sessionID, isTemplate]);

  const confirmDelete = useCallback(() => {
    if (!sessionID) return;

    Alert.alert(
      t("alert.deleteSession.title"),
      t("areYouSure"),
      [
        { text: t("action.cancel"), style: "cancel" },
        {
          text: t("action.confirm"),
          style: "default",
          onPress: () => {
            router.dismissTo(`/${isTemplate ? "template" : "session"}`);
            deleteSession(sessionID);
          },
        },
      ],
      { cancelable: true },
    );
  }, [deleteSession, sessionID, isTemplate, t]);

  const copySession = useCallback(() => {
    if (!targetSession) return;

    const tplString = JSON.stringify(targetSession, REPLACER);
    const sessionCopy: SessionProps = JSON.parse(
      tplString,
      (key: string, value: unknown) => (key === "id" ? uuid.v4() : value),
    );

    addTemplateSession({
      ...sessionCopy,
      title: sessionCopy.title + `(${t("copy")})`,
    });
    router.replace("/template");
  }, [addTemplateSession, targetSession, t]);

  return (
    <>
      <Tabs.Screen options={{ title }} />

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
          {sessionID && (
            <View style={{ ...styles.btn, bottom: 40 }}>
              <Button
                title={t("action.deleteSession")}
                color="red"
                onPress={confirmDelete}
              />
            </View>
          )}

          <>
            <View style={{ ...styles.btnCompact, ...styles.btnLeft }}>
              <Button
                title={
                  targetSession
                    ? t("action.updateSession")
                    : t("action.addSession")
                }
                onPress={saveSession}
              />
            </View>
            <View style={{ ...styles.btnCompact, ...styles.btnRight }}>
              <Button
                title={t("action.toTemplates")}
                color="orange"
                disabled={!targetSession}
                onPress={copySession}
              />
            </View>
          </>
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  formWrap: { flex: 1 },
  field: { marginTop: 20 },
  btn: { position: "absolute", bottom: 0, width: "100%" },
  btnCompact: {
    position: "absolute",
    bottom: 0,
    width: Dimensions.get("window").width / 2,
  },
  btnLeft: { left: 0 },
  btnRight: { right: 0 },
});
