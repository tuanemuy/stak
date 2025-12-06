import { useEffect, useState } from "react";

export function HostStyles() {
  const [styleElements, setStyleElements] = useState<
    { id: number; el: HTMLStyleElement }[]
  >([]);
  const [stylesFromLink, setStylesFromLink] = useState<string>("");

  useEffect(() => {
    setStyleElements(
      Array.from(document.getElementsByTagName("style")).map((el, index) => ({
        id: index,
        el: el as HTMLStyleElement,
      })),
    );

    const styles = Array.from(
      document.querySelectorAll("link[rel='stylesheet']"),
    )
      .map((el) => {
        const styleSheet = getStyleSheet(el as HTMLLinkElement);
        return getStyles(styleSheet);
      })
      .join("");
    setStylesFromLink(styles);
  }, []);

  return (
    <>
      {styleElements.map(({ id, el }) => {
        return (
          <style key={id} dangerouslySetInnerHTML={{ __html: el.innerText }} />
        );
      })}
      {stylesFromLink && (
        <style dangerouslySetInnerHTML={{ __html: stylesFromLink }} />
      )}
    </>
  );
}

function getStyleSheet(el: HTMLElement) {
  return Array.from(document.styleSheets).find((ss) => {
    const ownerNode = ss.ownerNode as HTMLLinkElement;

    return ownerNode.href === (el as HTMLLinkElement).href;
  });
}

function getStyles(styleSheet?: CSSStyleSheet) {
  if (styleSheet) {
    try {
      return [...Array.from(styleSheet.cssRules)]
        .map((rule) => rule.cssText)
        .join("");
    } catch (_e) {
      return "";
    }
  }

  return "";
}
