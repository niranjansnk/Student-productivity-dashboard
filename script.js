
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let plans = JSON.parse(localStorage.getItem("plans")) || [];
let studyMinutes = Number(localStorage.getItem("studyMinutes")) || 0;

let selectedTime = 25;
let remaining = 25 * 60;
let interval = null;
let running = false;

document.getElementById("today").innerText =
    new Date().toDateString();

// Save data
function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("plans", JSON.stringify(plans));
    localStorage.setItem("studyMinutes", studyMinutes);
}

// Add task
function addTask() {
    let input = document.getElementById("taskInput");
    let value = input.value.trim();

    if (!value) {
        alert("Please enter a task!");
        input.focus();
        return;
    }

    tasks.push({
        id: Date.now(),
        name: value,
        done: false
    });

    input.value = "";
    saveData();
    displayTasks();
}

// Display tasks
function displayTasks() {
    let list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task) => {
        let div = document.createElement("div");
        div.className = "task" + (task.done ? " done" : "");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveData();
            displayTasks();
        });

        let name = document.createElement("span");
        name.textContent = task.name;

        let del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "delete";
        del.onclick = () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveData();
            displayTasks();
        };

        div.append(checkbox, name, del);
        list.appendChild(div);
    });

    updateStats();
}

// Update dashboard
function updateStats() {
    let completed = tasks.filter(t => t.done).length;
    let total = tasks.length;
    let pending = total - completed;

    document.getElementById("total").innerText = total;
    document.getElementById("completed").innerText = completed;
    document.getElementById("pending").innerText = pending;
    document.getElementById("studyMinutes").innerText = studyMinutes;

    let percentage = total ? Math.round(completed / total * 100) : 0;

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").innerText =
        percentage + "% Completed";
}

// Focus timer
function updateTimer() {
    let min = Math.floor(remaining / 60);
    let sec = remaining % 60;

    document.getElementById("timer").innerText =
        String(min).padStart(2, "0") + ":" +
        String(sec).padStart(2, "0");
}

function setTimer(minutes) {
    clearInterval(interval);
    running = false;
    selectedTime = minutes;
    remaining = minutes * 60;
    updateTimer();
}

function startTimer() {
    if (running) return;

    if (remaining <= 0) {
        remaining = selectedTime * 60;
    }

    running = true;

    interval = setInterval(() => {
        remaining--;
        updateTimer();

        if (remaining <= 0) {
            clearInterval(interval);
            running = false;

            studyMinutes += selectedTime;
            saveData();
            updateStats();

            alert("Excellent! Focus session completed!");
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(interval);
    running = false;
}

function resetTimer() {
    clearInterval(interval);
    running = false;
    remaining = selectedTime * 60;
    updateTimer();
}

// Study planner
function addPlan() {
    let subject = document.getElementById("subject").value.trim();
    let time = document.getElementById("studyTime").value;

    if (!subject || !time) {
        alert("Enter subject and study time!");
        return;
    }

    plans.push({ subject, time });
    saveData();

    document.getElementById("subject").value = "";
    document.getElementById("studyTime").value = "";

    displayPlans();
}

function displayPlans() {
    let list = document.getElementById("planList");
    list.innerHTML = "";

    plans.sort((a, b) => a.time.localeCompare(b.time));

    plans.forEach((plan, index) => {
        let div = document.createElement("div");
        div.className = "plan";

        let text = document.createElement("span");
        text.textContent = plan.time + " - " + plan.subject + " ";

        let del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "delete";
        del.onclick = () => {
            plans.splice(index, 1);
            saveData();
            displayPlans();
        };

        div.append(text, del);
        list.appendChild(div);
    });
}

// Load saved information
displayTasks();
displayPlans();
updateTimer();
updateStats();
