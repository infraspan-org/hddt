// Replaces {name} placeholders in CMS text; unknown placeholders are left as-is
export const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
