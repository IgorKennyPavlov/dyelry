import Ionicons from '@expo/vector-icons/Ionicons'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'

const icons = {
  hall: 'trophy-outline',
  medal: 'medal-outline',
  picture: 'image-outline',
  json: 'code-slash-outline',
  add: 'add',
  confirm: 'checkmark',
  close: 'close',
  delete: 'trash-outline',
  copy: 'copy-outline',
  import: 'download-outline',
  share: 'share-outline',
  back: 'arrow-back',
  goTo: 'arrow-forward',
  start: 'play',
  stop: 'stop',
  retry: 'refresh-outline',
  settings: 'settings-outline',
  signOut: 'exit-outline',
  info: 'information-circle-outline',
  filter: 'options-outline',
  options: 'ellipsis-horizontal',
  preview: 'eye-outline',
  open: 'open-outline',
  recover: 'document-outline',
  backup: 'archive-outline',
  manageData: 'folder-open-outline',
  keep: 'bookmark-outline',
  merge: 'git-merge-outline',
  warning: 'warning-outline',
  programs: 'albums-outline',
  list: 'list-outline',
  firstStep: 'play-skip-back-outline',
  nextStep: 'play-skip-forward-outline',
  finish: 'flag-outline',
  history: 'time-outline',
  superset: 'swap-horizontal-outline',
  dropSet: 'trending-down-outline',
  ungroup: 'unlink-outline',
  checked: 'checkbox',
  unchecked: 'square-outline',
  previous: 'chevron-back',
  next: 'chevron-forward',
  expand: 'arrow-down',
  collapse: 'arrow-up',
  selectOpen: 'chevron-down',
  selectClose: 'chevron-up',
  increase: 'add',
  decrease: 'remove',
  search: 'search-outline',
  moveDown: 'arrow-down',
  moveUp: 'arrow-up',
  edit: { material: 'pencil-circle-outline' },
  targets: { material: 'weight' },
  alphabetical: { material: 'sort-alphabetical-ascending' },
  descending: { material: 'sort-descending' },
  ascending: { material: 'sort-ascending' },
  recentFirst: { material: 'sort-calendar-descending' },
} as const

interface IActionIconProps {
  name: keyof typeof icons
  size?: number
  className?: string
}

export const ActionIcon = ({ name, size = 32, className = '!text-icon-affordance' }: IActionIconProps) => {
  const icon = icons[name]

  return typeof icon === 'string' ? (
    <Ionicons name={icon} size={size} className={className} accessible={false} />
  ) : (
    <MaterialCommunityIcons name={icon.material} size={size} className={className} accessible={false} />
  )
}
