import { z } from "zod";
import { zStatic } from "../value";
import { basePropsSchema } from "./baseProps";

export const rootSchema = z.object({
  name: z.literal("root"),
  acceptItems: z.literal(true),
  props: basePropsSchema.extend({
    title: zStatic(z.string()),
    description: zStatic(z.string()),
    lang: zStatic(z.string()),
    dir: zStatic(z.enum(["ltr", "rtl"])),
    themeColor: zStatic(z.string()),
    favicon: zStatic(z.string()),
    viewport: zStatic(z.string()),
  }),
});
export type Root = z.infer<typeof rootSchema>;
