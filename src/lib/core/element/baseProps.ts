import { z } from "zod";
import { zResponsive } from "../value";

export const basePropsSchema = z.object({
  offset: zResponsive(z.string()),
  gridColumns: zResponsive(z.string()).optional(),
  gridRows: zResponsive(z.string()).optional(),
});
