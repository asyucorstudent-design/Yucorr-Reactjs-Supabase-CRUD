import { useEffect, useState } from "react";
import { supabase } from "./supabase-client";
import "./App.css";

// Task type
interface Task {
  id: number;
  title: string;
  description: string;
  image_url?: string | null;
  video_url?: string | null;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState({ title: "", description: "" });
  const [newDescription, setNewDescription] = useState("");
  const [taskImage, setTaskImage] = useState<File | null>(null);
  const [taskVideo, setTaskVideo] = useState<File | null>(null);

  // ----------------------------
  // File Upload to Supabase
  // ----------------------------
  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    try {
      const filePath = `${folder}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("notes-images")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error("Upload error:", uploadError.message);
        return null;
      }

      const { data } = supabase.storage.from("notes-images").getPublicUrl(filePath);
      return data?.publicUrl ?? null;
    } catch (err) {
      console.error("Unexpected upload error:", err);
      return null;
    }
  };

  // ----------------------------
  // Create Task
  // ----------------------------
  const createTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    let imageUrl: string | null = null;
    let videoUrl: string | null = null;

    if (taskImage) imageUrl = await uploadFile(taskImage, "images");
    if (taskVideo) videoUrl = await uploadFile(taskVideo, "videos");

    const { error } = await supabase.from("tasks").insert([
      {
        title: newTask.title,
        description: newTask.description,
        image_url: imageUrl,
        video_url: videoUrl,
      },
    ]);

    if (!error) {
      setNewTask({ title: "", description: "" });
      setTaskImage(null);
      setTaskVideo(null);
      fetchTasks();
    }
  };

  // ----------------------------
  // Fetch Tasks
  // ----------------------------
  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("id", { ascending: false });

    if (!error) setTasks(data as Task[]);
  };

  // ----------------------------
  // Update Task
  // ----------------------------
  const updateTask = async (id: number) => {
    const { error } = await supabase
      .from("tasks")
      .update({ description: newDescription })
      .eq("id", id);

    if (!error) {
      setNewDescription("");
      fetchTasks();
    }
  };

  // ----------------------------
  // Delete Task
  // ----------------------------
  const deleteTask = async (id: number) => {
    if (!window.confirm("Delete this task?")) return;

    await supabase.from("tasks").delete().eq("id", id);
    fetchTasks();
  };

  // ----------------------------
  // Initial Load + Realtime
  // ----------------------------
  useEffect(() => {
  fetchTasks();

  const channel = supabase
    .channel("task-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "tasks" },
      () => fetchTasks()
    )
    .subscribe();

  return () => {
    channel.unsubscribe();
  };
}, []);

  // ----------------------------
  // UI
  // ----------------------------
  return (
    <div className="App-Container">
      <h2>Task Image & Video Upload</h2>

      <form onSubmit={createTask}>
        <input
          type="text"
          placeholder="Title"
          value={newTask.title}
          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          required
        />

        <textarea
          placeholder="Description"
          value={newTask.description}
          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
          required
        />

        <input type="file" accept="image/*" onChange={(e) => setTaskImage(e.target.files?.[0] || null)} />
        <input type="file" accept="video/*" onChange={(e) => setTaskVideo(e.target.files?.[0] || null)} />

        <button type="submit">Add Task</button>
      </form>

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <h1>{task.title}</h1>
            <p>{task.description}</p>

            {task.image_url && (
              <img
                src={task.image_url}
                width="320"
                style={{ borderRadius: "10px", marginTop: "10px" }}
              />
            )}

            {task.video_url && (
              <video
                src={task.video_url}
                controls
                width="320"
                style={{ borderRadius: "10px", marginTop: "10px" }}
              />
            )}

            <textarea
              placeholder="Edit description..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />

            <button onClick={() => updateTask(task.id)}>Update</button>
            <button onClick={() => deleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
