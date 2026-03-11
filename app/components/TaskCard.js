"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const priorityColors = {
  high: "bg-red-500/10 text-red-400 border-red-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  low: "bg-green-500/10 text-green-400 border-green-500/20",
};

const categoryColors = {
  work: "bg-blue-500/10 text-blue-400",
  personal: "bg-purple-500/10 text-purple-400",
  learning: "bg-teal-500/10 text-teal-400",
};

export default function TaskCard({ task, onDelete, onAIBreakdown }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-4 cursor-grab active:cursor-grabbing hover:border-white/20 transition-all group"
    >
      {/* Drag handle */}
      <div {...attributes} {...listeners} className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
          {task.category && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[task.category]}`}>
              {task.category}
            </span>
          )}
          {task.aiGenerated && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400">
              ✨ AI
            </span>
          )}
        </div>
        {task.priorityScore && (
          <span className="text-orange-400 font-bold text-sm">{task.priorityScore}/10</span>
        )}
      </div>

      <h3 className="text-white font-semibold text-sm mb-1 leading-snug">{task.title}</h3>
      {task.description && (
        <p className="text-gray-500 text-xs mb-3 leading-relaxed">{task.description}</p>
      )}

      {task.dueDate && (
        <p className="text-gray-600 text-xs mb-3">📅 {task.dueDate}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onAIBreakdown(task)}
          className="text-xs text-orange-400 hover:text-orange-300 bg-orange-500/10 px-2 py-1 rounded-lg transition-colors"
        >
          ✨ Break down
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="text-xs text-gray-600 hover:text-red-400 bg-white/5 px-2 py-1 rounded-lg transition-colors ml-auto"
        >
          Delete
        </button>
      </div>
    </div>
  );
}