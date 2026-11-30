
const authScreen = document.getElementById("auth-screen");
const workspace = document.getElementById("workspace");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginTab = document.getElementById("show-login");
const signupTab = document.getElementById("show-signup");

const sidebar = document.querySelector(".sidebar");
const menuToggle = document.getElementById("menu-toggle");
const signOutButton = document.getElementById("sign-out-button");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const taskModalTitle = document.getElementById("task-modal-title");
const addTaskButton = document.getElementById("add-task-button");
const closeTaskModalButton = document.getElementById("close-task-modal");
const cancelTaskButton = document.getElementById("cancel-task-button");
const taskIdInput = document.getElementById("task-id");
const taskFormMessage = document.getElementById("task-form-message");

const taskSearchInput = document.getElementById("task-search");
const taskFilterButtons = document.querySelectorAll("[data-task-filter]");

const STORAGE_KEYS = {
    users: "taskflow_users",
    currentUser: "taskflow_current_user",
    tasks: "taskflow_tasks"
};

let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser)) || null;
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];

let activeTaskFilter = "all";
let searchQuery = "";
let selectedTaskId = null;

function saveUsers() {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function saveCurrentUser() {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function showMessage(element, message, type = "error") {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

function clearMessage(element) {
    if (!element) return;

    element.textContent = "";
    element.className = "form-message";
}

function showToast(message, type = "success") {
    const toastContainer = document.getElementById("toast-container");

    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function getCurrentUserTasks() {
    if (!currentUser) return [];

    return tasks.filter(task => task.userId === currentUser.id);
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function formatDateTime(date) {
    return new Date(date).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function getInitials(name) {
    return name
        .split(" ")
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function switchAuthTab(tab) {
    const isLogin = tab === "login";

    loginTab?.classList.toggle("active", isLogin);
    signupTab?.classList.toggle("active", !isLogin);

    if (loginForm) loginForm.hidden = !isLogin;
    if (signupForm) signupForm.hidden = isLogin;

    clearMessage(document.getElementById("login-message"));
    clearMessage(document.getElementById("signup-message"));
}

loginTab?.addEventListener("click", () => {
    switchAuthTab("login");
});

signupTab?.addEventListener("click", () => {
    switchAuthTab("signup");
});

signupForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("signup-username").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm-password").value;
    const message = document.getElementById("signup-message");

    clearMessage(message);

    if (!username || !email || !password || !confirmPassword) {
        showMessage(message, "Please fill in all fields.");
        return;
    }

    if (!isValidEmail(email)) {
        showMessage(message, "Please enter a valid email address.");
        return;
    }

    if (password.length < 6) {
        showMessage(message, "Password must be at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage(message, "Passwords do not match.");
        return;
    }

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        showMessage(message, "An account with this email already exists.");
        return;
    }

    const newUser = {
        id: generateId(),
        username,
        email,
        password,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers();

    signupForm.reset();
    switchAuthTab("login");

    showMessage(
        document.getElementById("login-message"),
        "Account created successfully. You can now log in.",
        "success"
    );
});

function showWorkspace() {
    if (authScreen) authScreen.hidden = true;
    if (workspace) workspace.hidden = false;

    const headerUsername = document.getElementById("header-username");
    const welcomeUsername = document.getElementById("welcome-username");

    if (headerUsername) {
        headerUsername.textContent = currentUser.username;
    }

    if (welcomeUsername) {
        welcomeUsername.textContent = currentUser.username;
    }

    renderTaskList();
}

function showAuthScreen() {
    if (workspace) workspace.hidden = true;
    if (authScreen) authScreen.hidden = false;

    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.currentUser);

    switchAuthTab("login");
}

loginForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const message = document.getElementById("login-message");

    clearMessage(message);

    const user = users.find(
        item => item.email === email && item.password === password
    );

    if (!user) {
        showMessage(message, "Invalid email or password.");
        return;
    }

    currentUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
    };

    saveCurrentUser();
    loginForm.reset();

    showWorkspace();
    navigateToPage("dashboard-page");

    showToast(`Welcome back, ${currentUser.username}!`);
});

function logout() {
    showAuthScreen();
    showToast("You have been logged out.");
}

signOutButton?.addEventListener("click", logout);

function restoreSession() {
    if (currentUser) {
        showWorkspace();
        navigateToPage("dashboard-page");
    } else {
        showAuthScreen();
    }
}

function navigateToPage(pageId) {
    const pages = document.querySelectorAll(".page");
    const navLinks = document.querySelectorAll(".sidebar-nav a[data-page]");

    pages.forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    if (pageId === "tasks-page") {
        renderTaskList();
    }

    if (window.innerWidth <= 768) {
        sidebar?.classList.remove("open");
    }
}

document.querySelectorAll(".sidebar-nav a[data-page]").forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        navigateToPage(this.dataset.page);
    });
});

function toggleSidebar() {
    sidebar?.classList.toggle("open");
}

menuToggle?.addEventListener("click", function (event) {
    event.stopPropagation();
    toggleSidebar();
});

document.addEventListener("click", function (event) {
    if (
        window.innerWidth <= 768 &&
        sidebar &&
        menuToggle &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        sidebar.classList.remove("open");
    }
});

window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
        sidebar?.classList.remove("open");
    }
});

// Task modal

function openTaskModal() {
    if (!taskModal) return;

    taskForm?.reset();

    selectedTaskId = null;

    if (taskIdInput) {
        taskIdInput.value = "";
    }

    if (taskModalTitle) {
        taskModalTitle.textContent = "Add New Task";
    }

    clearMessage(taskFormMessage);
    setMinimumTaskDate();

    taskModal.hidden = false;
}

function closeTaskModal() {
    if (!taskModal) return;

    taskModal.hidden = true;
    taskForm?.reset();

    selectedTaskId = null;

    if (taskIdInput) {
        taskIdInput.value = "";
    }

    clearMessage(taskFormMessage);
}

function setMinimumTaskDate() {
    const startTimeInput = document.getElementById("task-start-time");

    if (!startTimeInput) return;

    const now = new Date();
    const localDateTime = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    startTimeInput.min = localDateTime;
}

addTaskButton?.addEventListener("click", openTaskModal);

closeTaskModalButton?.addEventListener("click", closeTaskModal);

cancelTaskButton?.addEventListener("click", closeTaskModal);

// Create and edit tasks

function editTask(taskId) {
    const task = tasks.find(
        item => item.id === taskId && item.userId === currentUser?.id
    );

    if (!task) return;

    selectedTaskId = task.id;

    taskForm?.reset();

    if (taskIdInput) {
        taskIdInput.value = task.id;
    }

    document.getElementById("task-title").value = task.title;
    document.getElementById("task-description").value = task.description || "";

    const startTimeInput = document.getElementById("task-start-time");

    if (startTimeInput) {
        const localDateTime = new Date(
            new Date(task.startTime).getTime() -
            new Date(task.startTime).getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        startTimeInput.value = localDateTime;
    }

    if (taskModalTitle) {
        taskModalTitle.textContent = "Edit Task";
    }

    clearMessage(taskFormMessage);
    setMinimumTaskDate();

    if (startTimeInput) {
        startTimeInput.min = "";
    }

    taskModal.hidden = false;
}

taskForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    clearMessage(taskFormMessage);

    if (!currentUser) {
        showMessage(taskFormMessage, "Please log in before creating a task.");
        return;
    }

    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-description").value.trim();
    const startTime = document.getElementById("task-start-time").value;

    if (!title) {
        showMessage(taskFormMessage, "Please enter a task title.");
        return;
    }

    if (!startTime) {
        showMessage(taskFormMessage, "Please select a scheduled date and time.");
        return;
    }

    const scheduledDate = new Date(startTime);

    if (Number.isNaN(scheduledDate.getTime())) {
        showMessage(taskFormMessage, "Please enter a valid date and time.");
        return;
    }

    if (scheduledDate.getTime() <= Date.now()) {
        showMessage(taskFormMessage, "Please select a future date and time.");
        return;
    }

    if (selectedTaskId) {
        const task = tasks.find(
            item => item.id === selectedTaskId && item.userId === currentUser.id
        );

        if (!task) {
            showMessage(taskFormMessage, "Task could not be found.");
            return;
        }

        task.title = title;
        task.description = description;
        task.startTime = scheduledDate.toISOString();
        task.updatedAt = new Date().toISOString();

        saveTasks();
        renderTaskList();
        closeTaskModal();

        showToast("Task updated successfully.");
        return;
    }

    const newTask = {
        id: generateId(),
        userId: currentUser.id,
        title,
        description,
        startTime: scheduledDate.toISOString(),
        status: "scheduled",
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();

    renderTaskList();
    closeTaskModal();

    showToast("Task created successfully.");
});

// Task search and filters

taskSearchInput?.addEventListener("input", function () {
    searchQuery = this.value.trim().toLowerCase();
    renderTaskList();
});

taskFilterButtons.forEach(button => {
    button.addEventListener("click", function () {
        activeTaskFilter = this.dataset.taskFilter;

        taskFilterButtons.forEach(filterButton => {
            filterButton.classList.toggle(
                "active",
                filterButton.dataset.taskFilter === activeTaskFilter
            );
        });

        renderTaskList();
    });
});

// Task status updates

function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(
        item => item.id === taskId && item.userId === currentUser?.id
    );

    if (!task) return;

    task.status = newStatus;
    task.updatedAt = new Date().toISOString();

    saveTasks();
    renderTaskList();

    showToast(`Task marked as ${getTaskStatusLabel(newStatus)}.`);
}

function createStatusButton(task) {
    const button = document.createElement("button");
    button.type = "button";

    if (task.status === "scheduled") {
        button.className = "task-complete-button";
        button.textContent = "Start Task";

        button.addEventListener("click", () => {
            updateTaskStatus(task.id, "progress");
        });
    } else if (task.status === "progress") {
        button.className = "task-complete-button";
        button.textContent = "Mark Complete";

        button.addEventListener("click", () => {
            updateTaskStatus(task.id, "completed");
        });
    } else {
        button.className = "task-edit-button";
        button.textContent = "Reopen Task";

        button.addEventListener("click", () => {
            updateTaskStatus(task.id, "scheduled");
        });
    }

    return button;
}

// Render tasks

function renderTaskList() {
    const taskList = document.getElementById("all-task-list");
    const taskSummary = document.getElementById("task-list-summary");

    if (!taskList) return;

    taskList.replaceChildren();

    const userTasks = getCurrentUserTasks();

    updateTaskFilterCounts(userTasks);

    const filteredTasks = userTasks.filter(task => {
        const matchesFilter =
            activeTaskFilter === "all" ||
            task.status === activeTaskFilter;

        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery) ||
            (task.description || "").toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;
    });

    if (taskSummary) {
        taskSummary.textContent = `${filteredTasks.length} ${
            filteredTasks.length === 1 ? "task" : "tasks"
        }`;
    }

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "task-empty";

        if (userTasks.length === 0) {
            emptyMessage.textContent =
                "No tasks yet. Create your first task to get started.";
        } else {
            emptyMessage.textContent =
                "No tasks found. Try another search or filter.";
        }

        taskList.appendChild(emptyMessage);
        return;
    }

    filteredTasks.sort(
        (a, b) => new Date(a.startTime) - new Date(b.startTime)
    );

    filteredTasks.forEach(task => {
        const card = document.createElement("article");
        card.className = "task-card";

        const content = document.createElement("div");
        content.className = "task-card-content";

        const title = document.createElement("h3");
        title.className = "task-card-title";
        title.textContent = task.title;

        const description = document.createElement("p");
        description.className = "task-card-description";
        description.textContent = task.description || "No description provided.";

        const footer = document.createElement("div");
        footer.className = "task-card-footer";

        const date = document.createElement("span");
        date.className = "task-card-date";
        date.textContent = formatDateTime(task.startTime);

        const status = document.createElement("span");
        status.className = `task-status ${task.status}`;
        status.textContent = getTaskStatusLabel(task.status);

        const actions = document.createElement("div");
        actions.className = "task-card-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "task-edit-button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const statusButton = createStatusButton(task);

        actions.append(editButton, statusButton);

        content.append(title, description);
        footer.append(date, status);
        card.append(content, footer, actions);

        taskList.appendChild(card);
    });
}

function updateTaskFilterCounts(userTasks) {
    const counts = {
        all: userTasks.length,
        scheduled: userTasks.filter(task => task.status === "scheduled").length,
        progress: userTasks.filter(task => task.status === "progress").length,
        completed: userTasks.filter(task => task.status === "completed").length
    };

    const countElements = {
        all: document.getElementById("all-task-count"),
        scheduled: document.getElementById("scheduled-tab-count"),
        progress: document.getElementById("progress-tab-count"),
        completed: document.getElementById("completed-tab-count")
    };

    Object.keys(counts).forEach(status => {
        if (countElements[status]) {
            countElements[status].textContent = counts[status];
        }
    });
}

function getTaskStatusLabel(status) {
    const labels = {
        scheduled: "Scheduled",
        progress: "In Progress",
        completed: "Completed"
    };

    return labels[status] || "Scheduled";
}

document.addEventListener("DOMContentLoaded", function () {
    switchAuthTab("login");
    restoreSession();
});
