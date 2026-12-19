
// ==========================================
// 1. LOCAL STORAGE & TASKS ARRAY
// ==========================================

const STORAGE_KEY = "taskflow-tasks";

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks === null) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        return Array.isArray(parsedTasks) ? parsedTasks : [];

    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}

const tasks = loadTasks();

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ==========================================
// 2. SELECT HTML ELEMENTS
// ==========================================

const todoList = document.getElementById("todo-list");
const doingList = document.getElementById("doing-list");
const doneList = document.getElementById("done-list");

const form = document.getElementById("add-task-form");
const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");

const board = document.querySelector(".kanban-board");

// Week 3 elements
const searchInput = document.getElementById("search-input");
const importButton = document.getElementById("import-tasks-btn");
const importStatus = document.getElementById("import-status");

const statuses = ["todo", "doing", "done"];

const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Completed"
};

// ==========================================
// 3. RENDER FUNCTION
// ==========================================

function render() {

    todoList.innerHTML = "";
    doingList.innerHTML = "";
    doneList.innerHTML = "";

    // Filter tasks without changing original array
    const searchText = searchInput.value.trim().toLowerCase();

    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    visibleTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";
        card.dataset.id = task.id;

        const title = document.createElement("h3");
        title.textContent = task.title;

        const priority = document.createElement("span");
        priority.textContent = task.priority;
        priority.className = "priority-" + task.priority.toLowerCase();

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        // Move to previous column
        if (currentIndex > 0) {

            const leftButton = document.createElement("button");

            leftButton.textContent =
                "← Move to " + statusNames[statuses[currentIndex - 1]];

            leftButton.type = "button";
            leftButton.dataset.action = "left";
            leftButton.dataset.id = task.id;

            actions.appendChild(leftButton);
        }

        // Move to next column
        if (currentIndex < statuses.length - 1 && currentIndex !== -1) {

            const rightButton = document.createElement("button");

            rightButton.textContent =
                "Move to " + statusNames[statuses[currentIndex + 1]] + " →";

            rightButton.type = "button";
            rightButton.dataset.action = "right";
            rightButton.dataset.id = task.id;

            actions.appendChild(rightButton);
        }

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        actions.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        if (task.status === "todo") {
            todoList.appendChild(card);
        }
        else if (task.status === "doing") {
            doingList.appendChild(card);
        }
        else if (task.status === "done") {
            doneList.appendChild(card);
        }

    });

    // Update visible column counts
    document.getElementById("todo-count").textContent =
        visibleTasks.filter(task => task.status === "todo").length;

    document.getElementById("doing-count").textContent =
        visibleTasks.filter(task => task.status === "doing").length;

    document.getElementById("done-count").textContent =
        visibleTasks.filter(task => task.status === "done").length;
}

// ==========================================
// 4. ADD NEW TASK
// ==========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const priority = priorityInput.value;

    if (title === "") {
        alert("Please enter a task name!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    render();

    form.reset();
});

// ==========================================
// 5. EVENT DELEGATION (MOVE & DELETE)
// ==========================================

board.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !board.contains(button)) return;

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(task => task.id === taskId);

    if (!task) return;

    const currentIndex = statuses.indexOf(task.status);

    if (action === "left" && currentIndex > 0) {

        task.status = statuses[currentIndex - 1];

    }
    else if (action === "right" && currentIndex < statuses.length - 1) {

        task.status = statuses[currentIndex + 1];

    }
    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        const taskIndex = tasks.findIndex(task => task.id === taskId);

        if (taskIndex !== -1) {
            tasks.splice(taskIndex, 1);
        }

    }
    else {
        return;
    }

    saveTasks();
    render();

});

// ==========================================
// 6. EDIT TASK TITLE ON DOUBLE CLICK
// ==========================================

board.addEventListener("dblclick", function(event) {

    const titleElement = event.target.closest(".task-card h3");

    if (!titleElement) return;

    const card = titleElement.closest(".task-card");

    const taskId = Number(card.dataset.id);

    const task = tasks.find(task => task.id === taskId);

    if (!task) return;

    const updatedTitle = prompt(
        "Enter the updated task title:",
        task.title
    );

    if (updatedTitle === null) return;

    if (updatedTitle.trim() === "") {
        alert("Task title cannot be empty!");
        return;
    }

    task.title = updatedTitle.trim();

    saveTasks();
    render();

});

// ==========================================
// 7. IMPORT SAMPLE TASKS FROM API
// ==========================================

importButton.addEventListener("click", async function() {

    importButton.disabled = true;
    importButton.textContent = "Importing...";
    importStatus.textContent = "";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();

        const importedTasks = data.map((item, index) => ({
            id: Date.now() + index,
            title: item.title,
            priority: "Low",
            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...importedTasks);

        saveTasks();
        render();

        importStatus.textContent = "5 sample tasks imported successfully!";

    } catch (error) {

        console.error("Import error:", error);

        importStatus.textContent =
            "Unable to import tasks. Please check your internet connection and try again.";

    } finally {

        importButton.disabled = false;
        importButton.textContent = "Import Sample Tasks";

    }

});

// ==========================================
// 8. LIVE SEARCH
// ==========================================

searchInput.addEventListener("input", function() {
    render();
});

// ==========================================
// 9. INITIAL RENDER
// ==========================================

render();
