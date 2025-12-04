
const STORAGE_KEY = "uni_deadline_tasks_v1";
let tasks = [];

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load tasks:", e);
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function priorityLabel(p) {
  if (p === "high") return "高";
  if (p === "low") return "低";
  return "中";
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getDaysLeftInfo(dateStr) {
  if (!dateStr) {
    return {
      text: "未設定截止日期",
      statusClass: ""
    };
  }

  const now = new Date();
  const target = new Date(dateStr + "T23:59:59");
  const diffMs = target - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      text: `已過期 ${Math.abs(diffDays)} 天`,
      statusClass: "overdue"
    };
  }
  if (diffDays === 0) {
    return {
      text: "今天截止",
      statusClass: "urgent"
    };
  }
  if (diffDays <= 3) {
    return {
      text: `剩餘 ${diffDays} 天`,
      statusClass: "urgent"
    };
  }
  if (diffDays <= 7) {
    return {
      text: `剩餘 ${diffDays} 天`,
      statusClass: "soon"
    };
  }
  return {
    text: `剩餘 ${diffDays} 天`,
    statusClass: "normal"
  };
}

function addTask(data) {
  const nowIso = new Date().toISOString();
  const id = Date.now();
  tasks.push({
    id,
    title: data.title,
    course: data.course,
    dueDate: data.dueDate,
    priority: data.priority,
    note: data.note,
    done: false,
    createdAt: nowIso
  });
  saveTasks();
}

function updateTask(id, data) {
  tasks = tasks.map((t) =>
    t.id === id
      ? {
          ...t,
          title: data.title,
          course: data.course,
          dueDate: data.dueDate,
          priority: data.priority,
          note: data.note
        }
      : t
  );
  saveTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
}

function toggleDone(id) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, done: !t.done } : t
  );
  saveTasks();
}

function updateCourseFilterOptions() {
  const courseFilter = document.getElementById("course-filter");
  const current = courseFilter.value;

  const courses = Array.from(
    new Set(
      tasks
        .map((t) => t.course && t.course.trim())
        .filter((c) => c && c.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b, "zh-Hant"));

  courseFilter.innerHTML =
    '<option value="all">全部課程</option>' +
    courses.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  if (courses.includes(current)) {
    courseFilter.value = current;
  }
}

function renderTasks() {
  const list = document.getElementById("task-list");
  const courseFilter = document.getElementById("course-filter").value;
  const sortBy = document.getElementById("sort-by").value;
  const hideDone = document.getElementById("hide-done").checked;

  let display = tasks.slice();

  if (courseFilter !== "all") {
    display = display.filter((t) => t.course === courseFilter);
  }
  if (hideDone) {
    display = display.filter((t) => !t.done);
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };

  display.sort((a, b) => {
    if (sortBy === "priority") {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (sortBy === "createdAt") {
      return (a.createdAt || "").localeCompare(b.createdAt || "");
    }
    // default: dueDate
    const da = a.dueDate || "";
    const db = b.dueDate || "";
    return da.localeCompare(db);
  });

  list.innerHTML = "";

  if (display.length === 0) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "目前沒有任何作業，先在上面新增一個吧！";
    list.appendChild(p);
    return;
  }

  display.forEach((task) => {
    const info = getDaysLeftInfo(task.dueDate);
    const card = document.createElement("article");
    card.className = "task-card";
    if (info.statusClass) card.classList.add(info.statusClass);
    if (task.done) card.classList.add("done");

    card.innerHTML = `
      <div class="task-main">
        <div class="task-title-row">
          <h3>${escapeHtml(task.title)}</h3>
          <span class="course-tag">${escapeHtml(task.course || "未填課程")}</span>
        </div>
        <div class="meta-row">
          <span class="badge priority-${task.priority}">優先：${priorityLabel(task.priority)}</span>
          <span class="badge due ${info.statusClass}">截止：${task.dueDate || "未設定"}（${info.text}）</span>
        </div>
        ${
          task.note
            ? `<p class="note">${escapeHtml(task.note)}</p>`
            : ""
        }
      </div>
      <div class="task-actions">
        <button class="btn small btn-ghost toggle-btn">${task.done ? "恢復" : "完成"}</button>
        <button class="btn small btn-ghost edit-btn">編輯</button>
        <button class="btn small btn-ghost delete-btn">刪除</button>
      </div>
    `;

    card.querySelector(".toggle-btn").addEventListener("click", () => {
      toggleDone(task.id);
      renderTasks();
    });

    card.querySelector(".delete-btn").addEventListener("click", () => {
      if (confirm("確定要刪除此作業嗎？")) {
        deleteTask(task.id);
        updateCourseFilterOptions();
        renderTasks();
      }
    });

    card.querySelector(".edit-btn").addEventListener("click", () => {
      const form = document.getElementById("task-form");
      document.getElementById("task-id").value = String(task.id);
      document.getElementById("title").value = task.title;
      document.getElementById("course").value = task.course || "";
      document.getElementById("dueDate").value = task.dueDate || "";
      document.getElementById("priority").value = task.priority || "medium";
      document.getElementById("note").value = task.note || "";
      document.getElementById("title").focus();
      document.getElementById("save-btn").textContent = "更新作業";
    });

    list.appendChild(card);
  });
}

function resetForm() {
  const form = document.getElementById("task-form");
  form.reset();
  document.getElementById("task-id").value = "";
  document.getElementById("priority").value = "medium";
  document.getElementById("save-btn").textContent = "儲存作業";
}

document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  updateCourseFilterOptions();
  renderTasks();

  const form = document.getElementById("task-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const idVal = document.getElementById("task-id").value.trim();
    const title = document.getElementById("title").value.trim();
    const course = document.getElementById("course").value.trim();
    const dueDate = document.getElementById("dueDate").value;
    const priority = document.getElementById("priority").value;
    const note = document.getElementById("note").value.trim();

    if (!title) {
      alert("請輸入作業名稱");
      return;
    }

    const data = { title, course, dueDate, priority, note };

    if (idVal) {
      updateTask(Number(idVal), data);
    } else {
      addTask(data);
    }

    updateCourseFilterOptions();
    renderTasks();
    resetForm();
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    resetForm();
  });

  document.getElementById("course-filter").addEventListener("change", renderTasks);
  document.getElementById("sort-by").addEventListener("change", renderTasks);
  document.getElementById("hide-done").addEventListener("change", renderTasks);
});
