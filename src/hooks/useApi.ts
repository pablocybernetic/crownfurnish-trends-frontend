import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toApiError } from '../services/api';
import type { ApiError } from '../types';

type AsyncFn<Args extends unknown[], Result> = (...args: Args) => Promise<Result>;

interface UseApiOptions<Args extends unknown[], Result> {
  immediate?: boolean;
  defaultArgs?: Args;
  initialData?: Result | null;
  onSuccess?: (result: Result) => void;
  onError?: (error: ApiError) => void;
}

interface UseApiState<Result> {
  data: Result | null;
  error: ApiError | null;
  loading: boolean;
}

export const useApi = <Args extends unknown[], Result>(
  asyncFunction: AsyncFn<Args, Result>,
  options: UseApiOptions<Args, Result> = {},
) => {
  const {
    immediate = false,
    defaultArgs,
    initialData = null,
    onSuccess,
    onError,
  } = options;

  const isMountedRef = useRef(true);
  const [state, setState] = useState<UseApiState<Result>>({
    data: initialData,
    error: null,
    loading: immediate,
  });

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const setSafeState = useCallback((updater: (prev: UseApiState<Result>) => UseApiState<Result>) => {
    setState((prev) => {
      if (!isMountedRef.current) {
        return prev;
      }
      return updater(prev);
    });
  }, []);

  const execute = useCallback(async (...args: Args): Promise<Result> => {
    setSafeState((prev) => ({ ...prev, error: null, loading: true }));

    try {
      const result = await asyncFunction(...args);
      setSafeState(() => ({ data: result, error: null, loading: false }));
      onSuccess?.(result);
      return result;
    } catch (error) {
      const apiError = toApiError(error);
      setSafeState((prev) => ({ ...prev, error: apiError, loading: false }));
      onError?.(apiError);
      throw apiError;
    }
  }, [asyncFunction, onError, onSuccess, setSafeState]);

  const reset = useCallback(() => {
    setSafeState(() => ({ data: initialData, error: null, loading: false }));
  }, [initialData, setSafeState]);

  const setData = useCallback((updater: Result | ((value: Result | null) => Result | null)) => {
    setSafeState((prev) => {
      const nextData = typeof updater === 'function'
        ? (updater as (value: Result | null) => Result | null)(prev.data)
        : updater;

      return { ...prev, data: nextData };
    });
  }, [setSafeState]);

  useEffect(() => {
    if (immediate) {
      void execute(...((defaultArgs ?? []) as Args)).catch(() => undefined);
    }
  }, [defaultArgs, execute, immediate]);

  return useMemo(() => ({
    data: state.data,
    error: state.error,
    loading: state.loading,
    execute,
    reset,
    setData,
  }), [execute, reset, setData, state.data, state.error, state.loading]);
};

export default useApi;

