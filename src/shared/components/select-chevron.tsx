import { ActionIcon } from './action-icon'

interface ISelectChevronProps {
  expanded: boolean
  className?: string
}

export const SelectChevron = ({ expanded, className }: ISelectChevronProps) => (
  <ActionIcon name={expanded ? 'selectClose' : 'selectOpen'} size={22} className={className} />
)
