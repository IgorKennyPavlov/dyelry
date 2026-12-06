import AntIcon from "@expo/vector-icons/AntDesign";
import { router } from "expo-router";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  View,
  Button,
  ListRenderItemInfo,
  Text,
  Pressable,
  Animated,
  Dimensions,
} from "react-native";

import {
  useSelectedWeek,
  useHorizontalSwipeAnimation,
  useSwipe,
  listItemClasses,
} from "../global";
import { SessionProps } from "../global/types";
import { useSessionsStore } from "../store";
import { DatePicker } from "./forms";
import { SessionListItem } from "./session";
import { SESSIONS } from "../store/keys";

export const SessionList = () => {
  const { t } = useTranslation();
  const { [SESSIONS]: sessions } = useSessionsStore();
  const { week, targetDate, shiftWeek, selectDate } = useSelectedWeek(sessions);
  const { monday, sunday, weekSessions } = week;

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation();
  const screenWidth = Dimensions.get("window").width;

  const { onTouchStart, onTouchEnd } = useSwipe(
    () => animateSwipe(-screenWidth, screenWidth, () => shiftWeek(1)),
    () => animateSwipe(screenWidth, -screenWidth, () => shiftWeek(-1)),
  );

  const addSession = useCallback(() => {
    router.push(`/session/editor`);
  }, []);

  const targetWeek = useMemo(() => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit" };
    const mondayString = monday.toLocaleDateString("ru-RU", o);
    const sundayString = sunday.toLocaleDateString("ru-RU", o);
    return `(${mondayString} - ${sundayString})`;
  }, [monday, sunday]);

  return (
    <>
      <Animated.View
        className="grow"
        style={{ transform: [{ translateX: animatedXPos }] }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {weekSessions?.length ? (
          <View className="pb-[140px]">
            <View className={listItemClasses.header}>
              <Text className="w-[25%]">
                {t("list.session.date").toUpperCase()}
              </Text>
              <Text className="w-[45%]">
                {t("list.session.tag").toUpperCase()}
              </Text>
              <Text className="w-[20%]">
                {t("list.session.duration").toUpperCase()}
              </Text>
            </View>

            <FlatList
              data={weekSessions}
              renderItem={(props: ListRenderItemInfo<SessionProps>) => (
                <SessionListItem {...props} />
              )}
            />
          </View>
        ) : (
          <View className="h-[200px] justify-center items-center">
            <Text>{t("list.session.empty.title")}</Text>
          </View>
        )}
      </Animated.View>

      <View className="absolute bottom-0 w-full gap-2">
        <View className="flex-row justify-between items-end px-2">
          <Pressable
            className="justify-center h-11"
            onPress={() => shiftWeek(-1)}
          >
            <AntIcon size={32} name="left-circle" />
          </Pressable>
          <DatePicker
            className="flex-1 px-3"
            name="targetDate"
            label={`${t("label.targetDate")} ${targetWeek}`}
            value={targetDate}
            onChange={selectDate}
          />
          <Pressable
            className="justify-center h-11"
            onPress={() => shiftWeek(1)}
          >
            <AntIcon size={32} name="right-circle" />
          </Pressable>
        </View>
        <Button title={t("action.addSession")} onPress={addSession} />
      </View>
    </>
  );
};
