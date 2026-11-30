const authScreen = document.getElementById("auth-screen");
const workspace = document.getElementById("workspace");

const showLoginButton = document.getElementById("show-login");
const showSignupButton = document.getElementById("show-signup");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");

const sidebar = document.querySelector(".sidebar");
const menuToggle = document.getElementById("menu-toggle");

const signOutButton = document.getElementById("sign-out-button");

const taskModal = document.getElementById("task-modal");
const deleteModal = document.getElementById("delete-modal");

const taskForm = document.getElementById("task-form");
const accountForm = document.getElementById("account-form");

const toastContainer = document.getElementById("toast-container");

const STORAGE_KEYS = {
    users: "taskflow_users",
    currentUser: "taskflow_current_user",
    tasks: "taskflow_tasks"
};

let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];

let currentUser = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.currentUser)
) || null;

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];

let activeTaskFilter = "all";
let searchQuery = "";
let selectedTaskId = null;

function saveUsers() {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function saveCurrentUser() {
    localStorage.setItem(
        STORAGE_KEYS.currentUser,
        JSON.stringify(currentUser)
    );
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function showMessage(element, message, color = "#ff7777") {
    if (!element) return;

    element.textContent = message;
    element.style.color = color;
}

function clearMessage(element) {
    if (!element) return;

    element.textContent = "";
}

function showToast(message) {
    if (!toastContainer) return;

    const toast = document.createElement("div");

    toast.className = "toast";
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
    return Date.now().toString() + Math.random().toString(36).slice(2, 9);
}

function formatDate(dateValue) {
    const date = new Date(dateValue);

    return date.toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function getInitials(name) {
    if (!name) return "U";

    return name
        .trim()
        .split(/\s+/)
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function switchAuthTab(tab) {
    const isLogin = tab === "login";

    loginForm.hidden = !isLogin;
    signupForm.hidden = isLogin;

    showLoginButton.classList.toggle("active", isLogin);
    showSignupButton.classList.toggle("active", !isLogin);

    clearMessage(loginMessage);
    clearMessage(signupMessage);
}

function showWorkspace() {
    authScreen.hidden = true;
    workspace.hidden = false;

    const usernameElement = document.getElementById("header-username");
    const welcomeElement = document.getElementById("welcome-username");

    if (usernameElement && currentUser) {
        usernameElement.textContent = currentUser.username;
    }

    if (welcomeElement && currentUser) {
        welcomeElement.textContent = currentUser.username;
    }
}

function showAuthScreen() {
    workspace.hidden = true;
    authScreen.hidden = false;

    loginForm.reset();
    signupForm.reset();

    switchAuthTab("login");
}

function logout() {
    currentUser = null;

    localStorage.removeItem(STORAGE_KEYS.currentUser);

    showAuthScreen();

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    showToast("You have been logged out.");
}

function restoreSession() {
    if (!currentUser) {
        showAuthScreen();
        return;
    }

    const savedUser = users.find(user => user.id === currentUser.id);

    if (!savedUser) {
        currentUser = null;
        localStorage.removeItem(STORAGE_KEYS.currentUser);
        showAuthScreen();
        return;
    }

    currentUser = {
        id: savedUser.id,
        username: savedUser.username,
        email: savedUser.email,
        createdAt: savedUser.createdAt
    };

    saveCurrentUser();
    showWorkspace();
}

function navigateToPage(pageId) {
    const pages = document.querySelectorAll(".page");
    const navigationLinks = document.querySelectorAll(".sidebar-nav a");

    const targetPage = document.getElementById(pageId);

    if (!targetPage) return;

    pages.forEach(page => {
        page.classList.remove("active");
    });

    targetPage.classList.add("active");

    navigationLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageId
        );
    });

    if (sidebar) {
        sidebar.classList.remove("open");
    }
}

function toggleSidebar() {
    if (!sidebar) return;

    sidebar.classList.toggle("open");
}

if (menuToggle) {
    menuToggle.addEventListener("click", event => {
        event.stopPropagation();
        toggleSidebar();
    });
}

document.addEventListener("click", event => {
    if (!sidebar || !menuToggle) return;

    const isMobile = window.innerWidth <= 768;
    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedMenuButton = menuToggle.contains(event.target);

    if (
        isMobile &&
        sidebar.classList.contains("open") &&
        !clickedInsideSidebar &&
        !clickedMenuButton
    ) {
        sidebar.classList.remove("open");
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && sidebar) {
        sidebar.classList.remove("open");
    }
});

const navigationLinks = document.querySelectorAll(".sidebar-nav a");

navigationLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const pageId = link.dataset.page;

        navigateToPage(pageId);
    });
});

showLoginButton.addEventListener("click", () => {
    switchAuthTab("login");
});

showSignupButton.addEventListener("click", () => {
    switchAuthTab("signup");
});

signupForm.addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("signup-username").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm-password").value;

    clearMessage(signupMessage);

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

    const emailExists = users.some(user => user.email === email);

    if (emailExists) {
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
    saveUsers();

    signupForm.reset();

    switchAuthTab("login");

    showMessage(
        loginMessage,
        "Account created successfully. Please log in.",
        "#62d6a7"
    );
});

loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    clearMessage(loginMessage);

    if (!email || !password) {
        showMessage(loginMessage, "Please enter your email and password.");
        return;
    }

    const user = users.find(account => {
        return account.email === email && account.password === password;
    });

    if (!user) {
        showMessage(loginMessage, "Invalid email or password.");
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

    showToast("Welcome back, " + currentUser.username + "!");
});

signOutButton.addEventListener("click", logout);

document.addEventListener("DOMContentLoaded", () => {
    switchAuthTab("login");
    restoreSession();

    console.log("TaskFlow application initialized.");
});