import Ionicons from '@expo/vector-icons/Ionicons'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import type { ComponentProps } from 'react'

interface IActionIconProps {
  name: ComponentProps<typeof Ionicons>['name'] | 'edit'
  size?: number
  className?: string
}

export const ActionIcon = ({ name, size = 32, className = '!text-icon-affordance' }: IActionIconProps) =>
  name === 'edit' ? (
    <MaterialCommunityIcons name="pencil-circle-outline" size={size} className={className} accessible={false} />
  ) : (
    <Ionicons name={name} size={size} className={className} accessible={false} />
  )
