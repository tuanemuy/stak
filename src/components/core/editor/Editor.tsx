"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import type { Node } from "@/lib/core/node";
import { useMounted } from "@/hooks/useMounted";

import { EditorStateContext, useEditorState } from "./context";
import { DndProvider } from "@/lib/core/dnd/context";
import { SortableNode } from "../node/SortableNode";
import { Layout } from "./Layout";
import { GlobalStyles } from "./GlobalStyles";
import { HostStyles } from "./HostStyles";

type Props = {
  initialNode: Node;
};

export function Editor({ initialNode }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { mounted } = useMounted(iframeRef);
  const root = mounted?.contentDocument?.getElementById("preview-root");
  const head = mounted?.contentDocument?.head;

  const editorState = useEditorState(wrapperRef, initialNode);

  return (
    <EditorStateContext value={editorState}>
      <Layout>
        <div
          ref={wrapperRef}
          className="relative w-full h-full border shadow-md rounded overflow-hidden"
        >
          <iframe
            ref={iframeRef}
            title="preview"
            srcDoc={`<!DOCTYPE html><html><head></head><body><div id="preview-root"></div></body></html>`}
            className="absolute top-0 left-[50%] origin-top-left bg-muted"
            style={{
              width: editorState.width,
              height: editorState.height,
              transform: `scale(${editorState.scale}) translateX(-50%)`,
            }}
          >
            {head && createPortal(<GlobalStyles />, head)}
            {head && createPortal(<HostStyles />, head)}
            {root &&
              createPortal(
                <DndProvider
                  initialNode={initialNode}
                  onUpdate={(node) => {
                    editorState.setRootNode(node);
                  }}
                >
                  <SortableNode />
                </DndProvider>,
                root,
              )}
          </iframe>
        </div>
      </Layout>
    </EditorStateContext>
  );
}
