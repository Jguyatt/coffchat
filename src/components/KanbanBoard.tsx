"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useDraggable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { Contact, OutreachStatus } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/types";
import { useOutreach } from "@/context/outreach-context";
import { ContactCard } from "@/components/ContactCard";
import { cn } from "@/lib/utils";

const COL_PREFIX = "col-";

function columnId(status: OutreachStatus) {
  return `${COL_PREFIX}${status}`;
}

function parseColumnId(id: string | number): OutreachStatus | null {
  const s = String(id);
  if (!s.startsWith(COL_PREFIX)) return null;
  const st = s.slice(COL_PREFIX.length) as OutreachStatus;
  return STATUS_ORDER.includes(st) ? st : null;
}

function DroppableColumn({
  status,
  children,
}: {
  status: OutreachStatus;
  children: React.ReactNode;
}) {
  const id = columnId(status);
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[200px] min-w-[260px] flex-1 flex-col rounded-xl border border-border/40 bg-muted/25 p-2",
        isOver && "ring-2 ring-foreground/15"
      )}
    >
      <div className="mb-2 px-1">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {STATUS_LABELS[status]}
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </div>
  );
}

function DraggableContact({ contact }: { contact: Contact }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: contact.id,
      data: { contact },
    });
  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("touch-none", isDragging && "z-50 opacity-40")}
      {...listeners}
      {...attributes}
    >
      <ContactCard contact={contact} dragging={isDragging} />
    </div>
  );
}

export function KanbanBoard({ contacts }: { contacts: Contact[] }) {
  const { setStatus } = useOutreach();
  const [activeId, setActiveId] = useState<string | null>(null);

  const byStatus = useMemo(() => {
    const m = new Map<OutreachStatus, Contact[]>();
    for (const s of STATUS_ORDER) m.set(s, []);
    for (const c of contacts) {
      const list = m.get(c.status);
      if (list) list.push(c);
    }
    return m;
  }, [contacts]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const activeContact = activeId
    ? contacts.find((c) => c.id === activeId)
    : null;

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const contactId = String(active.id);
    let next: OutreachStatus | null = parseColumnId(over.id);
    if (!next) {
      const overC = contacts.find((c) => c.id === over.id);
      if (overC) next = overC.status;
    }
    if (!next) return;
    const cur = contacts.find((c) => c.id === contactId);
    if (!cur || cur.status === next) return;
    setStatus(contactId, next);
  }

  function onDragCancel() {
    setActiveId(null);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="flex gap-3 overflow-x-auto pb-2">
        {STATUS_ORDER.map((status) => (
          <DroppableColumn key={status} status={status}>
            {(byStatus.get(status) ?? []).map((c) => (
              <DraggableContact key={c.id} contact={c} />
            ))}
          </DroppableColumn>
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeContact ? (
          <div className="w-[min(100vw-2rem,320px)] cursor-grabbing opacity-95">
            <ContactCard contact={activeContact} dragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
