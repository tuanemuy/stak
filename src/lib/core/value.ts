import { z } from "zod";
import { type Screen, screenSchema, getNextScreen } from "./screen";

export function zStatic<T>(type: z.ZodType<T>) {
  return type.optional();
}
export type StaticValue<T> = z.infer<ReturnType<typeof zStatic<T>>>;

export function zResponsive<T>(type: z.ZodType<T>) {
  return z.partialRecord(screenSchema, type).optional();
}
export type ResponsiveValue<T> = z.infer<ReturnType<typeof zResponsive<T>>>;

export type Value<T> = StaticValue<T> | ResponsiveValue<T>;

export function isStaticValue<T>(value: Value<T>): value is StaticValue<T> {
  return typeof value !== "object";
}

export function isResponsiveValue<T>(
  value: Value<T>,
): value is ResponsiveValue<T> {
  return typeof value === "object";
}

export function getValue<T>(
  responsive: ResponsiveValue<T>,
  screen: Screen,
): T | undefined {
  return (
    getValueRecursive(responsive, screen, "positive") ||
    getValueRecursive(responsive, screen, "negative")
  );
}

export function getValueRecursive<T>(
  responsive: ResponsiveValue<T>,
  screen: Screen,
  direction: "positive" | "negative" = "positive",
): T | undefined {
  if (!responsive) {
    return undefined;
  }

  const value = responsive[screen];
  if (value) {
    return value;
  }

  const nextScreen = getNextScreen(screen, direction);

  if (!nextScreen) {
    return undefined;
  }

  return getValueRecursive(responsive, nextScreen, direction);
}
