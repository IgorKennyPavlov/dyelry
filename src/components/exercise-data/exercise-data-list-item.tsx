import AntDesign from "@expo/vector-icons/AntDesign";
import { router } from "expo-router";
import { useCallback } from "react";
import { Text, ListRenderItemInfo, Pressable, View } from "react-native";

import { listItemClasses } from "../../global";

export interface ExerciseDataListItemProps {
  title: string;
  isDescribed: boolean;
}

export const ExerciseDataListItem = (
  props: ListRenderItemInfo<ExerciseDataListItemProps>,
) => {
  const { title, isDescribed } = props.item;

  const editExerciseData = useCallback(() => {
    router.push({
      pathname: "/exercise-data/[exerciseTitle]",
      params: { exerciseTitle: title },
    });
  }, [title]);

  return (
    <Pressable className={listItemClasses.plaque} onPress={editExerciseData}>
      <Text className="w-[75%]" numberOfLines={2}>
        {title}
      </Text>
      <View className="w-[25%] items-end">
        {isDescribed ? (
          <AntDesign name="check-square" size={24} />
        ) : (
          <AntDesign name="close-square" size={24} />
        )}
      </View>
    </Pressable>
  );
};
