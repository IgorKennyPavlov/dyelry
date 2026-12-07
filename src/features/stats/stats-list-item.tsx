import { Text, type ListRenderItemInfo, View } from 'react-native'

import { listItemClasses } from '@/global/styles/list-item-common-styles'

interface IDataByMuscleProps {
  title: string
  sets: number
  weight: [number, number]
}

export const StatsListItem = (props: ListRenderItemInfo<IDataByMuscleProps>) => {
  const {
    title,
    sets,
    weight: [left, right],
  } = props.item

  return (
    <View className={listItemClasses.plaque}>
      <Text className="text-content-primary w-[50%]">{title}</Text>
      <Text className="text-content-primary w-[25%]">{sets}</Text>
      <Text className="text-content-primary w-[25%]">{left === right ? left : `${left} | ${right}`}</Text>
    </View>
  )
}
