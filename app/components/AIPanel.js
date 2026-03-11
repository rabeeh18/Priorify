"use client";
import { useState } from "react";

export default function AIPanel({ tasks, onAddTasks }) {
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  const breakdownGoal = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Break down this goal into 5-6 actionable subtasks: "${goal}". 
                Return ONLY a JSON array like this, no markdown, no explanation:
                [{"title":"task title","priority":"high|medium|low","category":"work|personal|learning"}]`
              }]
            }]
          })
        }
      );
      const data = await res.json();
      const text = data.candidates[0].content.parts[0].text;
      const cleaned = text.replace(/```json|```/g, "").trim();
      const subtasks = JSON.parse(cleaned);
      onAddTasks(subtasks.map(t => ({ ...t, aiGenerated: true, description: `Part of goal: ${goal}` })));
      setGoal("");
    } catch (e) {
      alert("AI error: " + e.message);
    }
    setLoading(false);
  };

  const getWeeklySummary = async () => {
    if (tasks.length === 0) return;
    setSummaryLoading(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const taskList = tasks.map(t => `${t.title} (${t.priority} priority, ${t.status})`).join(", ");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Given these tasks: ${taskList}. Give a short 3-sentence weekly focus summary. What should I prioritize? Be direct and actionable.`
              }]
            }]
          })
        }
      );
      const data = await res.json();
      setSummary(data.candidates[0].content.parts[0].text);
    } catch (e) {
      setSummary("Error getting summary.");
    }
    setSummaryLoading(false);
  };

  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-3xl p-6">
      <div className="flex items-center gap-2 mb-6">
        <span className="text-orange-400 text-lg">✨</span>
        <h2 className="text-white font-bold">AI Assistant</h2>
      </div>

      {/* Goal Breakdown */}
      <div className="mb-6">
        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Break Down a Goal</label>
        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder='e.g. "Build a portfolio website"'
          rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-orange-500/50 transition-colors resize-none mb-3"
        />
        <button
          onClick={breakdownGoal}
          disabled={loading || !goal.trim()}
          className="w-full bg-orange-500 hover:bg-orange-400 text-white font-bold py-3 rounded-xl transition-all text-sm disabled:opacity-50"
        >
          {loading ? "Breaking down..." : "✨ Generate Subtasks"}
        </button>
      </div>

      {/* Weekly Summary */}
      <div>
        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Weekly Focus Summary</label>
        <button
          onClick={getWeeklySummary}
          disabled={summaryLoading || tasks.length === 0}
          className="w-full bg-white/5 border border-white/10 hover:border-orange-500/30 text-gray-300 font-semibold py-3 rounded-xl transition-all text-sm disabled:opacity-50 mb-3"
        >
          {summaryLoading ? "Analyzing..." : "📊 Analyze My Tasks"}
        </button>
        {summary && (
          <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4 text-gray-300 text-sm leading-relaxed">
            {summary}
          </div>
        )}
      </div>
    </div>
  );
}