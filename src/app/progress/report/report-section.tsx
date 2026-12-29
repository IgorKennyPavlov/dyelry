import { Children, type ReactNode } from 'react'
import { Text, View } from 'react-native'

interface IReportSectionProps {
  title: string
  search?: ReactNode
  children: ReactNode
}

export const ReportSection = ({ title, search, children }: IReportSectionProps) => (
  <View className="mt-3 gap-2">
    <Text accessibilityRole="header" className="text-lg font-bold text-content-primary">
      {title}
    </Text>
    {search}
    <View className="rounded-[14px] border border-outline-row bg-surface-autocomplete px-3">
      {Children.map(Children.toArray(children), (row, index) => (
        <View className={index ? 'border-t border-outline-separator' : ''}>{row}</View>
      ))}
    </View>
  </View>
)
