import { z } from "zod";
import { icons } from "lucide";
import { zStatic, zResponsive } from "../value";
import { basePropsSchema } from "./baseProps";

export const iconNameSchema = z.enum(Object.keys(icons));
export type IconName = keyof typeof icons;

export const iconSchema = z.object({
  name: z.literal("icon"),
  acceptItems: z.literal(false),
  props: basePropsSchema.extend({
    icon: zStatic(iconNameSchema),
    size: zResponsive(z.string()),
    color: zStatic(z.string()),
  }),
});
export type Icon = z.infer<typeof iconSchema>;
