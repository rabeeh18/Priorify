"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import AddTaskModal from "../components/AddTaskModal";
import AIPanel from "../components/AIPanel";

const COLUMNS = [
  { id: "todo", label: "To Do", color: "border-gray-500/30" },
  { id: "inprogress", label: "In Progress", color: "border-yellow-500/30" },
  { id: "done", label: "Done", color: "border-green-500/30" },
];

export default function BoardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/"); return; }
    const q = query(collection(db, "tasks"), where("userId", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const addTask = async (task) => {
    await addDoc(collection(db, "tasks"), {
      ...task,
      userId: user.uid,
      status: "todo",
      createdAt: new Date().toISOString(),
      aiGenerated: task.aiGenerated || false,
    });
  };

  const addMultipleTasks = async (taskList) => {
    for (const task of taskList) {
      await addDoc(collection(db, "tasks"), {
        ...task,
        userId: user.uid,
        status: "todo",
        createdAt: new Date().toISOString(),
      });
    }
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const moveTask = async (taskId, newStatus) => {
    await updateDoc(doc(db, "tasks", taskId), { status: newStatus });
  };

  const aiPrioritize = async (title, description) => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Rate this task priority. Task: "${title}". Description: "${description}". Return ONLY JSON, no markdown: {"priority":"high|medium|low","priorityScore":1-10,"reason":"one sentence"}` }] }]
          })
        }
      );
      const data = await res.json();
      const text = data.candidates[0].content.parts[0].text;
      return JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch (e) { return null; }
  };

  const aiBreakdown = async (task) => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Break down this task into 4-5 subtasks: "${task.title}". Return ONLY a JSON array, no markdown: [{"title":"subtask","priority":"high|medium|low","category":"${task.category}"}]` }] }]
          })
        }
      );
      const data = await res.json();
      const text = data.candidates[0].content.parts[0].text;
      const subtasks = JSON.parse(text.replace(/```json|```/g, "").trim());
      await addMultipleTasks(subtasks.map(t => ({ ...t, aiGenerated: true, description: `Subtask of: ${task.title}` })));
    } catch (e) { alert("AI error: " + e.message); }
  };

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;
    if (COLUMNS.find(c => c.id === over.id)) {
      await moveTask(active.id, over.id);
    }
  };

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === "done").length,
    inprogress: tasks.filter(t => t.status === "inprogress").length,
    high: tasks.filter(t => t.priority === "high" && t.status !== "done").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-orange-400 text-lg animate-pulse">Loading your board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-12">
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Tasks", value: stats.total, color: "text-white" },
            { label: "In Progress", value: stats.inprogress, color: "text-yellow-400" },
            { label: "Completed", value: stats.done, color: "text-green-400" },
            { label: "High Priority", value: stats.high, color: "text-red-400" },
          ].map((s) => (
            <div key={s.label} className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-4">
              <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">{s.label}</div>
              <div className={`text-3xl font-black ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-6">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-white font-black text-2xl">My Board</h1>
              <button
                onClick={() => setShowModal(true)}
                className="bg-orange-500 hover:bg-orange-400 text-white font-bold px-5 py-2.5 rounded-xl transition-all text-sm"
              >
                + Add Task
              </button>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-3 gap-4">
                {COLUMNS.map((col) => (
                  <div key={col.id} className={`bg-[#141414] border ${col.color} rounded-2xl p-4 min-h-[500px]`}>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-gray-300 font-semibold text-sm">{col.label}</h2>
                      <span className="bg-white/10 text-gray-400 text-xs px-2 py-0.5 rounded-full">
                        {tasksByStatus(col.id).length}
                      </span>
                    </div>
                    <SortableContext items={tasksByStatus(col.id).map(t => t.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-3">
                        {tasksByStatus(col.id).map((task) => (
                          <TaskCard key={task.id} task={task} onDelete={deleteTask} onAIBreakdown={aiBreakdown} />
                        ))}
                        {tasksByStatus(col.id).length === 0 && (
                          <div className="text-center py-12 text-gray-700 text-sm">No tasks yet</div>
                        )}
                      </div>
                    </SortableContext>
                    <div id={col.id} className="mt-3 h-12 rounded-xl border-2 border-dashed border-white/5 flex items-center justify-center text-gray-700 text-xs">
                      Drop here
                    </div>
                  </div>
                ))}
              </div>
            </DndContext>
          </div>

          <div className="w-72 shrink-0">
            <AIPanel tasks={tasks} onAddTasks={addMultipleTasks} />
          </div>
        </div>
      </div>

      {showModal && (
        <AddTaskModal onClose={() => setShowModal(false)} onAdd={addTask} onAIPrioritize={aiPrioritize} />
      )}
    </div>
  );
}