"use client";
import { useState } from "react";

export default function AddTaskModal({ onClose, onAdd, onAIPrioritize }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [category, setCategory] = useState("work");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = () => {
    if (!title.trim()) return;
    onAdd({ title, description, priority, category, dueDate });
    onClose();
  };

  const handleAIPrioritize = async () => {
    if (!title.trim()) return;
    setLoading(true);
    const result = await onAIPrioritize(title, description);
    if (result) setPriority(result.priority);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-bold text-lg">New Task</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-xl">✕</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider mb-1.5 block">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build login page"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider mb-1.5 block">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1.5 block">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors"
              >
                <option value="high" className="bg-[#1a1a1a]">🔴 High</option>
                <option value="medium" className="bg-[#1a1a1a]">🟡 Medium</option>
                <option value="low" className="bg-[#1a1a1a]">🟢 Low</option>
              </select>
            </div>

            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1.5 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors"
              >
                <option value="work" className="bg-[#1a1a1a]">💼 Work</option>
                <option value="personal" className="bg-[#1a1a1a]">👤 Personal</option>
                <option value="learning" className="bg-[#1a1a1a]">📚 Learning</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider mb-1.5 block">Due Date (optional)</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleAIPrioritize}
            disabled={loading || !title.trim()}
            className="flex-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 font-semibold py-3 rounded-xl transition-all text-sm disabled:opacity-50"
          >
            {loading ? "Thinking..." : "✨ AI Priority"}
          </button>
          <button
            onClick={handleAdd}
            disabled={!title.trim()}
            className="flex-1 bg-orange-500 hover:bg-orange-400 text-white font-bold py-3 rounded-xl transition-all text-sm disabled:opacity-50"
          >
            Add Task
          </button>
        </div>
      </div>
    </div>
  );
}