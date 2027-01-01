import { useEffect, useState } from 'react'

import { watchRename } from '@/store/movement-drafts'

export const useMovementTitle = (initial: string) => {
  const [name, setName] = useState(initial)
  useEffect(() => watchRename((source, destination) => setName((value) => (value === source ? destination : value))), [])

  return name
}
