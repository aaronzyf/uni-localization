import { useCallback, useState } from 'react';

export interface CallPromiseState<TResult> {
  result: TResult | null;
  loading: boolean;
  error: Error | null;
}

export interface CallPromise<TArgs extends unknown[], TResult> extends CallPromiseState<TResult> {
  commit: (...args: TArgs) => Promise<TResult | null>;
  reset: () => void;
}

/** 统一异步调用状态：结果、加载、错误与重试入口。 */
export function useCallPromise<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
): CallPromise<TArgs, TResult> {
  const [result, setResult] = useState<TResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const commit = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setLoading(true);
      setError(null);
      try {
        const value = await action(...args);
        setResult(value);
        return value;
      } catch (cause: unknown) {
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [action],
  );

  const reset = useCallback((): void => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  return { result, loading, error, commit, reset };
}
