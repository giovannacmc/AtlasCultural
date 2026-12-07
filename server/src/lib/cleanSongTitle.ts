export function cleanSongTitle(title: string) {
  return title.replace(/\s*[([].*?[)\]]/g, "").split(" - ")[0].trim();
}
