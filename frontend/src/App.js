import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("meh");
  const [darkMode, setDarkMode] = useState(false);
  const [streak, setStreak] = useState(0);

  // NEW UI STATES
  const [showPopup, setShowPopup] = useState(false);
  const [popupText, setPopupText] = useState("");

  useEffect(() => {
    fetchTasks();

    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") {
      setDarkMode(true);
      document.body.classList.add("dark");
    }

    const savedStreak = localStorage.getItem("streak");
    const lastDate = localStorage.getItem("lastCompletedDate");

    if (savedStreak) setStreak(Number(savedStreak));

    // streak break check
    if (lastDate) {
      const today = new Date().toDateString();
      if (lastDate !== today) {
        const diff =
          (new Date(today).getTime() -
            new Date(lastDate).getTime()) /
          (1000 * 60 * 60 * 24);

        if (diff > 1) {
          setStreak(0);
          localStorage.setItem("streak", 0);
        }
      }
    }
  }, []);

  const fetchTasks = async () => {
    const res = await API.get("/tasks");
    setTasks(res.data);
  };

  const addTask = async () => {
    if (!title) return;

    await API.post("/tasks", { title, priority });

    setTitle("");
    setPriority("meh");
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await API.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const toggleComplete = async (task) => {
    await API.put(`/tasks/${task._id}`, {
      completed: !task.completed,
    });

    if (!task.completed) {
      const today = new Date().toDateString();
      const lastDate = localStorage.getItem("lastCompletedDate");

      let newStreak = streak;

      if (!lastDate || lastDate === today) {
        // same day → no change or first time
      } else {
        const diff =
          (new Date(today).getTime() -
            new Date(lastDate).getTime()) /
          (1000 * 60 * 60 * 24);

        if (diff === 1) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }

      setStreak(newStreak);
      localStorage.setItem("streak", newStreak);
      localStorage.setItem("lastCompletedDate", today);

      // 🎉 POPUP FEATURE
      setPopupText(`🔥 Streak increased to ${newStreak}!`);
      setShowPopup(true);

      setTimeout(() => {
        setShowPopup(false);
      }, 2000);
    }

    fetchTasks();
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", newMode);

    document.body.classList.toggle("dark");
  };

  const getPriorityColor = (priority) => {
    if (priority === "urgent") return "red";
    if (priority === "meh") return "orange";
    return "green";
  };

  // 🔥 EMOJI EVOLUTION
  const getStreakEmoji = (streak) => {
    if (streak === 0) return "😶";
    if (streak <= 2) return "🔥";
    if (streak <= 5) return "🔥🔥";
    if (streak <= 9) return "🔥🔥🔥";
    return "💀🔥";
  };

  // 😱 STREAK WARNING
  const getStreakWarning = () => {
    const lastDate = localStorage.getItem("lastCompletedDate");
    if (!lastDate) return false;

    const today = new Date().toDateString();
    const diff =
      (new Date(today).getTime() -
        new Date(lastDate).getTime()) /
      (1000 * 60 * 60 * 24);

    return diff === 1;
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <h1>✨ To-Do App ✨</h1>

      <button onClick={toggleDarkMode}>
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* POPUP */}
      {showPopup && <div className="popup">{popupText}</div>}

      {/* INPUT SECTION */}
      <div className="input-section">
        <input
          type="text"
          placeholder="Enter a task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="urgent">🔴 Urgent</option>
          <option value="meh">🟡 Meh</option>
          <option value="future">🟢 Future Me's Problem</option>
        </select>

        <button onClick={addTask}>Add</button>
      </div>

      {/* 🔥 STREAK SECTION (UPGRADED) */}
      <h2>
        {getStreakEmoji(streak)} Streak: {streak} days
      </h2>

      {getStreakWarning() && (
        <div className="warning">
          😱 Your streak is about to break! Do something tiny today!
        </div>
      )}

      {/* TASK LIST */}
      <div className="task-list">
        {tasks.map((task) => (
          <div
            key={task._id}
            className={`task ${task.completed ? "completed" : ""}`}
          >
            <span
              className="priority-dot"
              style={{
                backgroundColor: getPriorityColor(task.priority),
              }}
            ></span>

            <span
              className="task-title"
              onClick={() => toggleComplete(task)}
            >
              {task.title}
            </span>

            <button onClick={() => deleteTask(task._id)}>❌</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;