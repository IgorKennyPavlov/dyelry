import type { TSESLint } from '@typescript-eslint/utils'
import { basename, dirname, extname, resolve, sep } from 'node:path'

const routeRoot = resolve(import.meta.dirname, '../src/app')
const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const platformSuffix = /\.(?:android|ios|native|web)$/
const declarationExtension = /^\.[cm]?ts$/
const routerExtension = /^\.[jt]sx?$/
const dynamicRoute = /^\[(?!\.\.\.\])[^[\]]+\]$/
const rootOnlyRouteNames = new Set(['+html', '+middleware', '+native-intent'])

function isRouteName(stem: string, isRoot: boolean): boolean {
  if (stem.endsWith('+api')) {
    const route = stem.slice(0, -'+api'.length)
    // Dots in a static API name are URL characters, except for a trailing platform suffix.
    return !platformSuffix.test(route) && (dynamicRoute.test(route) || route.split('.').every((part) => kebabCase.test(part)))
  }

  const route = stem.replace(platformSuffix, '')
  return (
    route === '_layout' || route === '+not-found' || dynamicRoute.test(route) || (isRoot && (route === '_sitemap' || rootOnlyRouteNames.has(stem)))
  )
}

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      filename: 'Use kebab-case for the source filename "{{ filename }}" or a supported Expo Router filename under src/app.',
    },
  },
  create(context) {
    const filePath = context.physicalFilename
    const extension = extname(filePath)
    const stem = basename(filePath, extension)
    const isDeclaration = declarationExtension.test(extension) && stem.endsWith('.d')
    const sourceName = (isDeclaration ? stem.slice(0, -2) : stem).replace(platformSuffix, '')

    if (kebabCase.test(sourceName)) return {}

    if (
      !isDeclaration &&
      routerExtension.test(extension) &&
      filePath.startsWith(`${routeRoot}${sep}`) &&
      isRouteName(stem, dirname(filePath) === routeRoot)
    ) {
      return {}
    }

    return {
      Program(node) {
        context.report({ node, messageId: 'filename', data: { filename: basename(filePath) } })
      },
    }
  },
} satisfies TSESLint.RuleModule<'filename'>
