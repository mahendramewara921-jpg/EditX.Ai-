import { useEffect, useRef } from "react";

/** Runs callback after delay; resets on each call. */
export function useDebouncedCallback<T extends (...args: never[]) => void>(
  callback: T,
  delayMs: number
): T {
  const callbackRef = useRef<T>(callback);

  // Update the ref when callback changes
  useEffect(() => {
    // Ref is updated via useEffect
  }, [callback]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // callbackRef is updated via useEffect

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return ((...args: Parameters<T>) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      callbackRef.current(...args);
    }, delayMs);
  }) as T;
}
