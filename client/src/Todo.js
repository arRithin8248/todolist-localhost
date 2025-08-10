// client/src/todo.js

import React, { useState, useEffect } from "react";

export default function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Fetch all todos
  useEffect(() => {
    fetch("http://localhost:5000/todos")
      .then((res) => res.json())
      .then((data) => setTodos(data))
      .catch((err) => console.error("❌ Error fetching todos:", err));
  }, []);

  // Add a new todo
  const handleSubmit = async () => {
    setMessage("");
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      const newTodo = await res.json();
      setTodos([...todos, newTodo]);
      setTitle("");
      setDescription("");
      setMessage("Todo added successfully!");
    } catch (err) {
      setError("Failed to add todo");
    }
  };

  // Delete a todo
  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:5000/todos/${id}`, {
        method: "DELETE",
      });
      setTodos(todos.filter((todo) => todo._id !== id));
      setMessage("Todo deleted successfully!");
    } catch (err) {
      setError("Failed to delete todo");
    }
  };

  // Start editing
  const handleEdit = (item) => {
    setEditId(item._id);
    setEditTitle(item.title);
    setEditDescription(item.description);
  };

  // Cancel editing
  const handleEditCancel = () => {
    setEditId(null);
    setEditTitle("");
    setEditDescription("");
  };

  // Update a todo
  const handleUpdate = async () => {
    if (!editTitle.trim()) {
      setError("Title is required");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/todos/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, description: editDescription }),
      });

      const updatedTodo = await res.json();
      setTodos(
        todos.map((todo) => (todo._id === editId ? updatedTodo : todo))
      );
      setEditId(null);
      setEditTitle("");
      setEditDescription("");
      setMessage("Todo updated successfully!");
    } catch (err) {
      setError("Failed to update todo");
    }
  };

  return (
    <>
      <div className="row padding-3 bg-success text-light">
        <h1>ToDoList Project With MERN Stack</h1>
      </div>

      <div className="row">
        <h3>Add Item</h3>
        {message && <p className="text-success">{message}</p>}
        {error && <p className="text-danger">{error}</p>}
        <div className="form-group d-flex gap-2">
          <input
            className="form-control"
            placeholder="Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="form-control"
            placeholder="Description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button className="btn btn-dark" onClick={handleSubmit}>
            Submit
          </button>
        </div>
      </div>

      <div className="row mt-3">
        <h3>Tasks</h3>
        <div className="col-md-6">
          <ul className="list-group">
            {todos.map((item) => (
              <li
                key={item._id}
                className="list-group-item bg-info d-flex justify-content-between align-items-center my-2"
              >
                <div className="d-flex flex-column me-2">
                  {editId !== item._id ? (
                    <>
                      <span className="fw-bold">{item.title}</span>
                      <span>{item.description}</span>
                    </>
                  ) : (
                    <div className="form-group d-flex gap-2">
                      <input
                        className="form-control"
                        placeholder="Title"
                        type="text"
                        onChange={(e) => setEditTitle(e.target.value)}
                        value={editTitle}
                      />
                      <input
                        className="form-control"
                        placeholder="Description"
                        type="text"
                        onChange={(e) => setEditDescription(e.target.value)}
                        value={editDescription}
                      />
                    </div>
                  )}
                </div>
                <div className="d-flex gap-2">
                  {editId !== item._id ? (
                    <button
                      className="btn btn-warning"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>
                  ) : (
                    <button
                      className="btn btn-dark"
                      onClick={handleUpdate}
                    >
                      Update
                    </button>
                  )}
                  {editId !== item._id ? (
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  ) : (
                    <button
                      className="btn btn-danger"
                      onClick={handleEditCancel}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
