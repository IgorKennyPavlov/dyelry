import { splitGraphemes } from 'unicode-segmenter/grapheme'

const usernameLimit = 15

export const formatProfileName = (username: string) => {
  const [firstWord = '', secondWord] = username.trim().split(/\s+/, 2)
  const [firstInitial = '', nextInitial = ''] = splitGraphemes(firstWord)
  const [secondInitial = ''] = secondWord ? splitGraphemes(secondWord) : [nextInitial]

  const characters = [...splitGraphemes(username)]
  const label = characters.length > usernameLimit ? `${characters.slice(0, usernameLimit - 1).join('')}…` : username

  return { initials: (firstInitial + secondInitial).toUpperCase(), label }
}
