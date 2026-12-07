import { expect, test } from 'bun:test'

import { attempt, attemptAsync } from '@/global/attempt'
import type { TResult } from '@/global/attempt'

const throwValue = (value: unknown): never => {
  throw value
}

test('attempt returns the precise value, preserving identity on success or failure', () => {
  const value = { id: 'session' }
  const result: TResult<typeof value> = attempt(() => value)
  expect(result.ok && result.value).toBe(value)
  for (const error of [new Error('failed'), value, 'reason', null, undefined]) {
    const failure = attempt(() => throwValue(error))
    expect(failure.ok).toBe(false)
    if (!failure.ok) expect(failure.error).toBe(error)
  }
})

test('attemptAsync awaits callbacks returning promises, promise-like values, or plain values', async () => {
  const resolved: TResult<number> = await attemptAsync(() => Promise.resolve(42))
  expect(resolved).toEqual({ ok: true, value: 42 })
  expect(await attemptAsync(() => undefined)).toEqual({ ok: true, value: undefined })

  const template = { id: 'template' }
  const thenable = { then: (resolve: (value: typeof template) => void) => queueMicrotask(() => resolve(template)) }
  const adopted: TResult<typeof template> = await attemptAsync(() => thenable)
  expect(adopted.ok && adopted.value).toBe(template)
})

test('attemptAsync preserves thrown and rejected values, including throws during thenable assimilation', async () => {
  const error = { reason: 'native failure' }
  const callbacks: (() => unknown)[] = [
    () => throwValue('synchronous throw'),
    () => Promise.reject(error),
    () => ({
      get then() {
        return throwValue(error)
      },
    }),
  ]
  for (const [index, callback] of callbacks.entries()) {
    const result = await attemptAsync(callback)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toBe(index === 0 ? 'synchronous throw' : error)
  }
})
