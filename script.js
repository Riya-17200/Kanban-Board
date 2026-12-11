
// ==========================================
// 1. TASKS ARRAY (Single Source of Truth)
// ==========================================

const tasks = [
    {
        id: 1,
        title: "Design homepage",
        priority: "High",
        status: "todo"
    },
    {
        id: 2,
        title: "Create login page",
        priority: "Medium",
        status: "doing"
    },
    {
        id: 3,
        title: "Fix navigation",
        priority: "Low",
        status: "done"
    }
];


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

const statuses = ["todo", "doing", "done"];


// ==========================================
// 3. RENDER FUNCTION
// ==========================================

function render() {

    // Clear previous cards
    todoList.innerHTML = "";
    doingList.innerHTML = "";
    doneList.innerHTML = "";

    // Display tasks
    tasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        // Store task ID in card
        card.dataset.id = task.id;

        // Task title
        const title = document.createElement("h3");
        title.textContent = task.title;

        // Task priority
        const priority = document.createElement("span");
        priority.textContent = task.priority;
        priority.className = "priority-" + task.priority.toLowerCase();

        // Action buttons container
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        // Move Left button
        if (currentIndex > 0) {

            const leftButton = document.createElement("button");

            leftButton.textContent = "← Move Left";
            leftButton.type = "button";
            leftButton.dataset.action = "left";
            leftButton.dataset.id = task.id;

            actions.appendChild(leftButton);
        }

        // Move Right button
        if (currentIndex < statuses.length - 1) {

            const rightButton = document.createElement("button");

            rightButton.textContent = "Move Right →";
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
        }

        else if (task.status === "doing") {
            doingList.appendChild(card);
        }

        else if (task.status === "done") {
            doneList.appendChild(card);
        }

    });


    // ==========================================
    // 4. UPDATE COLUMN COUNTS
    // ==========================================

    document.getElementById("todo-count").textContent =
        tasks.filter(task => task.status === "todo").length;

    document.getElementById("doing-count").textContent =
        tasks.filter(task => task.status === "doing").length;

    document.getElementById("done-count").textContent =
        tasks.filter(task => task.status === "done").length;

}


// ==========================================
// 5. ADD NEW TASK
// ==========================================

form.addEventListener("submit", function(event) {

    // Prevent page reload
    event.preventDefault();

    // Get input values
    const title = titleInput.value.trim();
    const priority = priorityInput.value;

    // Reject empty titles
    if (title === "") {

        alert("Please enter a task name!");
        return;

    }

    // Create new task
    const newTask = {

        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo"

    };

    // Add task to array
    tasks.push(newTask);

    // Refresh board
    render();

    // Clear form
    form.reset();

});


// ==========================================
// 6. EVENT DELEGATION (MOVE & DELETE)
// ==========================================

board.addEventListener("click", function(event) {

    // Find clicked button
    const button = event.target.closest("button");

    // Ignore clicks outside buttons
    if (!button || !board.contains(button)) {
        return;
    }

    // Get task ID and action
    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    // Find selected task
    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    // Find current column position
    const currentIndex = statuses.indexOf(task.status);


    // Move task left
    if (action === "left" && currentIndex > 0) {

        task.status = statuses[currentIndex - 1];

    }

    // Move task right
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
            tasks.splice(taskIndex, 1);
        }

    }

    else {
        return;
    }

    // Refresh board
    render();

});


// ==========================================
// 7. EDIT TASK TITLE ON DOUBLE CLICK
// ==========================================

board.addEventListener("dblclick", function(event) {

    // Find clicked task title
    const titleElement = event.target.closest(".task-card h3");

    if (!titleElement) {
        return;
    }

    // Find task card
    const card = titleElement.closest(".task-card");

    // Get task ID
    const taskId = Number(card.dataset.id);

    // Find task in array
    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    // Ask for updated title
    const updatedTitle = prompt(
        "Enter the updated task title:",
        task.title
    );

    // Cancel editing
    if (updatedTitle === null) {
        return;
    }

    // Reject empty titles
    if (updatedTitle.trim() === "") {

        alert("Task title cannot be empty!");
        return;

    }

    // Update task title
    task.title = updatedTitle.trim();

    // Refresh board
    render();

});


// ==========================================
// 8. INITIAL RENDER
// ==========================================

render();
