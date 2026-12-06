import { router } from "expo-router";
import { useMemo, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  FlatList,
  ListRenderItemInfo,
  Animated,
  Button,
  Dimensions,
} from "react-native";

import {
  useHorizontalSwipeAnimation,
  useSwipe,
  listItemClasses,
} from "../global";
import { SessionProps } from "../global/types";
import { useTemplatesStore } from "../store";
import { SessionListItem } from "./session";
import { TEMPLATES } from "../store/keys";

const PAGE_SIZE = 10;

export const TemplateList = () => {
  const { t } = useTranslation();
  const { [TEMPLATES]: templates } = useTemplatesStore();
  const [startIdx, setStartIdx] = useState(0);

  const page = useMemo(
    () => templates.slice(startIdx, startIdx + PAGE_SIZE),
    [templates, startIdx],
  );

  const changePage = (direction: number) => {
    const newIdx = startIdx + PAGE_SIZE * direction;
    setStartIdx(Math.max(Math.min(newIdx, templates.length), 0));
  };

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation();
  const screenWidth = Dimensions.get("window").width;

  const { onTouchStart, onTouchEnd } = useSwipe(
    () => animateSwipe(-screenWidth, screenWidth, () => changePage(1)),
    () => animateSwipe(screenWidth, -screenWidth, () => changePage(-1)),
  );

  const addTemplate = useCallback(() => {
    router.push({ pathname: `/template/editor` });
  }, []);

  return (
    <>
      <Animated.View
        className="grow"
        style={{ transform: [{ translateX: animatedXPos }] }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {page?.length ? (
          <View className="pb-[116px]">
            <View className={listItemClasses.header}>
              <Text className="w-[75%]">
                {t("list.template.tag").toUpperCase()}
              </Text>
            </View>

            <FlatList
              data={page}
              renderItem={(props: ListRenderItemInfo<SessionProps>) => (
                <SessionListItem isTemplate {...props} />
              )}
            />
          </View>
        ) : (
          <View className="h-[200px] justify-center items-center">
            <Text>{t("list.template.empty.title")}</Text>
          </View>
        )}
      </Animated.View>

      <View className="absolute bottom-0 w-full">
        <Button title={t("action.addTemplate")} onPress={addTemplate} />
      </View>
    </>
  );
};
