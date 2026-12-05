import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SeedRow({ tag, seed }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tag });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex cursor-grab touch-none items-center gap-3 rounded-lg border bg-white px-3 py-2 text-sm active:cursor-grabbing ${
        isDragging ? "z-10 border-blue-600" : "border-gray-200"
      }`}
      {...attributes}
      {...listeners}
    >
      <span className="w-6 text-right font-mono text-xs text-gray-500">{seed}</span>
      <span className="flex-1 truncate">{tag}</span>
      <span className="text-gray-400" aria-hidden>⠿</span>
    </li>
  );
}

// drag players up and down to change seeding (seed 1 at the top)
export default function SeedingList({ seeds, onChange }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) {
      onChange(arrayMove(seeds, seeds.indexOf(active.id), seeds.indexOf(over.id)));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={seeds} strategy={verticalListSortingStrategy}>
        <ol className="space-y-1.5">
          {seeds.map((tag, i) => (
            <SeedRow key={tag} tag={tag} seed={i + 1} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
