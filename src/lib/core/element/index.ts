import { z } from "zod";
import { rootSchema } from "./root";
import { blockSchema } from "./block";
import { textSchema } from "./text";
import { iconSchema } from "./icon";

export const elementSchema = z.discriminatedUnion("name", [
  rootSchema,
  blockSchema,
  textSchema,
  iconSchema,
]);
export type Element = z.infer<typeof elementSchema>;

export { rootSchema, blockSchema, textSchema, iconSchema };

export type { Root } from "./root";
export type { Block } from "./block";
export type { Text, Tag } from "./text";
export type { Icon, IconName } from "./icon";
