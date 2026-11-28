
const input = document.getElementById("task");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("myList");
const totalEl = document.getElementById("total");
const completedEl = document.getElementById("completed");
const remainingEl = document.getElementById("remaining");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const emptyState = document.getElementById("emptyState");
const message = document.getElementById("message");
const themeBtn = document.getElementById("themeBtn");
const confettiContainer = document.getElementById("confetti-container");

let tasks = [];

try {
    const saved = JSON.parse(localStorage.getItem("taskflow-tasks"));
    if (Array.isArray(saved)) {
        tasks = saved.filter(
            task => task &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );
    }
} catch (error) {
    tasks = [];
}

let messageTimer;

function saveTasks() {
    try {
        localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
    } catch (error) {
        showMessage("Unable to save tasks in this browser.");
    }
}

function showMessage(text) {
    message.textContent = text;
    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
        message.textContent = "";
    }, 2500);
}

function addTask() {
    const value = input.value.trim();

    if (value === "") {
        showMessage("✏️ Please enter a task first!");
        input.focus();
        return;
    }

    tasks.push({
        id: Date.now() + Math.random(),
        text: value,
        done: false
    });

    input.value = "";
    saveTasks();
    renderTasks();
    showMessage("✨ Great! A new task has been added.");
    input.focus();
}

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.done = !task.done;

    saveTasks();
    renderTasks();

    if (task.done) {
        showMessage("🎉 Awesome! One step closer to your goal!");
        celebrate();
    } else {
        showMessage("↩️ Task moved back to your list.");
    }

    if (tasks.length > 0 && tasks.every(task => task.done)) {
        showMessage("🏆 Amazing! You completed every task!");
        celebrate();
    }
}

function deleteTask(id, element) {
    element.classList.add("removing");

    setTimeout(() => {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        showMessage("🗑️ Task deleted successfully.");
    }, 220);
}

function renderTasks() {
    list.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.style.animationDelay = `${Math.min(index * 40, 300)}ms`;

        if (task.done) {
            li.classList.add("done");
        }

        const check = document.createElement("span");
        check.className = "task-check";
        check.textContent = task.done ? "✓" : "";

        const text = document.createElement("span");
        text.className = "task-text";
        text.textContent = task.text;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "✕";
        deleteBtn.title = "Delete task";
        deleteBtn.setAttribute("aria-label", "Delete " + task.text);

        li.append(check, text, deleteBtn);

        li.addEventListener("click", () => {
            toggleTask(task.id);
        });

        li.addEventListener("dblclick", () => {
            deleteTask(task.id, li);
        });

        deleteBtn.addEventListener("click", event => {
            event.stopPropagation();
            deleteTask(task.id, li);
        });

        list.appendChild(li);
    });

    const total = tasks.length;
    const completed = tasks.filter(task => task.done).length;
    const remaining = total - completed;
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalEl.textContent = total;
    completedEl.textContent = completed;
    remainingEl.textContent = remaining;
    progressText.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";

    emptyState.style.display = total === 0 ? "block" : "none";
}

function celebrate() {
    const symbols = ["🎉", "✨", "💜", "⭐", "🎊"];
    const colors = ["#7565e8", "#e879c9", "#53d6be", "#ffca67"];

    for (let i = 0; i < 35; i++) {
        const particle = document.createElement("span");
        particle.className = "confetti";

        const useEmoji = Math.random() < 0.3;

        particle.textContent = useEmoji
            ? symbols[Math.floor(Math.random() * symbols.length)]
            : "";

        if (!useEmoji) {
            particle.style.width = (5 + Math.random() * 8) + "px";
            particle.style.height = (8 + Math.random() * 10) + "px";
            particle.style.background =
                colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = "2px";
        }

        particle.style.left = Math.random() * 100 + "vw";
        particle.style.setProperty(
            "--drift",
            (Math.random() * 200 - 100) + "px"
        );
        particle.style.animationDelay = Math.random() * 0.5 + "s";

        confettiContainer.appendChild(particle);

        setTimeout(() => particle.remove(), 2500);
    }
}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeBtn.textContent = darkMode ? "☀️" : "🌙";

    try {
        localStorage.setItem("taskflow-dark", String(darkMode));
    } catch (error) {
        // Theme still works for this page session.
    }
});

try {
    if (localStorage.getItem("taskflow-dark") === "true") {
        document.body.classList.add("dark");
        themeBtn.textContent = "☀️";
    }
} catch (error) {
    // Default to light mode if storage is unavailable.
}

addBtn.addEventListener("click", addTask);

input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

renderTasks();
