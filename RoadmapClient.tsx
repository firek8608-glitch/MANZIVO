"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Select,
} from "@/components/ui/primitives";
import { ProgressBar } from "@/components/ui/charts";
import { CheckCircle2, Circle, Clock, Map as MapIcon, Plus, Trash2 } from "lucide-react";

interface RoadmapTask {
  id: number;
  stage_number: number;
  stage_name: string;
  title: string;
  description: string;
  suggested_resource: string;
  status: "todo" | "in_progress" | "done";
  target_date: string;
}

interface Roadmap {
  id: number;
  career_id: number | null;
  career_title: string | null;
  title: string;
  target_completion_date: string;
  tasks: RoadmapTask[];
}

interface CareerSimple {
  id: number;
  title: string;
}

const STAGE_OPTIONS = [
  { num: 1, label: "1. Understand the career" },
  { num: 2, label: "2. Learn foundational skills" },
  { num: 3, label: "3. Complete beginner projects" },
  { num: 4, label: "4. Build a portfolio" },
  { num: 5, label: "5. Explore relevant courses" },
  { num: 6, label: "6. Find internships or opportunities" },
  { num: 7, label: "7. Prepare for university or professional pathways" },
];

export function RoadmapClient() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [careers, setCareers] = useState<CareerSimple[]>([]);
  const [activeId, setActiveId] = useState<number>(0);
  const [newCareerId, setNewCareerId] = useState<number>(0);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskStage, setNewTaskStage] = useState(2);
  const [newTaskDate, setNewTaskDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  async function loadData() {
    setLoading(true);
    const [rRes, cRes] = await Promise.all([fetch("/api/roadmaps"), fetch("/api/careers")]);
    const rData = await rRes.json();
    const cData = await cRes.json();
    const rList = (rData.roadmaps || []) as Roadmap[];
    setRoadmaps(rList);
    if (rList.length > 0 && !activeId) setActiveId(rList[0].id);
    const cList = (cData.careers || []) as CareerSimple[];
    setCareers(cList);
    if (cList.length > 0 && !newCareerId) setNewCareerId(cList[0].id);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createRoadmap() {
    if (!newCareerId) return;
    setCreating(true);
    const res = await fetch("/api/roadmaps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ career_id: newCareerId }),
    });
    const data = await res.json();
    await loadData();
    if (data.id) setActiveId(data.id);
    setCreating(false);
  }

  async function updateTaskStatus(task: RoadmapTask, status: "todo" | "in_progress" | "done") {
    await fetch("/api/roadmaps", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_task", task_id: task.id, status }),
    });
    setRoadmaps((prev) =>
      prev.map((r) => ({
        ...r,
        tasks: r.tasks.map((t) => (t.id === task.id ? { ...t, status } : t)),
      }))
    );
  }

  async function updateTaskDate(task: RoadmapTask, target_date: string) {
    await fetch("/api/roadmaps", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_task", task_id: task.id, target_date }),
    });
    setRoadmaps((prev) =>
      prev.map((r) => ({
        ...r,
        tasks: r.tasks.map((t) => (t.id === task.id ? { ...t, target_date } : t)),
      }))
    );
  }

  async function addCustomTask(e: React.FormEvent) {
    e.preventDefault();
    if (!activeRoadmap || !newTaskTitle.trim()) return;
    const res = await fetch("/api/roadmaps", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_task",
        roadmap_id: activeRoadmap.id,
        stage_number: newTaskStage,
        title: newTaskTitle.trim(),
        target_date: newTaskDate,
      }),
    });
    if (res.ok) {
      setNewTaskTitle("");
      setNewTaskDate("");
      await loadData();
    }
  }

  async function deleteTask(taskId: number) {
    await fetch("/api/roadmaps", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_task", task_id: taskId }),
    });
    setRoadmaps((prev) =>
      prev.map((r) => ({
        ...r,
        tasks: r.tasks.filter((t) => t.id !== taskId),
      }))
    );
  }

  if (loading) return <LoadingState label="Loading your career roadmaps..." />;

  const activeRoadmap = roadmaps.find((r) => r.id === activeId) || roadmaps[0] || null;
  const doneCount = activeRoadmap
    ? activeRoadmap.tasks.filter((t) => t.status === "done").length
    : 0;
  const totalCount = activeRoadmap ? activeRoadmap.tasks.length : 0;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Roadmap Selector & Creator */}
      <Card padding="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {roadmaps.map((r) => (
              <button
                key={r.id}
                onClick={() => setActiveId(r.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  activeRoadmap?.id === r.id
                    ? "border-[#7C3AED] bg-[#F3E8FF] text-[#6D28D9]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {r.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Select
              className="w-52"
              value={newCareerId}
              onChange={(e) => setNewCareerId(Number(e.target.value))}
            >
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
            <Button size="sm" onClick={createRoadmap} loading={creating}>
              <Plus className="h-4 w-4" />
              New Roadmap
            </Button>
          </div>
        </div>
      </Card>

      {!activeRoadmap ? (
        <EmptyState
          icon={<MapIcon className="h-6 w-6" />}
          title="No career roadmap yet"
          description="Pick any career above to generate a 7-stage step-by-step exploration roadmap."
          action={<Button onClick={createRoadmap}>Create My First Roadmap</Button>}
        />
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge tone="violet">7-Stage Pathway</Badge>
                <h2 className="mt-2 text-lg font-bold text-[#111827]">{activeRoadmap.title}</h2>
                {activeRoadmap.career_id && (
                  <Link
                    href={`/skills?career=${activeRoadmap.career_id}`}
                    className="mt-1 inline-block text-xs font-semibold text-[#7C3AED] hover:underline"
                  >
                    Open Skill Gap Analyzer for this career →
                  </Link>
                )}
              </div>
              <div className="w-full sm:w-64">
                <ProgressBar
                  value={pct}
                  label="Milestone Progress"
                  sublabel={`${doneCount} of ${totalCount} done`}
                />
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            {STAGE_OPTIONS.map((st) => {
              const stageTasks = activeRoadmap.tasks.filter(
                (t) => t.stage_number === st.num
              );
              if (stageTasks.length === 0) return null;
              return (
                <Card key={st.num} padding="p-5" className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#172554]">{st.label}</h3>
                    <span className="text-xs text-slate-400">
                      {stageTasks.filter((t) => t.status === "done").length}/{stageTasks.length} completed
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {stageTasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateTaskStatus(
                                task,
                                task.status === "done"
                                  ? "todo"
                                  : task.status === "todo"
                                    ? "in_progress"
                                    : "done"
                              )
                            }
                            className="mt-0.5 shrink-0 cursor-pointer"
                            title="Cycle task status"
                          >
                            {task.status === "done" ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            ) : task.status === "in_progress" ? (
                              <Clock className="h-5 w-5 text-[#7C3AED]" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-300" />
                            )}
                          </button>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                task.status === "done"
                                  ? "line-through text-slate-400"
                                  : "text-[#111827]"
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="mt-0.5 text-xs text-slate-600">{task.description}</p>
                            )}
                            {task.suggested_resource && (
                              <p className="mt-1 text-[11px] font-medium text-[#6D28D9]">
                                Resource: {task.suggested_resource}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Select
                            className="w-32 py-1.5 text-xs"
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(
                                task,
                                e.target.value as "todo" | "in_progress" | "done"
                              )
                            }
                          >
                            <option value="todo">To do</option>
                            <option value="in_progress">In progress</option>
                            <option value="done">Completed</option>
                          </Select>
                          <Input
                            type="date"
                            className="w-36 py-1.5 text-xs"
                            value={task.target_date || ""}
                            onChange={(e) => updateTaskDate(task, e.target.value)}
                            aria-label="Target date"
                          />
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            aria-label="Remove task"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>

          <Card>
            <h3 className="text-sm font-bold text-[#111827]">Add Custom Milestone or Task</h3>
            <form onSubmit={addCustomTask} className="mt-3 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <Select
                  value={newTaskStage}
                  onChange={(e) => setNewTaskStage(Number(e.target.value))}
                >
                  {STAGE_OPTIONS.map((s) => (
                    <option key={s.num} value={s.num}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Task title (e.g., Attend NUST Open House)"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  type="date"
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full">
                  Add Task
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
