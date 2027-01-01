import { ActionIcon } from './action-icon'

interface ISelectChevronProps {
  expanded: boolean
  className?: string
}

export const SelectChevron = ({ expanded, className }: ISelectChevronProps) => (
  <ActionIcon name={expanded ? 'chevron-up' : 'chevron-down'} size={22} className={className} />
)
