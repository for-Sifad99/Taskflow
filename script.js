
const STORAGE_KEYS = {
    users: "taskflow_users",
    currentUser: "taskflow_current_user",
    tasks: "taskflow_tasks"
};

// Load saved data
function readStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error(`Storage error (${key}):`, error);
        return fallback;
    }
}

let users = readStorage(STORAGE_KEYS.users, []);
let currentUser = readStorage(STORAGE_KEYS.currentUser, null);
let tasks = readStorage(STORAGE_KEYS.tasks, []);

if (!Array.isArray(users)) users = [];
if (!Array.isArray(tasks)) tasks = [];

let activeTaskFilter = "all";
let searchQuery = "";
let selectedTaskId = null;
let selectedDeleteTaskId = null;
let taskModalPreviousFocus = null;
let deleteModalPreviousFocus = null;

// Main elements
const authScreen = document.getElementById("auth-screen");
const workspace = document.getElementById("workspace");

const showLoginButton = document.getElementById("show-login");
const showSignupButton = document.getElementById("show-signup");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");

const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");

const signupUsernameInput = document.getElementById("signup-username");
const signupEmailInput = document.getElementById("signup-email");
const signupPasswordInput = document.getElementById("signup-password");
const signupConfirmPasswordInput = document.getElementById(
    "signup-confirm-password"
);

const signOutButton = document.getElementById("sign-out-button");
const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.querySelector(".sidebar");

const headerUsername = document.getElementById("header-username");
const welcomeUsername = document.getElementById("welcome-username");
const sidebarUsername = document.getElementById("sidebar-username");
const sidebarUserAvatar = document.getElementById("sidebar-user-avatar");
const headerAvatar = document.getElementById("header-avatar");
const headerPageTitle = document.getElementById("header-page-title");

// Task elements
const taskModal = document.getElementById("task-modal");
const taskModalTitle = document.getElementById("task-modal-title");
const closeTaskModalButton = document.getElementById("close-task-modal");
const taskForm = document.getElementById("task-form");

const taskIdInput = document.getElementById("task-id");
const taskTitleInput = document.getElementById("task-title");
const taskDescriptionInput = document.getElementById("task-description");
const taskStartTimeInput = document.getElementById("task-start-time");

const taskFormMessage = document.getElementById("task-form-message");
const cancelTaskButton = document.getElementById("cancel-task-button");
const saveTaskButton = document.getElementById("save-task-button");
const addTaskButton = document.getElementById("add-task-button");

const deleteModal = document.getElementById("delete-modal");
const closeDeleteModalButton = document.getElementById("close-delete-modal");
const cancelDeleteButton = document.getElementById("cancel-delete-button");
const confirmDeleteButton = document.getElementById("confirm-delete-button");

const taskSearchInput = document.getElementById("task-search");
const allTaskList = document.getElementById("all-task-list");
const upcomingTaskList = document.getElementById("upcoming-task-list");
const recentTaskList = document.getElementById("recent-task-list");

const toastContainer = document.getElementById("toast-container");

// Account elements
const accountForm = document.getElementById("account-form");
const accountUsernameInput = document.getElementById("account-username");
const accountEmailInput = document.getElementById("account-email");
const accountMessage = document.getElementById("account-message");

// Save data
function saveUsers() {
    try {
        localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
        return true;
    } catch (error) {
        console.error("Could not save users:", error);
        showToast("Could not save account information.", "error");
        return false;
    }
}

function saveCurrentUser() {
    try {
        if (currentUser) {
            localStorage.setItem(
                STORAGE_KEYS.currentUser,
                JSON.stringify(currentUser)
            );
        } else {
            localStorage.removeItem(STORAGE_KEYS.currentUser);
        }

        return true;
    } catch (error) {
        console.error("Could not save session:", error);
        showToast("Could not save your session.", "error");
        return false;
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Could not save tasks:", error);
        showToast("Could not save tasks. Storage may be full.", "error");
        return false;
    }
}

// Common helpers
function generateId() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getInitials(name = "") {
    return name.trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join("");
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function toLocalDateTimeValue(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());

    return date.toISOString().slice(0, 16);
}

function showMessage(element, message, type = "error") {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

function showToast(message, type = "success") {
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    window.setTimeout(() => {
        toast.remove();
    }, 3000);
}

function getCurrentUserTasks() {
    if (!currentUser) return [];

    return tasks.filter(task => task.userId === currentUser.id);
}

function getTaskStatus(task) {
    const validStatuses = ["scheduled", "progress", "completed"];

    return validStatuses.includes(task.status)
        ? task.status
        : "scheduled";
}

function isValidTask(task) {
    return (
        task &&
        typeof task.id === "string" &&
        typeof task.userId === "string" &&
        typeof task.title === "string" &&
        typeof task.startTime === "string"
    );
}

// Authentication
function switchAuthTab(tab) {
    if (!loginForm || !signupForm) return;

    const showLogin = tab === "login";

    loginForm.hidden = !showLogin;
    signupForm.hidden = showLogin;

    showLoginButton?.classList.toggle("active", showLogin);
    showSignupButton?.classList.toggle("active", !showLogin);

    showLoginButton?.setAttribute("aria-selected", String(showLogin));
    showSignupButton?.setAttribute("aria-selected", String(!showLogin));

    showMessage(loginMessage, "");
    showMessage(signupMessage, "");
}

function showAuthScreen() {
    if (authScreen) authScreen.hidden = false;
    if (workspace) workspace.hidden = true;

    sidebar?.classList.remove("open");
}

function showWorkspace() {
    if (authScreen) authScreen.hidden = true;
    if (workspace) workspace.hidden = false;

    updateUserInterface();
    renderTasks();
    updateDashboard();
    showPage("dashboard-page");
}

function handleSignup(event) {
    event.preventDefault();

    const username = signupUsernameInput.value.trim();
    const email = signupEmailInput.value.trim().toLowerCase();
    const password = signupPasswordInput.value;
    const confirmPassword = signupConfirmPasswordInput.value;

    if (!username || !email || !password || !confirmPassword) {
        showMessage(signupMessage, "Please fill in all fields.");
        return;
    }

    if (!isValidEmail(email)) {
        showMessage(signupMessage, "Please enter a valid email address.");
        return;
    }

    if (password.length < 6) {
        showMessage(signupMessage, "Password must be at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage(signupMessage, "Passwords do not match.");
        return;
    }

    if (users.some(user => user.email.toLowerCase() === email)) {
        showMessage(signupMessage, "An account with this email already exists.");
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

    if (!saveUsers()) {
        users = users.filter(user => user.id !== newUser.id);
        return;
    }

    currentUser = newUser;

    if (!saveCurrentUser()) {
        currentUser = null;
        users = users.filter(user => user.id !== newUser.id);
        saveUsers();
        return;
    }

    signupForm.reset();
    showWorkspace();
    showToast("Account created successfully.");
}

function handleLogin(event) {
    event.preventDefault();

    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;

    if (!email || !password) {
        showMessage(loginMessage, "Please enter your email and password.");
        return;
    }

    const user = users.find(item =>
        item.email.toLowerCase() === email &&
        item.password === password
    );

    if (!user) {
        showMessage(loginMessage, "Invalid email or password.");
        return;
    }

    currentUser = user;

    if (!saveCurrentUser()) {
        currentUser = null;
        return;
    }

    loginForm.reset();
    showWorkspace();
    showToast("Welcome back!");
}

function handleLogout() {
    currentUser = null;
    saveCurrentUser();

    closeTaskModal();
    closeDeleteModal();

    showAuthScreen();
    switchAuthTab("login");

    showToast("You have been signed out.");
}

// User information
function updateUserInterface() {
    if (!currentUser) return;

    const username = currentUser.username;
    const initials = getInitials(username);

    if (headerUsername) headerUsername.textContent = username;
    if (welcomeUsername) welcomeUsername.textContent = username;
    if (sidebarUsername) sidebarUsername.textContent = username;

    if (sidebarUserAvatar) sidebarUserAvatar.textContent = initials;
    if (headerAvatar) headerAvatar.textContent = initials;

    const accountDisplayName = document.getElementById("account-display-name");
    const accountDisplayEmail = document.getElementById("account-display-email");
    const accountAvatar = document.getElementById("account-avatar");
    const accountCreatedDate = document.getElementById("account-created-date");
    const accountTotalTasks = document.getElementById("account-total-tasks");

    if (accountUsernameInput) accountUsernameInput.value = username;
    if (accountEmailInput) accountEmailInput.value = currentUser.email;

    if (accountDisplayName) accountDisplayName.textContent = username;
    if (accountDisplayEmail) accountDisplayEmail.textContent = currentUser.email;
    if (accountAvatar) accountAvatar.textContent = initials;

    if (accountCreatedDate && currentUser.createdAt) {
        accountCreatedDate.textContent = new Date(
            currentUser.createdAt
        ).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    }

    if (accountTotalTasks) {
        accountTotalTasks.textContent = getCurrentUserTasks().length;
    }
}

// Page navigation
function showPage(pageId) {
    const targetPage = document.getElementById(pageId);

    if (!targetPage || !targetPage.classList.contains("page")) return;

    document.querySelectorAll(".page").forEach(page => {
        page.hidden = page.id !== pageId;
    });

    document.querySelectorAll("[data-page]").forEach(link => {
        const isActive = link.dataset.page === pageId;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    const pageTitles = {
        "dashboard-page": "Dashboard",
        "tasks-page": "My Tasks",
        "account-page": "Account"
    };

    if (headerPageTitle) {
        headerPageTitle.textContent = pageTitles[pageId] || "TaskFlow";
    }

    sidebar?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
}

// Task modal
function setMinimumTaskDate() {
    if (!taskStartTimeInput) return;

    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    taskStartTimeInput.min = now.toISOString().slice(0, 16);
}

function openTaskModal() {
    if (!taskModal || !taskForm) return;

    taskModalPreviousFocus = document.activeElement;

    selectedTaskId = null;
    taskForm.reset();

    if (taskIdInput) taskIdInput.value = "";
    if (taskModalTitle) taskModalTitle.textContent = "Create New Task";
    if (saveTaskButton) saveTaskButton.textContent = "Create Task";

    showMessage(taskFormMessage, "");
    setMinimumTaskDate();

    taskModal.hidden = false;
    taskTitleInput?.focus();
}

function closeTaskModal() {
    if (!taskModal) return;

    taskModal.hidden = true;
    selectedTaskId = null;

    taskForm?.reset();
    showMessage(taskFormMessage, "");

    if (taskModalPreviousFocus?.isConnected) {
        taskModalPreviousFocus.focus();
    }

    taskModalPreviousFocus = null;
}

function editTask(taskId) {
    const task = tasks.find(item =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task || !taskModal || !taskForm) return;

    taskModalPreviousFocus = document.activeElement;
    selectedTaskId = taskId;

    if (taskIdInput) taskIdInput.value = task.id;
    if (taskTitleInput) taskTitleInput.value = task.title;
    if (taskDescriptionInput) {
        taskDescriptionInput.value = task.description || "";
    }

    if (taskStartTimeInput) {
        taskStartTimeInput.value = toLocalDateTimeValue(task.startTime);
        taskStartTimeInput.removeAttribute("min");
    }

    if (taskModalTitle) taskModalTitle.textContent = "Edit Task";
    if (saveTaskButton) saveTaskButton.textContent = "Save Changes";

    showMessage(taskFormMessage, "");

    taskModal.hidden = false;
    taskTitleInput?.focus();
}

// Task deletion
function openDeleteModal(taskId) {
    const task = tasks.find(item =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task || !deleteModal) return;

    deleteModalPreviousFocus = document.activeElement;
    selectedDeleteTaskId = taskId;

    deleteModal.hidden = false;
    confirmDeleteButton?.focus();
}

function closeDeleteModal() {
    if (!deleteModal) return;

    deleteModal.hidden = true;
    selectedDeleteTaskId = null;

    if (deleteModalPreviousFocus?.isConnected) {
        deleteModalPreviousFocus.focus();
    }

    deleteModalPreviousFocus = null;
}

function deleteSelectedTask() {
    if (!selectedDeleteTaskId || !currentUser) return;

    const taskExists = tasks.some(task =>
        task.id === selectedDeleteTaskId &&
        task.userId === currentUser.id
    );

    if (!taskExists) {
        closeDeleteModal();
        return;
    }

    const previousTasks = tasks;

    tasks = tasks.filter(task =>
        !(task.id === selectedDeleteTaskId && task.userId === currentUser.id)
    );

    if (!saveTasks()) {
        tasks = previousTasks;
        return;
    }

    closeDeleteModal();
    refreshApplication();

    showToast("Task deleted successfully.");
}

// Task status
function getStatusLabel(status) {
    const labels = {
        scheduled: "Scheduled",
        progress: "In Progress",
        completed: "Completed"
    };

    return labels[status] || "Scheduled";
}

function getNextStatus(status) {
    if (status === "scheduled") return "progress";
    if (status === "progress") return "completed";

    return "scheduled";
}

function getStatusButtonText(status) {
    if (status === "scheduled") return "Start Task";
    if (status === "progress") return "Mark Complete";

    return "Reopen";
}

function updateTaskStatus(taskId) {
    const task = tasks.find(item =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task) return;

    const previousStatus = task.status;
    const previousCompletedAt = task.completedAt;

    const nextStatus = getNextStatus(getTaskStatus(task));

    task.status = nextStatus;

    if (nextStatus === "completed") {
        task.completedAt = new Date().toISOString();
    } else {
        delete task.completedAt;
    }

    if (!saveTasks()) {
        task.status = previousStatus;

        if (previousCompletedAt) {
            task.completedAt = previousCompletedAt;
        } else {
            delete task.completedAt;
        }

        return;
    }

    refreshApplication();
    showToast("Task status updated.");
}

// Task cards
function createTaskCard(task) {
    const card = document.createElement("article");
    card.className = "task-card";

    const status = getTaskStatus(task);

    const details = document.createElement("div");
    details.className = "task-card-content";

    const title = document.createElement("h3");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.textContent = task.description || "No description added.";

    const date = document.createElement("span");
    date.className = "task-date";
    date.textContent = `Scheduled: ${formatDate(task.startTime)}`;

    const statusLabel = document.createElement("span");
    statusLabel.className = `task-status ${status}`;
    statusLabel.textContent = getStatusLabel(status);

    details.append(title, description, date, statusLabel);

    if (status === "completed" && task.completedAt) {
        const completedDate = document.createElement("span");
        completedDate.className = "task-completed-date";
        completedDate.textContent = `Completed: ${formatDate(task.completedAt)}`;

        details.appendChild(completedDate);
    }

    const actions = document.createElement("div");
    actions.className = "task-card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "task-edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTask(task.id));

    const statusButton = document.createElement("button");
    statusButton.type = "button";
    statusButton.className = "task-status-button";
    statusButton.textContent = getStatusButtonText(status);
    statusButton.addEventListener("click", () => updateTaskStatus(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "task-delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => openDeleteModal(task.id));

    actions.append(editButton, statusButton, deleteButton);
    card.append(details, actions);

    return card;
}

// Task filtering and rendering
function getFilteredTasks() {
    let filteredTasks = getCurrentUserTasks();

    if (activeTaskFilter !== "all") {
        filteredTasks = filteredTasks.filter(task =>
            getTaskStatus(task) === activeTaskFilter
        );
    }

    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task => {
            const title = task.title.toLowerCase();
            const description = (task.description || "").toLowerCase();

            return title.includes(searchQuery) ||
                description.includes(searchQuery);
        });
    }

    return filteredTasks.sort((a, b) =>
        new Date(a.startTime) - new Date(b.startTime)
    );
}

function renderTaskList(container, taskItems, emptyMessage) {
    if (!container) return;

    container.replaceChildren();

    if (taskItems.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const message = document.createElement("p");
        message.textContent = emptyMessage;

        empty.appendChild(message);
        container.appendChild(empty);

        return;
    }

    taskItems.forEach(task => {
        container.appendChild(createTaskCard(task));
    });
}

function renderTasks() {
    const userTasks = getCurrentUserTasks();
    const filteredTasks = getFilteredTasks();

    renderTaskList(allTaskList, filteredTasks, "No tasks found.");

    const upcomingTasks = userTasks
        .filter(task => getTaskStatus(task) === "scheduled")
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
        .slice(0, 4);

    const recentTasks = [...userTasks]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 4);

    renderTaskList(upcomingTaskList, upcomingTasks, "No upcoming tasks.");
    renderTaskList(recentTaskList, recentTasks, "No recent tasks.");

    updateTaskCounts(userTasks);
}

// Dashboard statistics
function updateTaskCounts(userTasks = getCurrentUserTasks()) {
    const scheduledCount = userTasks.filter(task =>
        getTaskStatus(task) === "scheduled"
    ).length;

    const progressCount = userTasks.filter(task =>
        getTaskStatus(task) === "progress"
    ).length;

    const completedCount = userTasks.filter(task =>
        getTaskStatus(task) === "completed"
    ).length;

    const allCount = userTasks.length;

    const elements = {
        scheduled: document.getElementById("scheduled-count"),
        progress: document.getElementById("progress-count"),
        completed: document.getElementById("completed-count"),
        allTab: document.getElementById("all-task-count"),
        scheduledTab: document.getElementById("scheduled-tab-count"),
        progressTab: document.getElementById("progress-tab-count"),
        completedTab: document.getElementById("completed-tab-count"),
        summary: document.getElementById("task-list-summary")
    };

    if (elements.scheduled) elements.scheduled.textContent = scheduledCount;
    if (elements.progress) elements.progress.textContent = progressCount;
    if (elements.completed) elements.completed.textContent = completedCount;

    if (elements.allTab) elements.allTab.textContent = allCount;
    if (elements.scheduledTab) elements.scheduledTab.textContent = scheduledCount;
    if (elements.progressTab) elements.progressTab.textContent = progressCount;
    if (elements.completedTab) elements.completedTab.textContent = completedCount;

    if (elements.summary) {
        elements.summary.textContent = `${getFilteredTasks().length} tasks`;
    }

    const accountTotalTasks = document.getElementById("account-total-tasks");

    if (accountTotalTasks) {
        accountTotalTasks.textContent = allCount;
    }
}

function updateCompletionOverview(userTasks) {
    const total = userTasks.length;

    const completed = userTasks.filter(task =>
        getTaskStatus(task) === "completed"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const description = document.getElementById(
        "completion-overview-description"
    );

    const percentageText = document.getElementById(
        "completion-overview-percentage"
    );

    const progressBar = document.getElementById(
        "completion-overview-bar"
    );

    if (description) {
        description.textContent = `${completed} of ${total} tasks completed`;
    }

    if (percentageText) {
        percentageText.textContent = `${percentage}%`;
    }

    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
}

function updateDashboard() {
    const dateElement = document.getElementById("current-date");
    const userTasks = getCurrentUserTasks();

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    }

    updateTaskCounts(userTasks);
    updateCompletionOverview(userTasks);
}

// Create and edit tasks
function handleTaskFormSubmit(event) {
    event.preventDefault();

    if (!currentUser) return;

    const title = taskTitleInput.value.trim();
    const description = taskDescriptionInput.value.trim();
    const startTime = taskStartTimeInput.value;

    if (!title || !startTime) {
        showMessage(taskFormMessage, "Please complete all required fields.");
        return;
    }

    const selectedDate = new Date(startTime);

    if (Number.isNaN(selectedDate.getTime())) {
        showMessage(taskFormMessage, "Please enter a valid date and time.");
        return;
    }

    const existingTask = selectedTaskId
        ? tasks.find(task =>
            task.id === selectedTaskId &&
            task.userId === currentUser.id
        )
        : null;

    if (selectedTaskId && !existingTask) {
        showMessage(taskFormMessage, "Task could not be found.");
        return;
    }

    // Keep an unchanged past date when editing an older task.
    const dateChanged = existingTask
        ? selectedDate.getTime() !== new Date(existingTask.startTime).getTime()
        : true;

    if (dateChanged && selectedDate <= new Date()) {
        showMessage(taskFormMessage, "Please choose a future date and time.");
        return;
    }

    if (existingTask) {
        const previousTask = { ...existingTask };

        existingTask.title = title;
        existingTask.description = description;
        existingTask.startTime = selectedDate.toISOString();
        existingTask.updatedAt = new Date().toISOString();

        if (!saveTasks()) {
            Object.assign(existingTask, previousTask);
            return;
        }

        closeTaskModal();
        refreshApplication();

        showToast("Task updated successfully.");
        return;
    }

    const newTask = {
        id: generateId(),
        userId: currentUser.id,
        title,
        description,
        startTime: selectedDate.toISOString(),
        status: "scheduled",
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    if (!saveTasks()) {
        tasks = tasks.filter(task => task.id !== newTask.id);
        return;
    }

    closeTaskModal();
    refreshApplication();

    showToast("Task created successfully.");
}

// Account settings
function handleAccountUpdate(event) {
    event.preventDefault();

    if (!currentUser) return;

    const username = accountUsernameInput.value.trim();
    const email = accountEmailInput.value.trim().toLowerCase();

    if (!username || !email) {
        showMessage(accountMessage, "Please fill in both fields.");
        return;
    }

    if (!isValidEmail(email)) {
        showMessage(accountMessage, "Please enter a valid email address.");
        return;
    }

    const emailAlreadyUsed = users.some(user =>
        user.email.toLowerCase() === email &&
        user.id !== currentUser.id
    );

    if (emailAlreadyUsed) {
        showMessage(accountMessage, "This email is already being used.");
        return;
    }

    const userIndex = users.findIndex(user =>
        user.id === currentUser.id
    );

    if (userIndex === -1) {
        showMessage(accountMessage, "Account could not be found.");
        return;
    }

    const previousUser = users[userIndex];

    users[userIndex] = {
        ...previousUser,
        username,
        email
    };

    currentUser = users[userIndex];

    if (!saveUsers() || !saveCurrentUser()) {
        users[userIndex] = previousUser;
        currentUser = previousUser;
        saveUsers();
        saveCurrentUser();
        return;
    }

    updateUserInterface();

    showMessage(accountMessage, "Account details updated successfully.", "success");
    showToast("Account updated successfully.");
}

// Refresh the parts of the app that depend on task data.
function refreshApplication() {
    renderTasks();
    updateDashboard();
    updateUserInterface();
}

// Modal keyboard and focus handling
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        if (deleteModal && !deleteModal.hidden) {
            closeDeleteModal();
        } else if (taskModal && !taskModal.hidden) {
            closeTaskModal();
        } else {
            sidebar?.classList.remove("open");
            menuToggle?.setAttribute("aria-expanded", "false");
        }
    }
});

// Authentication events
showLoginButton?.addEventListener("click", () => {
    switchAuthTab("login");
});

showSignupButton?.addEventListener("click", () => {
    switchAuthTab("signup");
});

signupForm?.addEventListener("submit", handleSignup);
loginForm?.addEventListener("submit", handleLogin);
signOutButton?.addEventListener("click", handleLogout);

// Navigation events
document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

menuToggle?.addEventListener("click", () => {
    const isOpen = sidebar?.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

// Task events
addTaskButton?.addEventListener("click", openTaskModal);
closeTaskModalButton?.addEventListener("click", closeTaskModal);
cancelTaskButton?.addEventListener("click", closeTaskModal);

taskForm?.addEventListener("submit", handleTaskFormSubmit);

closeDeleteModalButton?.addEventListener("click", closeDeleteModal);
cancelDeleteButton?.addEventListener("click", closeDeleteModal);
confirmDeleteButton?.addEventListener("click", deleteSelectedTask);

taskModal?.addEventListener("click", event => {
    if (event.target === taskModal) {
        closeTaskModal();
    }
});

deleteModal?.addEventListener("click", event => {
    if (event.target === deleteModal) {
        closeDeleteModal();
    }
});

// Search and filters
taskSearchInput?.addEventListener("input", event => {
    searchQuery = event.target.value.trim().toLowerCase();
    renderTasks();
});

document.querySelectorAll("[data-task-filter]").forEach(button => {
    button.addEventListener("click", () => {
        activeTaskFilter = button.dataset.taskFilter;

        document.querySelectorAll("[data-task-filter]").forEach(filter => {
            const isActive = filter === button;

            filter.classList.toggle("active", isActive);
            filter.setAttribute("aria-pressed", String(isActive));
        });

        renderTasks();
    });
});

// Account events
accountForm?.addEventListener("submit", handleAccountUpdate);

// Restore the saved session when the app starts.
function initializeApp() {
    switchAuthTab("login");

    // Remove malformed task records without affecting other users' tasks.
    tasks = tasks.filter(isValidTask);

    if (currentUser && currentUser.id) {
        const savedUser = users.find(user => user.id === currentUser.id);

        if (savedUser) {
            currentUser = savedUser;
            saveCurrentUser();
            showWorkspace();
            return;
        }
    }

    currentUser = null;
    saveCurrentUser();
    showAuthScreen();
}

initializeApp();
