'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * JamesTasks component - Task management with archive support.
 * 
 * FIX: Added credentials: 'include' to all fetch calls to ensure session
 * cookies are sent with API requests. Without this, the middleware would
 * receive requests without auth cookies and return 401 Unauthorized.
 */
export default function JamesTasksWithArchive() {
  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pollingInterval, setPollingInterval] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'GET',
        credentials: 'include', // CRITICAL: Send cookies with request
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Please log in to view tasks.');
          return;
        }
        throw new Error(`Failed to fetch tasks: ${response.status}`);
      }

      const data = await response.json();
      const active = data.filter((t) => !t.archived);
      const archived = data.filter((t) => t.archived);
      setTasks(active);
      setArchivedTasks(archived);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();

    // Poll for updates
    const interval = setInterval(fetchTasks, 5000);
    setPollingInterval(interval);
    return () => clearInterval(interval);
  }, [fetchTasks]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        credentials: 'include', // CRITICAL: Send cookies with request
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          description: '',
          status: 'pending',
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Please log in to add tasks.');
          return;
        }
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to add task: ${response.status}`);
      }

      const newTask = await response.json();
      setTasks((prev) => [newTask, ...prev]);
      setNewTaskTitle('');
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div>Loading tasks...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;

  return (
    <div className="space-y-4">
      <form onSubmit={addTask} className="flex gap-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-3 py-2 border rounded"
        />
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
          Add Task
        </button>
      </form>

      <ul className="space-y-2">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between p-2 border rounded">
            <span>{task.title}</span>
          </li>
        ))}
      </ul>

      {archivedTasks.length > 0 && (
        <details>
          <summary>Archived ({archivedTasks.length})</summary>
          <ul className="space-y-2 mt-2">
            {archivedTasks.map((task) => (
              <li key={task.id} className="p-2 border rounded opacity-75">
                {task.title}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
