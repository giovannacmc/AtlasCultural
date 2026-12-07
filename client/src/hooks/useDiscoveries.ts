import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { addDiscovery, fetchDiscoveries, removeDiscovery } from "../api/discoveries";
import { useAuth } from "../contexts/AuthContext";
import type { Discovery, DiscoveryKind, NewDiscovery } from "../types/discovery";

const DISCOVERIES_KEY = ["discoveries"];

function isSameItem(discovery: Discovery, kind: DiscoveryKind, itemId: string) {
  return discovery.kind === kind && discovery.itemId === itemId;
}

export function useDiscoveries() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: discoveries = [] } = useQuery({
    queryKey: DISCOVERIES_KEY,
    queryFn: fetchDiscoveries,
    enabled: Boolean(user),
  });

  const { mutate: toggleDiscovery } = useMutation({
    mutationFn: async ({ discovery, isKnown }: { discovery: NewDiscovery; isKnown: boolean }) => {
      if (isKnown) {
        await removeDiscovery(discovery.kind, discovery.itemId);
      } else {
        await addDiscovery(discovery);
      }
    },
    onMutate: async ({ discovery, isKnown }) => {
      await queryClient.cancelQueries({ queryKey: DISCOVERIES_KEY });
      const previous = queryClient.getQueryData<Discovery[]>(DISCOVERIES_KEY) ?? [];
      const next = isKnown
        ? previous.filter((item) => !isSameItem(item, discovery.kind, discovery.itemId))
        : [{ ...discovery, createdAt: new Date().toISOString() }, ...previous];

      queryClient.setQueryData(DISCOVERIES_KEY, next);
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(DISCOVERIES_KEY, context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: DISCOVERIES_KEY });
      queryClient.invalidateQueries({ queryKey: ["passport"] });
    },
  });

  function isKnown(kind: DiscoveryKind, itemId: string) {
    return discoveries.some((discovery) => isSameItem(discovery, kind, itemId));
  }

  function toggle(discovery: NewDiscovery) {
    toggleDiscovery({ discovery, isKnown: isKnown(discovery.kind, discovery.itemId) });
  }

  const visitedCountryCodes = useMemo(
    () => new Set(discoveries.map((discovery) => discovery.countryCode)),
    [discoveries],
  );

  return { discoveries, isKnown, toggle, visitedCountryCodes };
}
