import { generateRenderKey } from "./renderer";
import { render } from "./renderer/html";
import type { Node } from "./node";

export function renderInIframe(
  node: Node,
  customProperties: Record<string, string>,
  viewport?: string,
): string {
  const renderedContent = render(generateRenderKey("app"), node);

  const document = `
<!DOCTYPE html>
<html lang="en"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="${viewport || "width=device-width, initial-scale=1.0"}">
  <title></title>
  <style>
    :root{
      ${Object.entries(customProperties)
        .map(([key, value]) => `${key}: ${value};`)
        .join("\n")}
    }
    ${renderedContent.css}
  </style>
</head>
<body>
  ${renderedContent.html}
</body>
</html>
  `;

  return `
    <iframe srcdoc="${document}" />
  `;
}
