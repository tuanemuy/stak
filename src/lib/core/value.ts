import * as z from "zod";
import { type Screen, screenSchema, getNextScreen } from "./screen";

export function zStatic<T extends z.ZodType = z.ZodType>(
  type: T,
  defaultValue: z.infer<T>,
) {
  return type.optional().default(defaultValue);
}
export type StaticValue<T = string> = T;

export function zResponsive<T extends z.ZodType = z.ZodType>(
  type: T,
  defaultValue: z.infer<T>,
) {
  return z.partialRecord(screenSchema, type).default({
    xs: defaultValue,
    sm: defaultValue,
    md: defaultValue,
    lg: defaultValue,
    xl: defaultValue,
  });
}
export type ResponsiveValue<T = string> = Partial<Record<Screen, T>>;

export type Value<T = string> = StaticValue<T> | ResponsiveValue<T>;

export function isStaticValue<T = string>(
  value: Value<T>,
): value is StaticValue<T> {
  return typeof value !== "object";
}

export function isResponsiveValue<T = string>(
  value: Value<T>,
): value is ResponsiveValue<T> {
  return typeof value === "object";
}

export function getValue<T = string>(
  value: Value<T>,
  screen: Screen = "xl",
): T | null {
  if (isStaticValue(value)) {
    return value;
  }

  const responsive = value as ResponsiveValue<T>;
  return (
    getValueRecursive(responsive, screen, "positive") ||
    getValueRecursive(responsive, screen, "negative")
  );
}

export function getValueRecursive<T = string>(
  responsive: ResponsiveValue<T>,
  screen: Screen,
  direction: "positive" | "negative" = "positive",
): T | null {
  if (!responsive) {
    return null;
  }

  const value = responsive[screen];
  if (value) {
    return value;
  }

  const nextScreen = getNextScreen(screen, direction);

  if (!nextScreen) {
    return null;
  }

  return getValueRecursive(responsive, nextScreen, direction);
}

export function setValue<T = string>(
  value: Value<T>,
  screen: Screen,
  newValue: T,
): Value<T> {
  if (isStaticValue(value)) {
    return newValue;
  }

  const responsive = value as ResponsiveValue<T>;
  return {
    ...responsive,
    [screen]: newValue,
  };
}
