import { FlatList, type FlatListProps, View } from 'react-native'

import { useReportKeyboard } from './use-report-keyboard'

interface IReportListProps<T> extends Pick<
  FlatListProps<T>,
  | 'data'
  | 'renderItem'
  | 'keyExtractor'
  | 'ListHeaderComponent'
  | 'ListEmptyComponent'
  | 'numColumns'
  | 'columnWrapperStyle'
  | 'className'
  | 'contentContainerClassName'
> {
  visible?: boolean
}

export const ReportList = <T,>({ visible = true, ...props }: IReportListProps<T>) => {
  const { viewport, list, overlap, updateInset, revealField, offset } = useReportKeyboard<T>(visible)

  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <FlatList
        {...props}
        ref={list}
        style={{ marginBottom: overlap }}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y
        }}
        scrollEventThrottle={16}
        onFocus={revealField}
        onLayout={revealField}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </View>
  )
}
