import { Text, ListRenderItemInfo, View } from "react-native";

import { listItemClasses } from "../../global";

interface DataByMuscleProps {
  title: string;
  sets: number;
  weight: [number, number];
}

export const StatsListItem = (props: ListRenderItemInfo<DataByMuscleProps>) => {
  const {
    title,
    sets,
    weight: [left, right],
  } = props.item;

  return (
    <View className={listItemClasses.plaque}>
      <Text className="w-[50%]">{title}</Text>
      <Text className="w-[25%]">{sets}</Text>
      <Text className="w-[25%]">
        {left === right ? left : `${left} | ${right}`}
      </Text>
    </View>
  );
};
