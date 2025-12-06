import * as z from "zod";

export const switchSchema = z.enum(["on", "off"]);
export const widthTypeSchema = z.enum(["fill", "container", "fixed"]);
export const heightTypeSchema = z.enum(["contain", "fixed", "aspectRatio"]);
export const backgroundSizeSchema = z.enum(["auto", "cover", "contain"]);
export const backgroundPositionSchema = z.enum([
  "center",
  "top",
  "bottom",
  "left",
  "right",
]);
export const layoutSchema = z.enum(["block", "flex", "grid"]);
export const flexDirectionSchema = z.enum(["row", "column"]);
export const flexWrapSchema = z.enum(["nowrap", "wrap"]);
export const justifyContentSchema = z.enum([
  "flex-start",
  "center",
  "flex-end",
  "space-between",
  "space-around",
]);
export const alignItemsSchema = z.enum([
  "flex-start",
  "center",
  "flex-end",
  "stretch",
  "baseline",
]);
export const blockTagSchema = z.enum([
  "div",
  "section",
  "article",
  "header",
  "footer",
  "main",
  "aside",
]);
export const textTagSchema = z.enum([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "span",
  "label",
  "div",
]);
export const directionSchema = z.enum(["ltr", "rtl"]);
