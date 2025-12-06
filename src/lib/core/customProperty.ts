import type { ElementType } from "./element";

export type CustomPropertyName = string & {
  readonly __brand: "CustomPropertyName";
};

export function isCustomPropertyName(name: string): name is CustomPropertyName {
  return name.startsWith("var(--");
}

export type CustomProperty = {
  label: string;
  name: CustomPropertyName;
};

type GenerateCustomPropertyArgs = {
  label: string;
  name: string;
};
export function generateCustomProperty({
  label,
  name,
}: GenerateCustomPropertyArgs): CustomProperty {
  if (!isCustomPropertyName(name)) {
    throw new Error(`Invalid custom property name: ${name}`);
  }

  return { label, name };
}

export type CustomPropertiesMap = Partial<
  Record<ElementType, CustomProperty[]>
>;

export const sampleCustomProperties: CustomPropertiesMap = {
  color: [
    generateCustomProperty({
      label: "Transparent",
      name: "var(--color-transparent)",
    }),
    generateCustomProperty({
      label: "Background",
      name: "var(--color-background)",
    }),
    generateCustomProperty({
      label: "Foreground",
      name: "var(--color-foreground)",
    }),
    generateCustomProperty({
      label: "Primary",
      name: "var(--color-primary)",
    }),
    generateCustomProperty({
      label: "Primary Foreground",
      name: "var(--color-primary-foreground)",
    }),
    generateCustomProperty({
      label: "Secondary",
      name: "var(--color-secondary)",
    }),
    generateCustomProperty({
      label: "Secondary Foreground",
      name: "var(--color-secondary-foreground)",
    }),
    generateCustomProperty({
      label: "Accent",
      name: "var(--color-accent)",
    }),
    generateCustomProperty({
      label: "Accent Foreground",
      name: "var(--color-accent-foreground)",
    }),
    generateCustomProperty({
      label: "Muted",
      name: "var(--color-muted)",
    }),
    generateCustomProperty({
      label: "Muted Foreground",
      name: "var(--color-muted-foreground)",
    }),
    generateCustomProperty({
      label: "Destructive",
      name: "var(--color-destructive)",
    }),
    generateCustomProperty({
      label: "Destructive Foreground",
      name: "var(--color-destructive-foreground)",
    }),
    generateCustomProperty({ label: "Border", name: "var(--color-border)" }),
  ],
  spacing: [
    generateCustomProperty({ label: "0", name: "var(--spacing-0)" }),
    generateCustomProperty({ label: "2xs", name: "var(--spacing-2xs)" }),
    generateCustomProperty({ label: "xs", name: "var(--spacing-xs)" }),
    generateCustomProperty({ label: "sm", name: "var(--spacing-sm)" }),
    generateCustomProperty({ label: "md", name: "var(--spacing-md)" }),
    generateCustomProperty({ label: "lg", name: "var(--spacing-lg)" }),
    generateCustomProperty({ label: "xl", name: "var(--spacing-xl)" }),
    generateCustomProperty({ label: "2xl", name: "var(--spacing-2xl)" }),
    generateCustomProperty({ label: "3xl", name: "var(--spacing-3xl)" }),
  ],
  fontFamily: [
    generateCustomProperty({ label: "Sans", name: "var(--font-sans)" }),
    generateCustomProperty({ label: "Serif", name: "var(--font-serif)" }),
    generateCustomProperty({ label: "Mono", name: "var(--font-mono)" }),
  ],
  fontSize: [
    generateCustomProperty({ label: "xs", name: "var(--text-xs)" }),
    generateCustomProperty({ label: "sm", name: "var(--text-sm)" }),
    generateCustomProperty({ label: "md", name: "var(--text-md)" }),
    generateCustomProperty({ label: "lg", name: "var(--text-lg)" }),
    generateCustomProperty({ label: "xl", name: "var(--text-xl)" }),
    generateCustomProperty({ label: "2xl", name: "var(--text-2xl)" }),
    generateCustomProperty({ label: "3xl", name: "var(--text-3xl)" }),
    generateCustomProperty({ label: "4xl", name: "var(--text-4xl)" }),
    generateCustomProperty({ label: "5xl", name: "var(--text-5xl)" }),
    generateCustomProperty({ label: "6xl", name: "var(--text-6xl)" }),
    generateCustomProperty({ label: "7xl", name: "var(--text-7xl)" }),
    generateCustomProperty({ label: "8xl", name: "var(--text-8xl)" }),
    generateCustomProperty({ label: "9xl", name: "var(--text-9xl)" }),
  ],
  fontWeight: [
    generateCustomProperty({ label: "Thin", name: "var(--font-weight-thin)" }),
    generateCustomProperty({
      label: "Extra Light",
      name: "var(--font-weight-extralight)",
    }),
    generateCustomProperty({
      label: "Light",
      name: "var(--font-weight-light)",
    }),
    generateCustomProperty({
      label: "Normal",
      name: "var(--font-weight-normal)",
    }),
    generateCustomProperty({
      label: "Medium",
      name: "var(--font-weight-medium)",
    }),
    generateCustomProperty({
      label: "Semi Bold",
      name: "var(--font-weight-semibold)",
    }),
    generateCustomProperty({
      label: "Bold",
      name: "var(--font-weight-bold)",
    }),
    generateCustomProperty({
      label: "Extra Bold",
      name: "var(--font-weight-extrabold)",
    }),
    generateCustomProperty({
      label: "Black",
      name: "var(--font-weight-black)",
    }),
  ],
  lineHeight: [
    generateCustomProperty({ label: "Tight", name: "var(--leading-tighter)" }),
    generateCustomProperty({ label: "Snug", name: "var(--leading-snug)" }),
    generateCustomProperty({ label: "Normal", name: "var(--leading-normal)" }),
    generateCustomProperty({
      label: "Relaxed",
      name: "var(--leading-relaxed)",
    }),
    generateCustomProperty({ label: "Loose", name: "var(--leading-loose)" }),
  ],
  letterSpacing: [
    generateCustomProperty({
      label: "Tighter",
      name: "var(--tracking-tighter)",
    }),
    generateCustomProperty({ label: "Tight", name: "var(--tracking-tight)" }),
    generateCustomProperty({
      label: "Normal",
      name: "var(--tracking-normal)",
    }),
    generateCustomProperty({ label: "Wide", name: "var(--tracking-wide)" }),
    generateCustomProperty({ label: "Wider", name: "var(--tracking-wider)" }),
    generateCustomProperty({ label: "Widest", name: "var(--tracking-widest)" }),
  ],
  borderRadius: [
    generateCustomProperty({ label: "0", name: "var(--radius-0)" }),
    generateCustomProperty({ label: "Small", name: "var(--radius-sm)" }),
    generateCustomProperty({ label: "Medium", name: "var(--radius-md)" }),
    generateCustomProperty({ label: "Large", name: "var(--radius-lg)" }),
    generateCustomProperty({ label: "Full", name: "var(--radius-full)" }),
  ],
  boxShadow: [
    generateCustomProperty({ label: "None", name: "var(--shadow-none)" }),
    generateCustomProperty({ label: "2xs", name: "var(--shadow-2xs)" }),
    generateCustomProperty({ label: "xs", name: "var(--shadow-xs)" }),
    generateCustomProperty({ label: "sm", name: "var(--shadow-sm)" }),
    generateCustomProperty({ label: "md", name: "var(--shadow-md)" }),
    generateCustomProperty({ label: "lg", name: "var(--shadow-lg)" }),
    generateCustomProperty({ label: "xl", name: "var(--shadow-xl)" }),
    generateCustomProperty({ label: "2xl", name: "var(--shadow-2xl)" }),
  ],
};

export const color = [
  {
    label: "Transparent",
    value: "var(--color-transparent)",
  },
  {
    label: "Background",
    value: "var(--color-background)",
  },
  {
    label: "Foreground",
    value: "var(--color-foreground)",
  },
  {
    label: "Primary",
    value: "var(--color-primary)",
  },
  {
    label: "Primary Foreground",
    value: "var(--color-primary-foreground)",
  },
  {
    label: "Secondary",
    value: "var(--color-secondary)",
  },
  {
    label: "Secondary Foreground",
    value: "var(--color-secondary-foreground)",
  },
  {
    label: "Accent",
    value: "var(--color-accent)",
  },
  {
    label: "Accent Foreground",
    value: "var(--color-accent-foreground)",
  },
  {
    label: "Muted",
    value: "var(--color-muted)",
  },
  {
    label: "Muted Foreground",
    value: "var(--color-muted-foreground)",
  },
  {
    label: "Destructive",
    value: "var(--color-destructive)",
  },
  {
    label: "Destructive Foreground",
    value: "var(--color-destructive-foreground)",
  },
  { label: "Border", value: "var(--color-border)" },
];

export const spacing = [
  {
    label: "0",
    value: "var(--spacing-0)",
  },
  {
    label: "2xs",
    value: "var(--spacing-2xs)",
  },
  {
    label: "xs",
    value: "var(--spacing-xs)",
  },
  {
    label: "sm",
    value: "var(--spacing-sm)",
  },
  {
    label: "md",
    value: "var(--spacing-md)",
  },
  {
    label: "lg",
    value: "var(--spacing-lg)",
  },
  {
    label: "xl",
    value: "var(--spacing-xl)",
  },
  {
    label: "2xl",
    value: "var(--spacing-2xl)",
  },
  {
    label: "3xl",
    value: "var(--spacing-3xl)",
  },
];

export const fontFamily = [
  {
    label: "Sans",
    value: "var(--font-sans)",
  },
  {
    label: "Serif",
    value: "var(--font-serif)",
  },
  {
    label: "Mono",
    value: "var(--font-mono)",
  },
];

export const fontSize = [
  {
    label: "xs",
    value: "var(--text-xs)",
  },
  {
    label: "sm",
    value: "var(--text-sm)",
  },
  {
    label: "md",
    value: "var(--text-md)",
  },
  {
    label: "lg",
    value: "var(--text-lg)",
  },
  {
    label: "xl",
    value: "var(--text-xl)",
  },
  {
    label: "2xl",
    value: "var(--text-2xl)",
  },
  {
    label: "3xl",
    value: "var(--text-3xl)",
  },
  {
    label: "4xl",
    value: "var(--text-4xl)",
  },
  {
    label: "5xl",
    value: "var(--text-5xl)",
  },
  {
    label: "6xl",
    value: "var(--text-6xl)",
  },
  {
    label: "7xl",
    value: "var(--text-7xl)",
  },
  {
    label: "8xl",
    value: "var(--text-8xl)",
  },
  {
    label: "9xl",
    value: "var(--text-9xl)",
  },
];

export const fontWeight = [
  {
    label: "Thin",
    value: "var(--font-weight-thin)",
  },
  {
    label: "Extra Light",
    value: "var(--font-weight-extralight)",
  },
  {
    label: "Light",
    value: "var(--font-weight-light)",
  },
  {
    label: "Normal",
    value: "var(--font-weight-normal)",
  },
  {
    label: "Medium",
    value: "var(--font-weight-medium)",
  },
  {
    label: "Semi Bold",
    value: "var(--font-weight-semibold)",
  },
  {
    label: "Bold",
    value: "var(--font-weight-bold)",
  },
  {
    label: "Extra Bold",
    value: "var(--font-weight-extrabold)",
  },
  {
    label: "Black",
    value: "var(--font-weight-black)",
  },
];
export const lineHeight = [
  {
    label: "Tight",
    value: "var(--leading-tighter)",
  },
  {
    label: "Snug",
    value: "var(--leading-snug",
  },
  {
    label: "Normal",
    value: "var(--leading-normal)",
  },
  {
    label: "Relaxed",
    value: "var(--leading-relaxed)",
  },
  {
    label: "Loose",
    value: "var(--leading-loose)",
  },
];

export const letterSpacing = [
  {
    label: "Tighter",
    value: "var(--tracking-tighter)",
  },
  {
    label: "Tight",
    value: "var(--tracking-tight)",
  },
  {
    label: "Normal",
    value: "var(--tracking-normal)",
  },
  {
    label: "Wide",
    value: "var(--tracking-wide)",
  },
  {
    label: "Wider",
    value: "var(--tracking-wider)",
  },
  {
    label: "Widest",
    value: "var(--tracking-widest)",
  },
];

export const borderRadius = [
  {
    label: "0",
    value: "var(--radius-0)",
  },
  {
    label: "Small",
    value: "var(--radius-sm)",
  },
  {
    label: "Medium",
    value: "var(--radius-md)",
  },
  {
    label: "Large",
    value: "var(--radius-lg)",
  },
  {
    label: "Full",
    value: "var(--radius-full)",
  },
];

export const boxShadow = [
  {
    label: "None",
    value: "var(--shadow-none)",
  },
  {
    label: "2xs",
    value: "var(--shadow-2xs)",
  },
  { label: "xs", value: "var(--shadow-xs)" },
  { label: "sm", value: "var(--shadow-sm)" },
  { label: "md", value: "var(--shadow-md)" },
  { label: "lg", value: "var(--shadow-lg)" },
  { label: "xl", value: "var(--shadow-xl)" },
  { label: "2xl", value: "var(--shadow-2xl)" },
];
