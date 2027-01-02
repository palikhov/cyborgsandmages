const settings = new Map([
  ["Эберрон", "eberron"],
  ["Забытые Королевства", "forgotten-realms"],
]);

// The directory and publication checks use the same numbered lists.
export function tagSections(markdown) {
  const sections = [];
  let section;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^#{1,3} /.test(line)) {
      section = undefined;
      if (!line.startsWith("### ")) continue;
      const heading = line.slice(4).trim();
      const setting = heading.split(": ")[0];
      section = { heading, setting, category: settings.get(setting), tags: [] };
      sections.push(section);
    }
    const tag = line.match(/^\d+\. `([^`]+)`/);
    if (tag && section) section.tags.push(tag[1]);
  }
  return sections.filter(section => section.tags.length);
}
