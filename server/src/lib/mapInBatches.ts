export async function mapInBatches<Item, Result>(
  items: Item[],
  batchSize: number,
  transform: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = [];

  for (let start = 0; start < items.length; start += batchSize) {
    const batch = items.slice(start, start + batchSize);
    const batchResults = await Promise.all(batch.map(transform));
    results.push(...batchResults);
  }

  return results;
}
