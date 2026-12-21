
// ==========================================
// 1. LOCAL STORAGE & TASKS ARRAY
// ==========================================

const STORAGE_KEY = "taskflow-tasks";

const validStatuses = ["todo", "doing", "done"];
const validPriorities = ["Low", "Medium", "High"];

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) return [];

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) return [];

        return parsedTasks.filter(task =>
            task &&
            Number.isFinite(Number(task.id)) &&
            typeof task.title === "string" &&
            task.title.trim() !== "" &&
            validPriorities.includes(task.priority) &&
            validStatuses.includes(task.status)
        ).map(task => ({
            ...task,
            id: Number(task.id),
            dueDate: task.dueDate || null
        }));

    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}

const tasks = loadTasks();

let lastGeneratedId = 0;

function generateTaskId() {
    let id = Math.max(Date.now(), lastGeneratedId + 1);

    while (tasks.some(task => Number(task.id) === id)) {
        id++;
    }

    lastGeneratedId = id;
    return id;
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks. Your browser storage may be full.");
        return false;
    }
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
const dueDateInput = document.getElementById("task-due-date");

const board = document.querySelector(".kanban-board");

const searchInput = document.getElementById("search-input");
const importButton = document.getElementById("import-tasks-btn");
const importStatus = document.getElementById("import-status");
const boardAnnouncement = document.getElementById("board-announcement");

const progressBar = document.getElementById("progress-bar");
const progressFill = document.getElementById("progress-fill");
const progressPercentage = document.getElementById("progress-percentage");
const progressText = document.getElementById("progress-text");

const statuses = ["todo", "doing", "done"];

const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Completed"
};

function announce(message) {
    if (boardAnnouncement) {
        boardAnnouncement.textContent = message;
    }
}


// ==========================================
// 3. DATE HELPERS
// ==========================================

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Prevent selecting past dates
dueDateInput.min = getTodayDate();

function formatDate(dateString) {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
}

function isOverdue(task) {
    return Boolean(
        task.dueDate &&
        task.dueDate < getTodayDate() &&
        task.status !== "done"
    );
}


// ==========================================
// 4. UPDATE COMPLETION PROGRESS
// ==========================================

function updateProgress() {
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        task => task.status === "done"
    ).length;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    progressFill.style.width = `${percentage}%`;

    progressPercentage.textContent = `${percentage}%`;

    progressText.textContent =
        `${completedTasks} of ${totalTasks} tasks completed`;

    progressBar.setAttribute("aria-valuenow", percentage);
}


// ==========================================
// 5. RENDER FUNCTION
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
        card.draggable = true;

        const overdue = isOverdue(task);

        if (overdue) {
            card.classList.add("overdue");
        }

        card.setAttribute(
            "aria-label",
            `Task: ${task.title}. Priority: ${task.priority}. ${
                overdue ? "This task is overdue." : ""
            } Use the move buttons to change its column.`
        );

        const title = document.createElement("h3");
        title.textContent = task.title;

        const priority = document.createElement("span");
        priority.textContent = task.priority;
        priority.className = "priority-" + task.priority.toLowerCase();

        card.appendChild(title);
        card.appendChild(priority);

        // Display due date
        if (task.dueDate) {

            const dueDate = document.createElement("p");
            dueDate.className = "task-due-date";

            if (overdue) {
                dueDate.textContent =
                    `⚠ Overdue · Due: ${formatDate(task.dueDate)}`;

                dueDate.classList.add("overdue-label");
            } else {
                dueDate.textContent =
                    `Due: ${formatDate(task.dueDate)}`;
            }

            card.appendChild(dueDate);
        }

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
        if (currentIndex >= 0 && currentIndex < statuses.length - 1) {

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

        card.appendChild(actions);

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

    // Progress uses all tasks, not only search results
    updateProgress();
}


// ==========================================
// 6. ADD NEW TASK
// ==========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value || null;

    if (title === "") {
        alert("Please enter a task name!");
        titleInput.focus();
        return;
    }

    if (!validPriorities.includes(priority)) {
        alert("Please select a valid priority!");
        return;
    }

    // Prevent past dates
    if (dueDate && dueDate < getTodayDate()) {
        alert("Past dates are not allowed. Please select today or a future date.");
        dueDateInput.focus();
        return;
    }

    const newTask = {
        id: generateTaskId(),
        title: title,
        priority: priority,
        dueDate: dueDate,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    render();

    form.reset();

    // Restore today's minimum date after resetting the form
    dueDateInput.min = getTodayDate();

    announce(`Task ${title} added successfully.`);
    titleInput.focus();

});


// ==========================================
// 7. MOVE & DELETE TASKS
// ==========================================

board.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !board.contains(button)) return;

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(
        task => Number(task.id) === taskId
    );

    if (!task) return;

    const currentIndex = statuses.indexOf(task.status);

    if (action === "left" && currentIndex > 0) {

        const oldStatus = task.status;
        task.status = statuses[currentIndex - 1];

        saveTasks();
        render();

        announce(
            `${task.title} moved from ${statusNames[oldStatus]} to ${statusNames[task.status]}.`
        );

    } else if (
        action === "right" &&
        currentIndex >= 0 &&
        currentIndex < statuses.length - 1
    ) {

        const oldStatus = task.status;
        task.status = statuses[currentIndex + 1];

        saveTasks();
        render();

        announce(
            `${task.title} moved from ${statusNames[oldStatus]} to ${statusNames[task.status]}.`
        );

    } else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        const taskIndex = tasks.findIndex(
            task => Number(task.id) === taskId
        );

        if (taskIndex !== -1) {

            const deletedTitle = tasks[taskIndex].title;

            tasks.splice(taskIndex, 1);

            saveTasks();
            render();

            announce(`Task ${deletedTitle} deleted successfully.`);
        }

    }

});


// ==========================================
// 8. EDIT TASK TITLE
// ==========================================

board.addEventListener("dblclick", function(event) {

    const titleElement = event.target.closest(".task-card h3");

    if (!titleElement) return;

    const card = titleElement.closest(".task-card");
    const taskId = Number(card.dataset.id);

    const task = tasks.find(
        task => Number(task.id) === taskId
    );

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

    const oldTitle = task.title;
    task.title = updatedTitle.trim();

    saveTasks();
    render();

    announce(`Task updated from ${oldTitle} to ${task.title}.`);

});


// ==========================================
// 9. DRAG AND DROP
// ==========================================

board.addEventListener("dragstart", function(event) {

    const card = event.target.closest(".task-card");

    if (!card) return;

    event.dataTransfer.setData("text/plain", card.dataset.id);
    event.dataTransfer.effectAllowed = "move";

    card.classList.add("dragging");

});

board.addEventListener("dragover", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) return;

    event.preventDefault();

    event.dataTransfer.dropEffect = "move";

    board.querySelectorAll("[data-status]").forEach(item => {
        item.classList.toggle("drag-over", item === column);
    });

});

board.addEventListener("dragenter", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) return;

    event.preventDefault();

    board.querySelectorAll("[data-status]").forEach(item => {
        item.classList.toggle("drag-over", item === column);
    });

});

board.addEventListener("dragleave", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) return;

    if (
        event.relatedTarget &&
        column.contains(event.relatedTarget)
    ) {
        return;
    }

    column.classList.remove("drag-over");

});

board.addEventListener("drop", function(event) {

    const column = event.target.closest("[data-status]");

    if (!column || !board.contains(column)) return;

    event.preventDefault();

    const taskId = Number(
        event.dataTransfer.getData("text/plain")
    );

    const newStatus = column.dataset.status;

    const task = tasks.find(
        task => Number(task.id) === taskId
    );

    board.querySelectorAll("[data-status]").forEach(item => {
        item.classList.remove("drag-over");
    });

    if (!task || !statuses.includes(newStatus)) return;

    if (task.status === newStatus) {
        announce(
            `Task ${task.title} is already in ${statusNames[newStatus]}.`
        );
        return;
    }

    const oldStatus = task.status;

    task.status = newStatus;

    saveTasks();
    render();

    announce(
        `${task.title} moved from ${statusNames[oldStatus]} to ${statusNames[newStatus]}.`
    );

});

board.addEventListener("dragend", function() {

    board.querySelectorAll(".task-card").forEach(card => {
        card.classList.remove("dragging");
    });

    board.querySelectorAll("[data-status]").forEach(column => {
        column.classList.remove("drag-over");
    });

});


// ==========================================
// 10. IMPORT SAMPLE TASKS
// ==========================================

const sampleTaskNames = {
    1: "Plan weekly tasks",
    2: "Complete assigned tasks",
    3: "Review project progress",
    4: "Organize project files",
    5: "Test application features"
};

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

        let importedCount = 0;
        let updatedCount = 0;

        data.forEach(item => {

            const readableTitle =
                sampleTaskNames[item.id] ||
                item.title.charAt(0).toUpperCase() + item.title.slice(1);

            const existingTask = tasks.find(task =>
                task.apiId === item.id ||
                task.title === item.title
            );

            if (existingTask) {

                if (existingTask.title === item.title) {
                    existingTask.title = readableTitle;
                }

                existingTask.apiId = item.id;
                updatedCount++;

                return;
            }

            tasks.push({
                id: generateTaskId(),
                apiId: item.id,
                title: readableTitle,
                priority: "Low",
                dueDate: null,
                status: "todo"
            });

            importedCount++;

        });

        saveTasks();
        render();

        importStatus.textContent =
            `${importedCount} new sample tasks added to To Do. ${updatedCount} existing tasks checked.`;

        announce("Sample tasks imported successfully into To Do.");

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
// 11. LIVE SEARCH
// ==========================================

searchInput.addEventListener("input", function() {
    render();
});


// ==========================================
// 12. INITIAL RENDER
// ==========================================

render();
