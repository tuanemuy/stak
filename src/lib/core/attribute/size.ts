export const units = [
  "px",
  "dvw",
  "dvh",
  "rem",
  "em",
  "%",
  "-",
  "auto",
  "inherit",
] as const;
export type Unit = (typeof units)[number];

export type Size = {
  value: number;
  unit: Unit;
};

export function toValue(size: Size): string {
  if (size.unit === "auto") {
    return "auto";
  }

  if (size.unit === "inherit") {
    return "inherit";
  }

  if (size.unit === "-") {
    return `${size.value}`;
  }

  return `${size.value}${size.unit}`;
}

export function fromValue(str: string): Size {
  const regex = /(?<value>[0-9.]*)(?<unit>(px|dvw|dvh|rem|em|%|auto|inherit))/;
  const match = regex.exec(str);

  if (!match) {
    const value = Number.parseFloat(str);
    return {
      value: Number.isFinite(value) ? value : 0,
      unit: "-",
    };
  }

  const value = Number.parseFloat(match.groups?.value || "0");
  const unit = match.groups?.unit || "inherit";

  return {
    value: Number.isFinite(value) ? value : 0,
    unit: unit as Unit,
  };
}
