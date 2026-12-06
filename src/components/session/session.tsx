import { useLocalSearchParams, router, Tabs } from "expo-router";
import { useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Text, View, Button, FlatList, ListRenderItemInfo } from "react-native";

import { ExerciseListItem } from "./exercise";
import { getSessionTitle, listItemClasses } from "../../global";
import type { SessionProps, ExerciseProps } from "../../global/types";
import { useSessionsStore, useTemplatesStore } from "../../store";
import { TEMPLATES, SESSIONS } from "../../store/keys";

interface SessionViewProps {
  isTemplate?: boolean;
}

export const Session = ({ isTemplate }: SessionViewProps) => {
  const { t } = useTranslation();
  const storeKey = isTemplate ? TEMPLATES : SESSIONS;
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore;

  const store = useStore();
  const sessions = (store as unknown as Record<string, unknown>)[
    storeKey
  ] as SessionProps[];

  const params = useLocalSearchParams<{ sessionID: string }>();
  const { sessionID } = params;

  const targetSession = useMemo(
    () => sessions.find((s: SessionProps) => s.id === sessionID),
    [sessions, sessionID],
  );

  const addExercise = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? "template" : "session"}/[sessionID]/editor`,
      params: { sessionID },
    });
  }, [sessionID, isTemplate]);

  const title = useMemo(
    () => getSessionTitle(targetSession, isTemplate),
    [targetSession, isTemplate],
  );

  return (
    <>
      <Tabs.Screen options={{ title, headerShown: true }} />

      {targetSession?.exercises?.length ? (
        <View className="pb-[76px]">
          <View className={listItemClasses.header}>
            <Text className="w-[40%]">
              {t("list.exercise.title").toUpperCase()}
            </Text>
            <Text className="w-[30%]">
              {t("list.exercise.duration").toUpperCase()}
            </Text>
            <Text className="w-[20%]">
              {t("list.exercise.kgPerMin").toUpperCase()}
            </Text>
          </View>

          <FlatList
            data={targetSession.exercises}
            renderItem={(props: ListRenderItemInfo<ExerciseProps>) => (
              <ExerciseListItem
                sessionID={sessionID}
                isTemplate={isTemplate}
                {...props}
              />
            )}
          />
        </View>
      ) : (
        <View className="h-[200px] justify-center items-center">
          <Text>{t("list.exercise.empty.title")}</Text>
        </View>
      )}

      <View className="absolute bottom-0 w-full">
        <Button
          title={t("action.addExercise")}
          color="green"
          onPress={addExercise}
        />
      </View>
    </>
  );
};
