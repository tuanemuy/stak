import { createContext, useContext } from "react";
import type { DndState } from "./";
import { type UseDndArgs, useDnd } from "./useDnd";

import { DndContext as DndKitContext } from "@dnd-kit/core";

export const DndContext = createContext<DndState>({} as DndState);

export function useDndContext() {
  return useContext(DndContext);
}

export function DndProvider({
  initialNode,
  onUpdate,
  children,
}: React.PropsWithChildren<UseDndArgs>) {
  const dnd = useDnd({
    initialNode,
    onUpdate,
  });
  return (
    <DndContext.Provider value={dnd}>
      <DndKitContext
        sensors={dnd.sensors}
        collisionDetection={dnd.collisionDetection}
        onDragStart={dnd.handleDragStart}
        onDragMove={dnd.handleDragMove}
        onDragOver={dnd.handleDragOver}
        onDragEnd={dnd.handleDragEnd}
        onDragCancel={dnd.handleDragCancel}
      >
        {children}
      </DndKitContext>
    </DndContext.Provider>
  );
}
