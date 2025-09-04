import { z } from "zod";
import { zStatic, zResponsive } from "../value";
import { basePropsSchema } from "./baseProps";

export const tag = z.enum([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "span",
  "div",
]);
export type Tag = z.infer<typeof tag>;

export const textSchema = z.object({
  name: z.literal("text"),
  acceptItems: z.literal(false),
  props: basePropsSchema.extend({
    tag: zStatic(tag),
    content: zStatic(z.string()),
    href: zStatic(z.string()),
    color: zStatic(z.string()),
    fontFamily: zStatic(z.string()),
    fontSize: zResponsive(z.string()),
    fontWeight: zStatic(z.string()),
    fontStyle: zStatic(z.string()),
    textAlign: zResponsive(z.string()),
    lineHeight: zResponsive(z.string()),
    letterSpacing: zResponsive(z.string()),
  }),
});
export type Text = z.infer<typeof textSchema>;
