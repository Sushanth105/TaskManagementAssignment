const express = require('express');
const app = express();
const PORT = 3000;
app.use(express.json());

let tasks = [];
let nextID = 1;

// Logger Middleware: Logs the HTTP method, URL, and timestamp for every incoming request.
app.use((req, res, next) => {
console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
next();
});

app.get('/', (req, res) =>{
  res.send("Welcome to the Task Management System!");
});

const ALLOWED_STATUS = ['pending', 'in-progress', 'completed'];

// Validation Middleware: Validates the title and description fields in POST and PUT requests.
function validateTaskInput(req, res, next){
  const {title, description, status} = req.body;
  const method = req.method;

  if(method === "POST"){
    if(!title || typeof(title)!=='string' || !title.trim()){
      return res.status(400).json({
        success: false,
        message: "Title is required and must be a non-empty string."
      });
    }
    if(!description || typeof(description)!=='string' || !description.trim()){
      return res.status(400).json({
        success: false,
        message: "Description is required and must be a non-empty string."
      });
    }
    if(!status || typeof(status)!=='string' || !ALLOWED_STATUS.includes(status)){
      return res.status(400).json({
        success: false,
        message: `Status is required and must be one of the following: ${ALLOWED_STATUS.join(', ')}.`
      });
    }
  }
  next();
}

// Create Task (POST /tasks)
app.post('/tasks', validateTaskInput, (req, res) => {
  const { title, description, status } = req.body;
  const task = {
    id: nextID++,
    title,
    description,
    status: status || 'pending',
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  res.status(201).json({ success: true, message: 'Task created', data: task });
});

// Get All Tasks - Support optional query parameters for status filtering and createdAt date sorting
app.get('/tasks', (req, res) => {
  let result = [...tasks];
  const { status, sort} = req.query;
  if(status){
    result = result.filter(t => t.status===status);
  }
  if (sort === 'asc' || sort === 'desc') {
    result.sort((a, b) =>
      sort === 'asc'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
  }
  res.json({
    success: true,
    message: "Task retrived",
    data: result
  });
});

// Get Single Task (GET /tasks/:id)
app.get('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find(t => t.id===id);
  if(!task){
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }
  res.json({
    success: true,
    message: "Task found.",
    data: task
  });
});

// Update Task (PUT /tasks/:id)
app.put('/tasks/:id', validateTaskInput, (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find(t => t.id===id);
  if(!task){
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }
  const {title, description, status} = req.body;
  if(title) task.title = title;
  if(description) task.description = description;
  if(status)  task.status = status;
  res.json({
    success: true,
    message: "Task updated successfully",
    data: task
  });
});

// Delete Task (DELETE /tasks/:id)
app.delete('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = tasks.findIndex(t => t.id===id);
  if(index===-1){
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }
  tasks.splice(index, 1);
  res.json({
    success: true,
    message: "Task deleted successfully"
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});