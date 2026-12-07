type TSuccessResult<T> = { ok: true; value: T }
type TFailureResult = { ok: false; error: unknown }

export type TResult<T> = TSuccessResult<T> | TFailureResult

export const attempt = <T>(run: () => T): TResult<T> => {
  // eslint-disable-next-line dyelry/prefer-attempt -- This is the synchronous attempt boundary.
  try {
    return { ok: true, value: run() }
  } catch (error) {
    return { ok: false, error }
  }
}

export const attemptAsync = async <T>(run: () => T): Promise<TResult<Awaited<T>>> => {
  // eslint-disable-next-line dyelry/prefer-attempt -- Catch both invoking the callback and awaiting its result.
  try {
    return { ok: true, value: await run() }
  } catch (error) {
    return { ok: false, error }
  }
}
