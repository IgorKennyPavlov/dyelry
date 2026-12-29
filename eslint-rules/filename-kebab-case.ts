import type { TSESLint } from '@typescript-eslint/utils'
import { basename, extname } from 'node:path'

const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const platformSuffix = /\.(?:android|ios|native|web)$/
const declarationExtension = /^\.[cm]?ts$/
export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      filename: 'Use kebab-case for the source filename "{{ filename }}".',
    },
  },
  create(context) {
    const filePath = context.physicalFilename
    const extension = extname(filePath)
    const stem = basename(filePath, extension)
    const isDeclaration = declarationExtension.test(extension) && stem.endsWith('.d')
    const sourceName = (isDeclaration ? stem.slice(0, -2) : stem).replace(platformSuffix, '')

    if (kebabCase.test(sourceName)) return {}

    return {
      Program(node) {
        context.report({ node, messageId: 'filename', data: { filename: basename(filePath) } })
      },
    }
  },
} satisfies TSESLint.RuleModule<'filename'>
