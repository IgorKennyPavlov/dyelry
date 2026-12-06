import { uuid } from "expo-modules-core";
import { Stack, useLocalSearchParams, router } from "expo-router";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Text, FlatList, View, Button, ListRenderItemInfo } from "react-native";

import { SetListItem } from "./set";
import { getExerciseInterval, listItemClasses } from "../../../global";
import type {
  SessionProps,
  ExerciseProps,
  SetProps,
} from "../../../global/types";
import { useSessionsStore, useTemplatesStore } from "../../../store";
import { TEMPLATES, SESSIONS } from "../../../store/keys";

interface ExerciseViewProps {
  isTemplate?: boolean;
}

export const Exercise = ({ isTemplate }: ExerciseViewProps) => {
  const params = useLocalSearchParams<{
    sessionID: string;
    exerciseID: string;
  }>();
  const { sessionID, exerciseID } = params;
  const { t } = useTranslation();

  const storeKey = isTemplate ? TEMPLATES : SESSIONS;
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore;

  const store = useStore();
  const sessions = (store as unknown as Record<string, unknown>)[
    storeKey
  ] as SessionProps[];
  const { addSet } = store;

  const targetSession = useMemo(
    () => sessions.find((s: SessionProps) => s.id === sessionID),
    [sessions, sessionID],
  );

  const targetExercise = useMemo(
    () =>
      targetSession?.exercises?.find((e: ExerciseProps) => e.id === exerciseID),
    [targetSession, exerciseID],
  );

  const createSet = useCallback(() => {
    if (!isTemplate) {
      router.push({
        pathname: `/session/[sessionID]/exercise/[exerciseID]/set/timer`,
        params: { sessionID, exerciseID },
      });
      return;
    }

    const id = uuid.v4();
    addSet(sessionID, exerciseID, { id });
    router.push({
      pathname: `/template/[sessionID]/exercise/[exerciseID]/set/[setID]`,
      params: { sessionID, exerciseID, setID: id },
    });
  }, [addSet, exerciseID, isTemplate, sessionID]);

  const showAddBtn = useMemo(
    () =>
      isTemplate ||
      !targetExercise?.sets?.length ||
      !!getExerciseInterval(targetExercise)[1],
    [targetExercise, isTemplate],
  );

  const listOffset = useMemo(() => (showAddBtn ? 76 : 40), [showAddBtn]);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: (isTemplate ? "*" : "") + targetExercise?.title,
        }}
      />

      {targetExercise?.sets?.length ? (
        <View style={{ paddingBottom: listOffset }}>
          <View className={listItemClasses.header}>
            <Text className="w-[15%]">
              {t("list.set.weight").toUpperCase()}
            </Text>
            <Text className="w-[15%]">{t("list.set.reps").toUpperCase()}</Text>
            <Text className="w-[20%]">
              {t("list.set.duration").toUpperCase()}
            </Text>
            <Text className="w-[30%]">{t("list.set.feels").toUpperCase()}</Text>
            <Text className="w-[20%]">{t("list.set.rest").toUpperCase()}</Text>
          </View>

          <FlatList
            data={targetExercise.sets}
            renderItem={(props: ListRenderItemInfo<SetProps>) => (
              <SetListItem
                sessionID={sessionID}
                exerciseID={exerciseID}
                isTemplate={isTemplate}
                {...props}
              />
            )}
          />
        </View>
      ) : (
        <View className="h-[200px] justify-center items-center">
          <Text>{t("list.set.empty.title")}</Text>
        </View>
      )}

      {showAddBtn && (
        <View className="absolute bottom-0 w-full">
          <Button
            title={t("action.addSet")}
            color="green"
            onPress={createSet}
          />
        </View>
      )}
    </>
  );
};
