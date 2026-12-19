
// ==========================================
// 1. LOCAL STORAGE & TASKS ARRAY
// ==========================================

const STORAGE_KEY = "taskflow-tasks";

const statuses = ["todo", "doing", "done"];

const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Completed"
};

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks === null) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        // Keep only valid tasks
        return parsedTasks.filter(task =>
            task &&
            Number.isFinite(Number(task.id)) &&
            typeof task.title === "string" &&
            ["Low", "Medium", "High"].includes(task.priority) &&
            statuses.includes(task.status)
        ).map(task => ({
            ...task,
            id: Number(task.id)
        }));

    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}

const tasks = loadTasks();

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks. Please check your browser storage.");
    }
}

// Generate unique task ID
function generateTaskId() {
    let id = Date.now();

    while (tasks.some(task => task.id === id)) {
        id++;
    }

    return id;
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

const searchInput = document.getElementById("search-input");
const importButton = document.getElementById("import-tasks-btn");
const importStatus = document.getElementById("import-status");
const boardAnnouncement = document.getElementById("board-announcement");


function announce(message) {
    if (boardAnnouncement) {
        boardAnnouncement.textContent = message;
    }
}


// ==========================================
// 3. RENDER FUNCTION
// ==========================================

function render() {

    todoList.innerHTML = "";
    doingList.innerHTML = "";
    doneList.innerHTML = "";

    const searchText = searchInput.value.trim().toLowerCase();

    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    visibleTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";
        card.dataset.id = task.id;

        // Week 4: Enable drag and drop
        card.draggable = true;

        card.setAttribute(
            "role",
            "group"
        );

        card.setAttribute(
            "aria-label",
            `Task: ${task.title}. Priority: ${task.priority}. Use the move buttons to change its column.`
        );

        // Task title
        const title = document.createElement("h3");
        title.textContent = task.title;

        // Priority
        const priority = document.createElement("span");

        priority.textContent = task.priority;

        priority.className =
            "priority-" + task.priority.toLowerCase();

        // Action buttons container
        const actions = document.createElement("div");

        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);


        // Move to previous column
        if (currentIndex > 0) {

            const leftButton = document.createElement("button");

            leftButton.textContent =
                "← Move to " +
                statusNames[statuses[currentIndex - 1]];

            leftButton.type = "button";
            leftButton.dataset.action = "left";
            leftButton.dataset.id = task.id;

            actions.appendChild(leftButton);
        }


        // Move to next column
        if (
            currentIndex < statuses.length - 1 &&
            currentIndex !== -1
        ) {

            const rightButton = document.createElement("button");

            rightButton.textContent =
                "Move to " +
                statusNames[statuses[currentIndex + 1]] +
                " →";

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


        // Add elements to card
        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);


        // Add card to correct column
        if (task.status === "todo") {

            todoList.appendChild(card);

        } else if (task.status === "doing") {

            doingList.appendChild(card);

        } else if (task.status === "done") {

            doneList.appendChild(card);
        }

    });


    // Update column counts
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
        titleInput.focus();

        return;
    }

    const newTask = {

        id: generateTaskId(),

        title: title,

        priority: priority,

        status: "todo"

    };

    tasks.push(newTask);

    saveTasks();

    render();

    form.reset();

    titleInput.focus();

    announce(`Task ${title} added to To Do.`);

});


// ==========================================
// 5. MOVE & DELETE TASKS
// ==========================================

board.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !board.contains(button)) {
        return;
    }

    const taskId = Number(button.dataset.id);

    const action = button.dataset.action;

    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    const currentIndex = statuses.indexOf(task.status);

    const oldStatus = task.status;


    // Move left
    if (action === "left" && currentIndex > 0) {

        task.status = statuses[currentIndex - 1];

    }

    // Move right
    else if (
        action === "right" &&
        currentIndex < statuses.length - 1
    ) {

        task.status = statuses[currentIndex + 1];

    }

    // Delete task
    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) {
            return;
        }

        const taskIndex = tasks.findIndex(
            task => task.id === taskId
        );

        if (taskIndex !== -1) {

            const deletedTitle = task.title;

            tasks.splice(taskIndex, 1);

            saveTasks();

            render();

            announce(`Task ${deletedTitle} deleted.`);

        }

        return;

    } else {

        return;
    }


    saveTasks();

    render();

    announce(
        `${task.title} moved from ${statusNames[oldStatus]} to ${statusNames[task.status]}.`
    );

});


// ==========================================
// 6. EDIT TASK TITLE
// ==========================================

board.addEventListener("dblclick", function(event) {

    const titleElement = event.target.closest(".task-card h3");

    if (!titleElement) {
        return;
    }

    const card = titleElement.closest(".task-card");

    const taskId = Number(card.dataset.id);

    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    const updatedTitle = prompt(
        "Enter the updated task title:",
        task.title
    );

    if (updatedTitle === null) {
        return;
    }

    if (updatedTitle.trim() === "") {

        alert("Task title cannot be empty!");

        return;
    }

    task.title = updatedTitle.trim();

    saveTasks();

    render();

    announce(`Task updated to ${task.title}.`);

});


// ==========================================
// 7. WEEK 4 - DRAG AND DROP
// ==========================================


// Start dragging a task
board.addEventListener("dragstart", function(event) {

    const card = event.target.closest(".task-card");

    if (!card) {
        return;
    }

    event.dataTransfer.setData(
        "text/plain",
        card.dataset.id
    );

    event.dataTransfer.effectAllowed = "move";

    card.classList.add("dragging");

});


// Allow dropping over columns
board.addEventListener("dragover", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) {
        return;
    }

    event.preventDefault();

    event.dataTransfer.dropEffect = "move";

    // Remove highlight from other columns
    board.querySelectorAll("[data-status]").forEach(item => {
        if (item !== column) {
            item.classList.remove("drag-over");
        }
    });

    column.classList.add("drag-over");

});


// Highlight the column being entered
board.addEventListener("dragenter", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) {
        return;
    }

    event.preventDefault();

    column.classList.add("drag-over");

});


// Remove highlight when leaving a column
board.addEventListener("dragleave", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) {
        return;
    }

    // Do not remove highlight when moving between
    // elements inside the same column
    if (
        event.relatedTarget &&
        column.contains(event.relatedTarget)
    ) {
        return;
    }

    column.classList.remove("drag-over");

});


// Drop task into another column
board.addEventListener("drop", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) {
        return;
    }

    event.preventDefault();

    const taskId = Number(
        event.dataTransfer.getData("text/plain")
    );

    const newStatus = column.dataset.status;

    const task = tasks.find(task => task.id === taskId);


    // Remove all column highlights
    board.querySelectorAll("[data-status]").forEach(item => {
        item.classList.remove("drag-over");
    });


    if (!task || !statuses.includes(newStatus)) {
        return;
    }


    // Check if task is already in this column
    if (task.status === newStatus) {

        announce(
            `Task ${task.title} is already in ${statusNames[newStatus]}.`
        );

        return;
    }


    const oldStatus = task.status;

    // Update task status
    task.status = newStatus;

    // Save updated status
    saveTasks();

    // Update board
    render();

    // Screen reader announcement
    announce(
        `${task.title} moved from ${statusNames[oldStatus]} to ${statusNames[newStatus]}.`
    );

});


// Clean up after dragging
board.addEventListener("dragend", function() {

    board.querySelectorAll(".task-card").forEach(card => {
        card.classList.remove("dragging");
    });

    board.querySelectorAll("[data-status]").forEach(column => {
        column.classList.remove("drag-over");
    });

});


// ==========================================
// 8. IMPORT SAMPLE TASKS FROM API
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

        const importedTasks = data.map(item => ({

            id: generateTaskId(),

            title: item.title,

            priority: "Low",

            status: item.completed ? "done" : "todo"

        }));

        tasks.push(...importedTasks);

        saveTasks();

        render();

        importStatus.textContent =
            "5 sample tasks imported successfully!";

        announce("5 sample tasks imported successfully.");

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
// 9. LIVE SEARCH
// ==========================================

searchInput.addEventListener("input", function() {

    render();

});


// ==========================================
// 10. INITIAL RENDER
// ==========================================

render();
