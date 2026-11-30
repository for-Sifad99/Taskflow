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
let selectedDeleteTaskId = null;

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
const signupConfirmPasswordInput = document.getElementById("signup-confirm-password");

const signOutButton = document.getElementById("sign-out-button");
const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.querySelector(".sidebar");

const headerUsername = document.getElementById("header-username");
const welcomeUsername = document.getElementById("welcome-username");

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

const accountForm = document.getElementById("account-form");
const accountUsernameInput = document.getElementById("account-username");
const accountEmailInput = document.getElementById("account-email");
const accountMessage = document.getElementById("account-message");

function saveUsers() {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function saveCurrentUser() {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2)
        .map((part) => part[0].toUpperCase()).join("");
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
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
    setTimeout(() => toast.remove(), 3000);
}

function getCurrentUserTasks() {
    if (!currentUser) return [];

    return tasks.filter((task) => task.userId === currentUser.id);
}

function switchAuthTab(tab) {
    if (!loginForm || !signupForm) return;

    const showLogin = tab === "login";

    loginForm.hidden = !showLogin;
    signupForm.hidden = showLogin;

    showLoginButton?.classList.toggle("active", showLogin);
    showSignupButton?.classList.toggle("active", !showLogin);

    showMessage(loginMessage, "");
    showMessage(signupMessage, "");
}

function showAuthScreen() {
    if (authScreen) authScreen.hidden = false;
    if (workspace) workspace.hidden = true;
}

function showWorkspace() {
    if (authScreen) authScreen.hidden = true;
    if (workspace) workspace.hidden = false;

    updateUserInterface();
    renderTasks();
    updateDashboard();
    showPage("dashboard-page");
}

function updateUserInterface() {
    if (!currentUser) return;

    if (headerUsername) headerUsername.textContent = currentUser.username;
    if (welcomeUsername) welcomeUsername.textContent = currentUser.username;

    const accountDisplayName = document.getElementById("account-display-name");
    const accountDisplayEmail = document.getElementById("account-display-email");
    const accountAvatar = document.getElementById("account-avatar");
    const accountCreatedDate = document.getElementById("account-created-date");
    const accountTotalTasks = document.getElementById("account-total-tasks");

    if (accountUsernameInput) accountUsernameInput.value = currentUser.username;
    if (accountEmailInput) accountEmailInput.value = currentUser.email;

    if (accountDisplayName) {
        accountDisplayName.textContent = currentUser.username;
    }

    if (accountDisplayEmail) {
        accountDisplayEmail.textContent = currentUser.email;
    }

    if (accountAvatar) {
        accountAvatar.textContent = getInitials(currentUser.username);
    }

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

function showPage(pageId) {
    document.querySelectorAll(".page").forEach((page) => {
        page.hidden = page.id !== pageId;
    });

    document.querySelectorAll("[data-page]").forEach((link) => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    sidebar?.classList.remove("open");
}

function setMinimumTaskDate() {
    if (!taskStartTimeInput) return;

    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    taskStartTimeInput.min = now.toISOString().slice(0, 16);
}

function openTaskModal() {
    if (!taskModal || !taskForm) return;

    selectedTaskId = null;
    taskForm.reset();

    if (taskIdInput) taskIdInput.value = "";
    if (taskModalTitle) taskModalTitle.textContent = "Create New Task";
    if (saveTaskButton) saveTaskButton.textContent = "Create Task";

    showMessage(taskFormMessage, "");
    setMinimumTaskDate();

    taskModal.hidden = false;
}

function closeTaskModal() {
    if (taskModal) taskModal.hidden = true;

    selectedTaskId = null;
    taskForm?.reset();
    showMessage(taskFormMessage, "");
}

function editTask(taskId) {
    const task = tasks.find((item) =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task || !taskModal || !taskForm) return;

    selectedTaskId = taskId;

    if (taskIdInput) taskIdInput.value = task.id;
    if (taskTitleInput) taskTitleInput.value = task.title;
    if (taskDescriptionInput) {
        taskDescriptionInput.value = task.description || "";
    }

    if (taskStartTimeInput) {
        const date = new Date(task.startTime);
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        taskStartTimeInput.value = date.toISOString().slice(0, 16);
        taskStartTimeInput.removeAttribute("min");
    }

    if (taskModalTitle) taskModalTitle.textContent = "Edit Task";
    if (saveTaskButton) saveTaskButton.textContent = "Save Changes";

    showMessage(taskFormMessage, "");
    taskModal.hidden = false;
}

function openDeleteModal(taskId) {
    const task = tasks.find((item) =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task || !deleteModal) return;

    selectedDeleteTaskId = taskId;
    deleteModal.hidden = false;
}

function closeDeleteModal() {
    if (deleteModal) deleteModal.hidden = true;
    selectedDeleteTaskId = null;
}

function deleteSelectedTask() {
    if (!selectedDeleteTaskId || !currentUser) return;

    const taskExists = tasks.some((task) =>
        task.id === selectedDeleteTaskId && task.userId === currentUser.id
    );

    if (!taskExists) {
        closeDeleteModal();
        return;
    }

    tasks = tasks.filter((task) =>
        !(task.id === selectedDeleteTaskId && task.userId === currentUser.id)
    );

    saveTasks();
    closeDeleteModal();
    renderTasks();
    updateDashboard();
    updateUserInterface();

    showToast("Task deleted successfully.");
}

function getTaskStatus(task) {
    return task.status || "scheduled";
}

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
    const task = tasks.find((item) =>
        item.id === taskId && item.userId === currentUser?.id
    );

    if (!task) return;

    const nextStatus = getNextStatus(getTaskStatus(task));

    task.status = nextStatus;

    if (nextStatus === "completed") {
        task.completedAt = new Date().toISOString();
    } else {
        delete task.completedAt;
    }

    saveTasks();
    renderTasks();
    updateDashboard();
    updateUserInterface();

    showToast("Task status updated.");
}

function createTaskCard(task) {
    const card = document.createElement("article");
    const status = getTaskStatus(task);

    card.className = "task-card";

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

function getFilteredTasks() {
    let filteredTasks = getCurrentUserTasks();

    if (activeTaskFilter !== "all") {
        filteredTasks = filteredTasks.filter((task) =>
            getTaskStatus(task) === activeTaskFilter
        );
    }

    if (searchQuery) {
        filteredTasks = filteredTasks.filter((task) =>
            task.title.toLowerCase().includes(searchQuery) ||
            (task.description || "").toLowerCase().includes(searchQuery)
        );
    }

    return filteredTasks.sort((a, b) =>
        new Date(a.startTime) - new Date(b.startTime)
    );
}

function renderTaskList(container, taskItems, emptyMessage) {
    if (!container) return;

    container.innerHTML = "";

    if (taskItems.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = emptyMessage;
        container.appendChild(empty);
        return;
    }

    taskItems.forEach((task) => {
        container.appendChild(createTaskCard(task));
    });
}

function renderTasks() {
    const userTasks = getCurrentUserTasks();
    const filteredTasks = getFilteredTasks();

    renderTaskList(allTaskList, filteredTasks, "No tasks found.");

    const upcomingTasks = userTasks
        .filter((task) => getTaskStatus(task) === "scheduled")
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
        .slice(0, 4);

    const recentTasks = [...userTasks]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);

    renderTaskList(upcomingTaskList, upcomingTasks, "No upcoming tasks.");
    renderTaskList(recentTaskList, recentTasks, "No recent tasks.");

    updateTaskCounts(userTasks);
}

function updateTaskCounts(userTasks = getCurrentUserTasks()) {
    const scheduledCount = userTasks.filter((task) =>
        getTaskStatus(task) === "scheduled"
    ).length;

    const progressCount = userTasks.filter((task) =>
        getTaskStatus(task) === "progress"
    ).length;

    const completedCount = userTasks.filter((task) =>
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
}

function ensureCompletionOverview() {
    const dashboardPage = document.getElementById("dashboard-page");

    if (!dashboardPage) return null;

    let overview = document.getElementById("completion-overview");

    if (overview) return overview;

    overview = document.createElement("section");
    overview.id = "completion-overview";

    overview.style.padding = "20px";
    overview.style.marginBottom = "24px";
    overview.style.border = "1px solid var(--border-color, #333)";
    overview.style.borderRadius = "14px";
    overview.style.background = "var(--card-bg, #181818)";

    const heading = document.createElement("h3");
    heading.textContent = "Task Completion Overview";
    heading.style.margin = "0 0 12px";

    const summary = document.createElement("div");
    summary.id = "completion-overview-summary";
    summary.style.display = "flex";
    summary.style.justifyContent = "space-between";
    summary.style.alignItems = "center";
    summary.style.gap = "12px";
    summary.style.marginBottom = "12px";

    const description = document.createElement("span");
    description.id = "completion-overview-description";
    description.textContent = "Your completed tasks";

    const percentage = document.createElement("strong");
    percentage.id = "completion-overview-percentage";
    percentage.textContent = "0%";

    summary.append(description, percentage);

    const track = document.createElement("div");
    track.style.height = "9px";
    track.style.width = "100%";
    track.style.overflow = "hidden";
    track.style.borderRadius = "20px";
    track.style.background = "var(--border-color, #333)";

    const progressBar = document.createElement("div");
    progressBar.id = "completion-overview-bar";
    progressBar.style.height = "100%";
    progressBar.style.width = "0%";
    progressBar.style.borderRadius = "20px";
    progressBar.style.background = "var(--primary-color, #7c6cff)";
    progressBar.style.transition = "width 0.3s ease";

    track.appendChild(progressBar);
    overview.append(heading, summary, track);

    const insertPosition = dashboardPage.children[1] || null;
    dashboardPage.insertBefore(overview, insertPosition);

    return overview;
}

function updateCompletionOverview(userTasks) {
    ensureCompletionOverview();

    const total = userTasks.length;
    const completed = userTasks.filter((task) =>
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

    if (selectedDate <= new Date()) {
        showMessage(taskFormMessage, "Please choose a future date and time.");
        return;
    }

    if (selectedTaskId) {
        const task = tasks.find((item) =>
            item.id === selectedTaskId && item.userId === currentUser.id
        );

        if (!task) {
            showMessage(taskFormMessage, "Task could not be found.");
            return;
        }

        task.title = title;
        task.description = description;
        task.startTime = selectedDate.toISOString();
        task.updatedAt = new Date().toISOString();

        saveTasks();
        closeTaskModal();
        renderTasks();
        updateDashboard();
        updateUserInterface();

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
    saveTasks();

    closeTaskModal();
    renderTasks();
    updateDashboard();
    updateUserInterface();

    showToast("Task created successfully.");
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

    if (users.some((user) => user.email === email)) {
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
    currentUser = newUser;

    saveUsers();
    saveCurrentUser();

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

    const user = users.find((item) =>
        item.email === email && item.password === password
    );

    if (!user) {
        showMessage(loginMessage, "Invalid email or password.");
        return;
    }

    currentUser = user;
    saveCurrentUser();

    loginForm.reset();
    showWorkspace();
    showToast("Welcome back!");
}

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

    const emailAlreadyUsed = users.some((user) =>
        user.email === email && user.id !== currentUser.id
    );

    if (emailAlreadyUsed) {
        showMessage(accountMessage, "This email is already being used.");
        return;
    }

    const userIndex = users.findIndex((user) =>
        user.id === currentUser.id
    );

    if (userIndex === -1) {
        showMessage(accountMessage, "Account could not be found.");
        return;
    }

    users[userIndex] = {
        ...users[userIndex],
        username,
        email
    };

    currentUser = users[userIndex];

    saveUsers();
    saveCurrentUser();
    updateUserInterface();

    showMessage(accountMessage, "Account details updated successfully.", "success");
    showToast("Account updated successfully.");
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.currentUser);

    showAuthScreen();
    switchAuthTab("login");
    showToast("You have been signed out.");
}

showLoginButton?.addEventListener("click", () => switchAuthTab("login"));
showSignupButton?.addEventListener("click", () => switchAuthTab("signup"));

signupForm?.addEventListener("submit", handleSignup);
loginForm?.addEventListener("submit", handleLogin);
signOutButton?.addEventListener("click", handleLogout);

accountForm?.addEventListener("submit", handleAccountUpdate);

document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", () => showPage(link.dataset.page));
});

menuToggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("open");
});

addTaskButton?.addEventListener("click", openTaskModal);
closeTaskModalButton?.addEventListener("click", closeTaskModal);
cancelTaskButton?.addEventListener("click", closeTaskModal);
taskForm?.addEventListener("submit", handleTaskFormSubmit);

closeDeleteModalButton?.addEventListener("click", closeDeleteModal);
cancelDeleteButton?.addEventListener("click", closeDeleteModal);
confirmDeleteButton?.addEventListener("click", deleteSelectedTask);

deleteModal?.addEventListener("click", (event) => {
    if (event.target === deleteModal) closeDeleteModal();
});

taskModal?.addEventListener("click", (event) => {
    if (event.target === taskModal) closeTaskModal();
});

taskSearchInput?.addEventListener("input", (event) => {
    searchQuery = event.target.value.trim().toLowerCase();
    renderTasks();
});

document.querySelectorAll("[data-task-filter]").forEach((button) => {
    button.addEventListener("click", () => {
        activeTaskFilter = button.dataset.taskFilter;

        document.querySelectorAll("[data-task-filter]").forEach((filter) => {
            filter.classList.toggle("active", filter === button);
        });

        renderTasks();
    });
});

document.addEventListener("DOMContentLoaded", () => {
    switchAuthTab("login");

    if (currentUser) {
        const savedUser = users.find((user) => user.id === currentUser.id);

        if (savedUser) {
            currentUser = savedUser;
            saveCurrentUser();
            showWorkspace();
        } else {
            currentUser = null;
            localStorage.removeItem(STORAGE_KEYS.currentUser);
            showAuthScreen();
        }
    } else {
        showAuthScreen();
    }
})