"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { useMounted } from "@/hooks/useMounted";
import { useEditorStateContext } from "./context";

import {
  SidebarProvider,
  SidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
} from "@/components/ui/sidebar";
import { Config } from "./Config";

type Props = {
  children?: React.ReactNode;
};

export function Layout({ children }: Props) {
  const headerRef = useRef<HTMLDivElement>(null);
  const { mounted } = useMounted(headerRef);
  const { focusedElementDef } = useEditorStateContext();

  return (
    <div className="flex">
      <SidebarProvider defaultOpen={true}>
        <Sidebar>
          <SidebarHeader>
            <p>Left Sidebar</p>
          </SidebarHeader>
        </Sidebar>
        <div className="flex flex-col w-full h-full overflow-y-scroll">
          <header
            ref={headerRef}
            className="flex grow-0 shrink-0 justify-between w-full p-2"
          >
            <SidebarTrigger />
          </header>
          <div className="h-full py-2 px-4">{children}</div>
        </div>
      </SidebarProvider>

      <SidebarProvider defaultOpen={true} className="w-fit shrink-0">
        {mounted &&
          createPortal(<SidebarTrigger className="rotate-180" />, mounted)}
        <Sidebar side="right">
          <SidebarHeader>
            {focusedElementDef ? focusedElementDef.label : "No selection"}
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <Config />
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}
