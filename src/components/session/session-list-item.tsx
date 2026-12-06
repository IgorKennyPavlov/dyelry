import MCI from "@expo/vector-icons/MaterialCommunityIcons";
import { uuid } from "expo-modules-core";
import { router } from "expo-router";
import { useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Text, ListRenderItemInfo, Pressable } from "react-native";
import type { GestureResponderEvent } from "react-native/Libraries/Types/CoreEventTypes";

import {
  listItemClasses,
  getIntervalSeconds,
  getSessionInterval,
} from "../../global";
import type { SessionProps } from "../../global/types";
import { useSessionsStore } from "../../store";

type SessionListItemProps = ListRenderItemInfo<SessionProps> & {
  isTemplate?: boolean;
};

const REPLACER = ["id", "title", "exercises", "sets", "weight", "reps", "side"];

export const SessionListItem = (props: SessionListItemProps) => {
  const { item: targetSession, isTemplate } = props;
  const basePart = isTemplate ? "template" : "session";
  const { t } = useTranslation();

  const { addSession } = useSessionsStore();

  const duration = useMemo(() => {
    if (!targetSession) return 0;

    const [start, end] = getSessionInterval(targetSession);

    if (!start) return 0;

    return end ? Math.round(getIntervalSeconds(end, start) / 60) : 0;
  }, [targetSession]);

  const openSession = useCallback(() => {
    router.push({
      pathname: `/${basePart}/[sessionID]`,
      params: { sessionID: targetSession.id },
    });
  }, [targetSession.id, basePart]);

  const editSession = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation();
      router.push({
        pathname: `/${basePart}/editor`,
        params: { sessionID: targetSession.id },
      });
    },
    [targetSession.id, basePart],
  );

  const targetSessionInterval = useMemo(
    () => getSessionInterval(targetSession),
    [targetSession],
  );

  const createSession = useCallback(() => {
    if (!targetSession) return;

    const tplString = JSON.stringify(targetSession, REPLACER);
    const sessionCopy: SessionProps = JSON.parse(
      tplString,
      (key: string, value: unknown) => (key === "id" ? uuid.v4() : value),
    );

    addSession(sessionCopy);
    router.push("/session");
  }, [targetSession, addSession]);

  return (
    <Pressable className={listItemClasses.plaque} onPress={openSession}>
      {!isTemplate && (
        <Text className="w-[25%]">
          {targetSessionInterval[0]?.toLocaleDateString("ru-RU") || "--"}
        </Text>
      )}

      <Text className={isTemplate ? "w-[75%]" : "w-[45%]"} numberOfLines={2}>
        {targetSession?.title}
      </Text>

      {!isTemplate && (
        <Text className="w-[20%]">
          {targetSessionInterval[1] ? `~${duration} ${t("min")}` : "--"}
        </Text>
      )}

      {isTemplate && (
        <Pressable className="w-[15%]" onPress={createSession}>
          <MCI name="plus" size={32} color="#444" />
        </Pressable>
      )}

      <Pressable className="w-[10%]" onPress={editSession}>
        <MCI name="pencil-circle-outline" size={32} color="#444" />
      </Pressable>
    </Pressable>
  );
};
