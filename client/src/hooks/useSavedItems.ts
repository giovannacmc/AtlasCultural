import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addSavedItem, fetchSavedItems, removeSavedItem } from "../api/saved";
import { useAuth } from "../contexts/AuthContext";
import type { Discovery, DiscoveryKind, NewDiscovery } from "../types/discovery";

const SAVED_KEY = ["saved"];

function isSameItem(item: Discovery, kind: DiscoveryKind, itemId: string) {
  return item.kind === kind && item.itemId === itemId;
}

export function useSavedItems() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: savedItems = [] } = useQuery({
    queryKey: SAVED_KEY,
    queryFn: fetchSavedItems,
    enabled: Boolean(user),
  });

  const { mutate: toggleSaved } = useMutation({
    mutationFn: async ({ item, isSaved }: { item: NewDiscovery; isSaved: boolean }) => {
      if (isSaved) {
        await removeSavedItem(item.kind, item.itemId);
      } else {
        await addSavedItem(item);
      }
    },
    onMutate: async ({ item, isSaved }) => {
      await queryClient.cancelQueries({ queryKey: SAVED_KEY });
      const previous = queryClient.getQueryData<Discovery[]>(SAVED_KEY) ?? [];
      const next = isSaved
        ? previous.filter((saved) => !isSameItem(saved, item.kind, item.itemId))
        : [{ ...item, createdAt: new Date().toISOString() }, ...previous];

      queryClient.setQueryData(SAVED_KEY, next);
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(SAVED_KEY, context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: SAVED_KEY });
    },
  });

  function isSaved(kind: DiscoveryKind, itemId: string) {
    return savedItems.some((item) => isSameItem(item, kind, itemId));
  }

  function toggle(item: NewDiscovery) {
    toggleSaved({ item, isSaved: isSaved(item.kind, item.itemId) });
  }

  return { savedItems, isSaved, toggle };
}
