import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delayInMs: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayInMs);
    return () => clearTimeout(timer);
  }, [value, delayInMs]);

  return debouncedValue;
}
