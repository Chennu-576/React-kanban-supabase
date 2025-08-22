import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function App() {
  const [column, setColumn] = useState({
    todo: { name: "To-Do", items: [] },
    inprogress: { name: "In Progress", items: [] },
    finished: { name: "Done", items: [] },
  });

  const [newTask, setNewTask] = useState("");
  const [activeColumn, setActiveColumn] = useState("todo");
  const [draggedItem, setDraggedItem] = useState(null);

  useEffect(() => {
    fetchTasks();
    const channel = supabase
      .channel("kanban-tasks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "kanban_tasks" },
        (payload) => {
          console.log("Change received!", payload);
          fetchTasks(); 
        }
      )
      .subscribe();

    
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchTasks() {
    const { data, error } = await supabase.from("kanban_tasks").select("*");
    if (error) {
      console.error(error);
      return;
    }

    const grouped = {
      todo: [],
      inprogress: [],
      finished: [],
    };
    data.forEach((task) => {
      if (grouped[task.status]) grouped[task.status].push(task);
    });
    setColumn((prev) => ({
      ...prev,
      todo: { name: "To-Do", items: grouped.todo },
      inprogress: { name: "In Progress", items: grouped.inprogress },
      finished: { name: "Done", items: grouped.finished },
    }));
  }

  const addnewTask = async () => {
    if (newTask.trim() === "") return;

    const { data,error } = await supabase.from("kanban_tasks").insert([
      { content: newTask, status: activeColumn },
    ]);

    if (error) {
      console.error(error);
    } else {
      setNewTask("");
      fetchTasks();
    }
  };

  const removeTask = async (columnId, taskId) => {
    const { error } = await supabase.from("kanban_tasks").delete().eq("id", taskId);

    if (error) {
      console.error(error);
    } else {
      fetchTasks();
    }
  };


  const handleDragStart = (columnId, item) => {
    setDraggedItem({ columnId, item });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, columnId) => {
    e.preventDefault();
    if (!draggedItem) return;

    const { columnId: sourceColumnId, item } = draggedItem;
    if (sourceColumnId === columnId) return;

    const { error } = await supabase
      .from("kanban_tasks")
      .update({ status: columnId })
      .eq("id", item.id);

    if (error) {
      console.error(error);
    } else {
      fetchTasks();
      setDraggedItem(null);
    }
  };

  const columnStyles = {
    todo: {
      Header: "bg-gradient-to-r from-blue-600 to-blue-400",
      border: "border-blue-400",
    },
    inprogress: {
      Header: "bg-gradient-to-r from-red-600 to-red-400",
      border: "border-red-400",
    },
    finished: {
      Header: "bg-gradient-to-r from-green-600 to-green-400",
      border: "border-green-400",
    },
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center mb-6">Kanban Task Manager</h1>

      <div className="flex justify-center gap-2 mb-6">
        <input
          type="text"
          placeholder="Enter new task..."
          className="border rounded px-3 py-2 w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />

        <select
          className="border rounded px-2 py-2 focus:outline-none"
          value={activeColumn}
          onChange={(e) => setActiveColumn(e.target.value)}
        >
          <option value="todo">To-Do</option>
          <option value="inprogress">In Progress</option>
          <option value="finished">Done</option>
        </select>

        <button
          onClick={addnewTask}
          className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {Object.entries(column).map(([columnId, col]) => (
          <div
            key={columnId}
            className={`bg-white rounded-md shadow-md p-4 border-2 ${
              columnStyles[columnId]?.border
            }`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, columnId)}
          >
            <h2
              className={`text-lg font-semibold text-white py-2 px-3 rounded ${columnStyles[columnId]?.Header}`}
            >
              {col.name} ({col.items.length})
            </h2>

            <div className="mt-4 space-y-3">
              {col.items.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-gray-100 rounded shadow flex justify-between items-center cursor-move hover:bg-gray-200"
                  draggable
                  onDragStart={() => handleDragStart(columnId, item)}
                >
                  <span>{item.content}</span>
                  <button
                    onClick={() => removeTask(columnId, item.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
