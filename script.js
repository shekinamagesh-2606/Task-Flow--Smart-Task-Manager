let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
let editingTaskId = null;

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

function openModal() {
    editingTaskId = null;
    taskForm.reset();
    document.getElementById("modalTitle").textContent = "Add New Task";
    taskModal.classList.add("show");
}

function closeModal() {
    taskModal.classList.remove("show");
}

document.getElementById("openTaskForm")?.addEventListener("click", openModal);
document.getElementById("openTaskForm2")?.addEventListener("click", openModal);
document.getElementById("closeModal")?.addEventListener("click", closeModal);

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const date = document.getElementById("taskDate").value;
    const priority = document.getElementById("taskPriority").value;
    const status = document.getElementById("taskStatus").value;

    if (!title) return;

    if (editingTaskId !== null) {
        tasks = tasks.map(task => task.id === editingTaskId
            ? { ...task, title, description, date, priority, status }
            : task
        );
    } else {
        tasks.push({
            id: Date.now(),
            title,
            description,
            date,
            priority,
            status
        });
    }

    saveTasks();
    closeModal();
    renderTasks();
});

function editTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    editingTaskId = id;

    document.getElementById("modalTitle").textContent = "Edit Task";
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskDescription").value = task.description;
    document.getElementById("taskDate").value = task.date;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskStatus").value = task.status;

    taskModal.classList.add("show");
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function updateStatus(id, status) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, status } : task
    );

    saveTasks();
    renderTasks();
}

function createTaskHTML(task) {
    return `
        <div class="task-item">
            <div class="task-info">
                <h4>${escapeHTML(task.title)}</h4>
                <p>${escapeHTML(task.description || "No description")} · ${task.date || "No due date"}</p>
                <span class="status">${task.status} · ${task.priority} Priority</span>
            </div>

            <div class="task-actions">
                <button onclick="editTask(${task.id})">Edit</button>
                <button onclick="deleteTask(${task.id})">Delete</button>
                <select aria-label="Change task status" onchange="updateStatus(${task.id}, this.value)">
                    <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
                </select>
            </div>
        </div>
    `;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderTasks() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;
    const priorityFilter = document.getElementById("priorityFilter").value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search);
        const matchesStatus = statusFilter === "all" || task.status === statusFilter;
        const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;
    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;

    document.getElementById("allTasks").innerHTML = filteredTasks.length
        ? filteredTasks.map(createTaskHTML).join("")
        : '<p class="empty-message">No tasks found. Add your first task!</p>';

    document.getElementById("dashboardTasks").innerHTML = tasks.length
        ? tasks.slice(-5).reverse().map(createTaskHTML).join("")
        : '<p class="empty-message">No tasks yet. Click Add New Task to get started.</p>';

    document.getElementById("calendarTasks").innerHTML = tasks.length
        ? [...tasks].sort((a, b) => (a.date || "").localeCompare(b.date || "")).map(createTaskHTML).join("")
        : '<p class="empty-message">No upcoming tasks.</p>';
}

document.getElementById("searchInput").addEventListener("input", renderTasks);
document.getElementById("statusFilter").addEventListener("change", renderTasks);
document.getElementById("priorityFilter").addEventListener("change", renderTasks);

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", function(event) {
        event.preventDefault();

        const pageName = this.dataset.page;

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active-page");
        });

        document.getElementById(pageName).classList.add("active-page");

        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.remove("active");
        });

        const activeLink = document.querySelector(
            `.nav-link[data-page="${pageName}"]`
        );

        if (activeLink) activeLink.classList.add("active");
    });
});

renderTasks();