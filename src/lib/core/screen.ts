import { z } from "zod";

export const screenSchema = z.enum(["xs", "sm", "md", "lg", "xl"]);
export type Screen = z.infer<typeof screenSchema>;
export const screens = Object.values(screenSchema.enum);

export const breakpoints: Map<Screen, number> = new Map([
  ["sm", 480],
  ["md", 768],
  ["lg", 992],
  ["xl", 1280],
]);

export function getScreen(width: number): Screen {
  let screen = "xs";

  for (const [key, value] of breakpoints.entries()) {
    if (width >= value) {
      screen = key;
    }
  }

  return screen as Screen;
}

export function getScreenIndex(screen: Screen): number {
  return screens.indexOf(screen);
}

export function getPreviousScreen(screen: Screen): Screen | null {
  const current = getScreenIndex(screen);
  return screens[current - 1] || null;
}

export function getNextScreen(
  screen: Screen,
  direction: "positive" | "negative" = "positive",
): Screen | null {
  const current = getScreenIndex(screen);
  return direction === "positive"
    ? screens[current + 1]
    : screens[current - 1] || null;
}
