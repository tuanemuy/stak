import { z } from "zod";
import { zStatic, zResponsive } from "../value";
import { basePropsSchema } from "./baseProps";

export const blockSchema = z.object({
  name: z.literal("block"),
  acceptItems: z.literal(true),
  props: basePropsSchema.extend({
    tag: zStatic(
      z.enum(["div", "section", "article", "aside", "header", "footer"]),
    ),
    href: zStatic(z.string()),
    layout: zStatic(z.enum(["block", "flex", "grid"])),
    flexDirection: zStatic(z.enum(["row", "column"])),
    flexWrap: zStatic(z.enum(["wrap", "nowrap"])),
    justifyContent: zStatic(
      z.enum([
        "flex-start",
        "flex-end",
        "center",
        "space-between",
        "space-around",
        "space-evenly",
      ]),
    ),
    alignItems: zStatic(
      z.enum(["flex-start", "flex-end", "center", "baseline", "stretch"]),
    ),
    columns: zResponsive(z.string()),
    gap: zResponsive(z.string()),
    width: zStatic(z.enum(["fill", "contain"])),
    heightType: zStatic(z.enum(["contain", "fixed", "aspectRatio"])),
    height: zResponsive(z.string()),
    aspectRatio: zResponsive(z.string()),
    splitPadding: zStatic(z.enum(["on", "off"])),
    paddingInline: zResponsive(z.string()),
    paddingBlock: zResponsive(z.string()),
    paddingTop: zResponsive(z.string()),
    paddingRight: zResponsive(z.string()),
    paddingBottom: zResponsive(z.string()),
    paddingLeft: zResponsive(z.string()),
    backgroundColor: zStatic(z.string()),
    backgroundOpacity: zStatic(z.string()),
    backgroundImage: zStatic(z.string()),
    alt: zStatic(z.string()),
    backgroundSize: zStatic(z.enum(["cover", "contain", "auto"])),
    backgroundPosition: zStatic(
      z.enum(["center", "top", "bottom", "left", "right"]),
    ),
    splitBorder: zStatic(z.enum(["on", "off"])),
    borderWidth: zResponsive(z.string()),
    borderTopWidth: zResponsive(z.string()),
    borderRightWidth: zResponsive(z.string()),
    borderBottomWidth: zResponsive(z.string()),
    borderLeftWidth: zResponsive(z.string()),
    borderColor: zStatic(z.string()),
    borderRadius: zResponsive(z.string()),
    boxShadow: zResponsive(z.string()),
  }),
});
export type Block = z.infer<typeof blockSchema>;
