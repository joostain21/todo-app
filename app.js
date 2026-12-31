// The name our tasks are saved under in the browser's storage.
const STORAGE_KEY = "todo-app-tasks";

// Find the parts of the page we need to work with.
const form = document.querySelector("#add-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const statusText = document.querySelector("#status");

// Every task looks like this: { text: "Buy milk", done: false }
const tasks = loadTasks();

// Read saved tasks. If there are none, or they can't be read, start empty.
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Redraw the whole list so the page always matches the tasks array.
function render() {
  list.replaceChildren(...tasks.map(createTaskElement));

  const remaining = tasks.filter((task) => !task.done).length;
  if (tasks.length === 0) {
    statusText.textContent = "No tasks yet. Add your first one above.";
  } else if (remaining === 0) {
    statusText.textContent = "All done!";
  } else {
    statusText.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  }
}

// Build one row: a checkbox, the task's text and a delete button.
function createTaskElement(task) {
  const item = document.createElement("li");
  item.classList.toggle("done", task.done);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    update();
    // Redrawing replaces the checkbox, so put the keyboard focus back on it.
    list.children[tasks.indexOf(task)].querySelector("input").focus();
  });

  const text = document.createElement("span");
  // textContent shows what you typed as plain text, never as HTML code.
  text.textContent = task.text;

  const label = document.createElement("label");
  label.append(checkbox, text);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
  deleteButton.addEventListener("click", () => {
    tasks.splice(tasks.indexOf(task), 1);
    update();
    input.focus();
  });

  item.append(label, deleteButton);
  return item;
}

// Call this after every change to the tasks.
function update() {
  saveTasks();
  render();
}

form.addEventListener("submit", (event) => {
  // Browsers reload the page when a form is submitted. We don't want that.
  event.preventDefault();

  const text = input.value.trim();
  if (text === "") return;

  tasks.push({ text, done: false });
  input.value = "";
  update();
});

// Draw the saved tasks when the page first opens.
render();
