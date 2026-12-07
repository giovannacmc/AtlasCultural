import { Suspense, useState, type ReactNode } from "react";

type Props = {
  when: boolean;
  children: ReactNode;
};

export function LazyMount({ when, children }: Props) {
  const [hasMounted, setHasMounted] = useState(when);

  if (when && !hasMounted) {
    setHasMounted(true);
  }

  return hasMounted ? <Suspense fallback={null}>{children}</Suspense> : null;
}
