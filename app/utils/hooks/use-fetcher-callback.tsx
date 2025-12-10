import * as React from "react";
import { type FetcherWithComponents, useFetcher } from "react-router";

/**
 * A higher-order function that creates a new FetcherWithComponentsCallback instance, which extends the FetcherWithComponents interface.
 * The new instance includes an additional method `reset` that can be used to reset the state of the fetcher.
 * It also includes a boolean `isPending` property that indicates whether the fetcher is currently submitting.
 *
 * @template T - The type of data returned by the fetcher.
 * @param fetcherWithComponents - The FetcherWithComponents instance to be extended.
 * @returns A new FetcherWithComponentsCallback instance.
 */
export type FetcherWithComponentsCallback<T> = FetcherWithComponents<T> & {
  isPending: boolean;
  reset: () => void;
};

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type FetcherResult<T = any> = {
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  [extraProps: string]: any;
  data?: T;
  success: boolean;
};

type FetcherData<T> = T extends object ? T & { success: boolean } : never;

type FetcherOptions<T> = {
  onError?: (data: FetcherData<T>) => void;
  onSuccess?: (data: FetcherData<T>) => void;
} & Parameters<typeof useFetcher>[0];

/**
 * Custom hook that wraps the useFetcher hook with the ability to provide callback and reset data.
 *
 * @param {Object} props - Optional options to pass to the useFetcher hook.
 * @returns {Object} - An object containing fetcher properties with added reset functionality and isPending boolean.
 */
export function useFetcherCallback<T extends object>(
  props: FetcherOptions<T> = {}
): FetcherWithComponentsCallback<T> {
  const fetcher = useFetcher<T>({
    key: props.key,
  });

  const [data, setData] = React.useState<T | undefined>(
    fetcher.data as T | undefined
  );

  const successCallbackRef = React.useRef(props.onSuccess);
  const errorCallbackRef = React.useRef(props.onError);

  React.useEffect(() => {
    successCallbackRef.current = props.onSuccess;
    errorCallbackRef.current = props.onError;
  }, [props.onSuccess, props.onError]);

  React.useEffect(() => {
    if (fetcher.state === "idle") {
      setData(fetcher.data as T | undefined);
    }
  }, [fetcher.state, fetcher.data]);

  React.useEffect(() => {
    if (fetcher.state !== "idle" || !fetcher.data) return;

    const result = fetcher.data as FetcherData<T>;
    setData(result);

    if (result.success) {
      successCallbackRef.current?.(result);
    } else {
      errorCallbackRef.current?.(result);
    }
  }, [fetcher.data, fetcher.state]);

  return {
    ...fetcher,
    data,
    isPending: fetcher.state !== "idle",
    reset: () => setData(undefined),
  };
}
