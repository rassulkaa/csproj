// Demo state (in-memory)

const state = {
    teachers: [
      { id: 1, name: "Akhmetova Laura", subject: "Physics", maxHours: 18 },
      { id: 2, name: "Sarsenov Ali", subject: "Math", maxHours: 20 }
    ],
    classes: [
      { id: 1, grade: 11, section: "A", students: 24 },
      { id: 2, grade: 10, section: "B", students: 22 }
    ],
    rooms: [
      { id: 1, type: "Physics Lab", capacity: 28, floor: 2, equipment: "Projector" },
      { id: 2, type: "Classroom", capacity: 24, floor: 3, equipment: "Smartboard" }
    ],
    notifications: [
      { date: "2025-12-01", text: "Initial timetable created for Term 2." },
      { date: "2025-12-03", text: "11A physics moved to room 204." }
    ],
    timetable: {}, // day-lesson -> lesson object
    conflicts: []
  };
  
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const lessons = [1, 2, 3, 4, 5, 6, 7, 8];
  
  // Init
  
  document.addEventListener("DOMContentLoaded", () => {
    attachMenuHandlers();
    renderDashboard();
    renderTeachers();
    renderClasses();
    renderRooms();
    initTimetable();
    renderEditTimetable();
    renderViewTimetable();
    renderNotifications();
  });
  
  // Auth
  
  function login() {
    const u = document.getElementById("login-username").value.trim();
    const p = document.getElementById("login-password").value.trim();
    if (u === "admin" && p === "admin") {
      document.getElementById("login-view").classList.add("hidden");
      document.getElementById("app-view").classList.remove("hidden");
    } else {
      alert("Invalid credentials. Use admin / admin for demo.");
    }
  }
  
  function logout() {
    location.reload();
  }
  
  // Dark mode
  
  function toggleDarkMode() {
    document.body.classList.toggle("dark");
  }
  
  // Menu navigation
  
  function attachMenuHandlers() {
    const items = document.querySelectorAll(".menu-item[data-page]");
    items.forEach(btn => {
      btn.addEventListener("click", () => {
        const page = btn.getAttribute("data-page");
        showPage(page);
        items.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  }
  
  function showPage(pageName) {
    const sections = document.querySelectorAll(".page-section");
    sections.forEach(sec => sec.classList.add("hidden"));
    const target = document.getElementById("page-" + pageName);
    if (target) target.classList.remove("hidden");
    const title = pageName.charAt(0).toUpperCase() + pageName.slice(1);
    document.getElementById("page-title").textContent = title === "Edit" ? "Edit Timetable" : title === "View" ? "View Timetable" : title;
  }
  
  // Dashboard
  
  function renderDashboard() {
    document.getElementById("stat-teachers").textContent = state.teachers.length;
    document.getElementById("stat-classes").textContent = state.classes.length;
    document.getElementById("stat-rooms").textContent = state.rooms.length;
    document.getElementById("stat-conflicts").textContent = state.conflicts.length;
  
    const list = document.getElementById("recent-changes");
    list.innerHTML = "";
    state.notifications.slice(-5).reverse().forEach(n => {
      const li = document.createElement("li");
      li.textContent = `${n.date}: ${n.text}`;
      list.appendChild(li);
    });
  }
  
  // Teachers
  
  let editingTeacherId = null;
  
  function renderTeachers() {
    const tbody = document.getElementById("teachers-tbody");
    tbody.innerHTML = "";
    state.teachers.forEach(t => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${t.id}</td>
        <td>${t.name}</td>
        <td>${t.subject}</td>
        <td>${t.maxHours}</td>
        <td>
          <button class="btn ghost" onclick="editTeacher(${t.id})">Edit</button>
          <button class="btn ghost" onclick="deleteTeacher(${t.id})">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  
  function openTeacherForm(id = null) {
    editingTeacherId = id;
    document.getElementById("teacher-modal").classList.remove("hidden");
    const title = document.getElementById("teacher-modal-title");
    if (id) {
      const t = state.teachers.find(x => x.id === id);
      title.textContent = "Edit teacher";
      document.getElementById("teacher-name").value = t.name;
      document.getElementById("teacher-subject").value = t.subject;
      document.getElementById("teacher-maxhours").value = t.maxHours;
    } else {
      title.textContent = "Add teacher";
      document.getElementById("teacher-name").value = "";
      document.getElementById("teacher-subject").value = "";
      document.getElementById("teacher-maxhours").value = "";
    }
  }
  
  function closeTeacherForm() {
    document.getElementById("teacher-modal").classList.add("hidden");
  }
  
  function saveTeacher() {
    const name = document.getElementById("teacher-name").value.trim();
    const subject = document.getElementById("teacher-subject").value.trim();
    const max = parseInt(document.getElementById("teacher-maxhours").value, 10);
  
    if (!name || !subject || isNaN(max) || max < 5 || max > 30) {
      alert("Fill all fields correctly (maxHours between 5 and 30).");
      return;
    }
  
    if (editingTeacherId) {
      const t = state.teachers.find(x => x.id === editingTeacherId);
      t.name = name;
      t.subject = subject;
      t.maxHours = max;
    } else {
      const id = state.teachers.length ? Math.max(...state.teachers.map(t => t.id)) + 1 : 1;
      state.teachers.push({ id, name, subject, maxHours: max });
    }
    closeTeacherForm();
    renderTeachers();
    renderDashboard();
  }
  
  function editTeacher(id) {
    openTeacherForm(id);
  }
  
  function deleteTeacher(id) {
    if (!confirm("Delete teacher?")) return;
    state.teachers = state.teachers.filter(t => t.id !== id);
    renderTeachers();
    renderDashboard();
  }
  
  // Classes
  
  let editingClassId = null;
  
  function renderClasses() {
    const tbody = document.getElementById("classes-tbody");
    tbody.innerHTML = "";
    state.classes.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.id}</td>
        <td>${c.grade}</td>
        <td>${c.section}</td>
        <td>${c.students}</td>
        <td>
          <button class="btn ghost" onclick="editClass(${c.id})">Edit</button>
          <button class="btn ghost" onclick="deleteClass(${c.id})">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  
  function openClassForm(id = null) {
    editingClassId = id;
    document.getElementById("class-modal").classList.remove("hidden");
    const title = document.getElementById("class-modal-title");
    if (id) {
      const c = state.classes.find(x => x.id === id);
      title.textContent = "Edit class";
      document.getElementById("class-grade").value = c.grade;
      document.getElementById("class-section").value = c.section;
      document.getElementById("class-students").value = c.students;
    } else {
      title.textContent = "Add class";
      document.getElementById("class-grade").value = "";
      document.getElementById("class-section").value = "";
      document.getElementById("class-students").value = "";
    }
  }
  
  function closeClassForm() {
    document.getElementById("class-modal").classList.add("hidden");
  }
  
  function saveClass() {
    const grade = parseInt(document.getElementById("class-grade").value, 10);
    const section = document.getElementById("class-section").value.trim();
    const students = parseInt(document.getElementById("class-students").value, 10);
  
    if (isNaN(grade) || !section || isNaN(students)) {
      alert("Fill all fields.");
      return;
    }
  
    if (editingClassId) {
      const c = state.classes.find(x => x.id === editingClassId);
      c.grade = grade;
      c.section = section;
      c.students = students;
    } else {
      const id = state.classes.length ? Math.max(...state.classes.map(c => c.id)) + 1 : 1;
      state.classes.push({ id, grade, section, students });
    }
    closeClassForm();
    renderClasses();
    renderDashboard();
  }
  
  function editClass(id) {
    openClassForm(id);
  }
  
  function deleteClass(id) {
    if (!confirm("Delete class?")) return;
    state.classes = state.classes.filter(c => c.id !== id);
    renderClasses();
    renderDashboard();
  }
  
  // Rooms
  
  let editingRoomId = null;
  
  function renderRooms() {
    const tbody = document.getElementById("rooms-tbody");
    tbody.innerHTML = "";
    state.rooms.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${r.type}</td>
        <td>${r.capacity}</td>
        <td>${r.floor}</td>
        <td>${r.equipment}</td>
        <td>
          <button class="btn ghost" onclick="editRoom(${r.id})">Edit</button>
          <button class="btn ghost" onclick="deleteRoom(${r.id})">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  
  function openRoomForm(id = null) {
    editingRoomId = id;
    document.getElementById("room-modal").classList.remove("hidden");
    const title = document.getElementById("room-modal-title");
    if (id) {
      const r = state.rooms.find(x => x.id === id);
      title.textContent = "Edit room";
      document.getElementById("room-type").value = r.type;
      document.getElementById("room-capacity").value = r.capacity;
      document.getElementById("room-floor").value = r.floor;
      document.getElementById("room-equipment").value = r.equipment;
    } else {
      title.textContent = "Add room";
      document.getElementById("room-type").value = "";
      document.getElementById("room-capacity").value = "";
      document.getElementById("room-floor").value = "";
      document.getElementById("room-equipment").value = "";
    }
  }
  
  function closeRoomForm() {
    document.getElementById("room-modal").classList.add("hidden");
  }
  
  function saveRoom() {
    const type = document.getElementById("room-type").value.trim();
    const capacity = parseInt(document.getElementById("room-capacity").value, 10);
    const floor = parseInt(document.getElementById("room-floor").value, 10);
    const equipment = document.getElementById("room-equipment").value.trim();
  
    if (!type || isNaN(capacity) || isNaN(floor)) {
      alert("Fill type, capacity and floor.");
      return;
    }
  
    if (editingRoomId) {
      const r = state.rooms.find(x => x.id === editingRoomId);
      r.type = type;
      r.capacity = capacity;
      r.floor = floor;
      r.equipment = equipment;
    } else {
      const id = state.rooms.length ? Math.max(...state.rooms.map(r => r.id)) + 1 : 1;
      state.rooms.push({ id, type, capacity, floor, equipment });
    }
    closeRoomForm();
    renderRooms();
    renderDashboard();
  }
  
  function editRoom(id) {
    openRoomForm(id);
  }
  
  function deleteRoom(id) {
    if (!confirm("Delete room?")) return;
    state.rooms = state.rooms.filter(r => r.id !== id);
    renderRooms();
    renderDashboard();
  }
  
  // Timetable basic demo
  
  function initTimetable() {
    // Simple demo timetable for 2 classes
    state.timetable = {};
    // key format: `${day}-${lesson}`
    state.timetable["Mon-1"] = {
      subject: "Physics",
      class: "11A",
      teacher: "Akhmetova",
      room: "Lab 201"
    };
    state.timetable["Mon-2"] = {
      subject: "Math",
      class: "11A",
      teacher: "Sarsenov",
      room: "307"
    };
    state.timetable["Tue-3"] = {
      subject: "Physics",
      class: "10B",
      teacher: "Akhmetova",
      room: "Lab 201"
    };
  }
  
  // Edit view grid (drag & drop)
  
  function renderEditTimetable() {
    const container = document.getElementById("timetable-grid");
    container.innerHTML = "";
  
    // Header row
    container.appendChild(createHeaderCell(""));
    days.forEach(day => {
      container.appendChild(createHeaderCell(day));
    });
  
    lessons.forEach(lesson => {
      // Lesson label col
      const labelCell = document.createElement("div");
      labelCell.className = "timetable-cell";
      const span = document.createElement("div");
      span.className = "lesson-label";
      span.textContent = `L${lesson}`;
      labelCell.appendChild(span);
      container.appendChild(labelCell);
  
      days.forEach(day => {
        const key = `${day}-${lesson}`;
        const cell = document.createElement("div");
        cell.className = "timetable-cell";
        cell.dataset.key = key;
  
        if (state.timetable[key]) {
          const lessonDiv = createLessonCard(state.timetable[key]);
          cell.appendChild(lessonDiv);
          cell.classList.add("draggable");
        }
  
        cell.addEventListener("dragover", e => e.preventDefault());
        cell.addEventListener("drop", onDropLesson);
  
        container.appendChild(cell);
      });
    });
  }
  
  function createHeaderCell(text) {
    const div = document.createElement("div");
    div.className = "timetable-header";
    div.textContent = text;
    return div;
  }
  
  function createLessonCard(lessonObj) {
    const div = document.createElement("div");
    div.className = "lesson-card";
    div.draggable = true;
    div.addEventListener("dragstart", onDragLesson);
    div.innerHTML = `
      <div class="lesson-subject">${lessonObj.subject}</div>
      <div class="lesson-meta">${lessonObj.class} • ${lessonObj.teacher}</div>
      <div class="lesson-meta">Room ${lessonObj.room}</div>
    `;
    return div;
  }
  
  let dragSourceKey = null;
  
  function onDragLesson(e) {
    const cell = e.target.closest(".timetable-cell");
    dragSourceKey = cell.dataset.key;
  }
  
  function onDropLesson(e) {
    e.preventDefault();
    const targetKey = e.currentTarget.dataset.key;
    if (!dragSourceKey || dragSourceKey === targetKey) return;
  
    // Swap lessons
    const srcLesson = state.timetable[dragSourceKey] || null;
    const dstLesson = state.timetable[targetKey] || null;
  
    state.timetable[dragSourceKey] = dstLesson;
    if (srcLesson) state.timetable[targetKey] = srcLesson;
    else delete state.timetable[targetKey];
  
    dragSourceKey = null;
    renderEditTimetable();
    renderViewTimetable();
  }
  
  // Generate + conflicts demo
  
  function generateTimetable() {
    // In a real system, here would be scheduling algorithm.
    // For demo we just re-init and show success.
    initTimetable();
    state.conflicts = []; // Assume perfect
    document.getElementById("generate-status").textContent = "Timetable generated successfully.";
    document.getElementById("conflicts-list").innerHTML = "";
    renderDashboard();
    renderEditTimetable();
    renderViewTimetable();
  
    state.notifications.push({
      date: new Date().toISOString().slice(0, 10),
      text: "Timetable regenerated by admin."
    });
    renderNotifications();
  }
  
  function checkConflicts() {
    // Very simple fake conflict check
    state.conflicts = [];
  
    // Example: if same teacher appears twice at same slot
    const teacherSlots = {};
    for (const key in state.timetable) {
      const lesson = state.timetable[key];
      if (!lesson) continue;
      const teacher = lesson.teacher;
      if (!teacherSlots[teacher]) teacherSlots[teacher] = new Set();
      if (teacherSlots[teacher].has(key)) {
        state.conflicts.push(`Teacher ${teacher} has duplicate lesson at ${key}.`);
      } else {
        teacherSlots[teacher].add(key);
      }
    }
  
    const statusEl = document.getElementById("generate-status");
    const list = document.getElementById("conflicts-list");
    list.innerHTML = "";
  
    if (state.conflicts.length === 0) {
      statusEl.textContent = "No conflicts found.";
    } else {
      statusEl.textContent = "Conflicts found:";
      state.conflicts.forEach(c => {
        const li = document.createElement("li");
        li.textContent = c;
        list.appendChild(li);
      });
    }
    renderDashboard();
  }
  
  // View timetable (read-only)
  
  function renderViewTimetable() {
    const mode = document.getElementById("view-mode").value;
    const value = document.getElementById("view-value").value.trim().toLowerCase();
    const container = document.getElementById("view-timetable-grid");
    container.innerHTML = "";
  
    container.appendChild(createHeaderCell(""));
    days.forEach(day => container.appendChild(createHeaderCell(day)));
  
    lessons.forEach(lesson => {
      const labelCell = document.createElement("div");
      labelCell.className = "timetable-cell";
      const span = document.createElement("div");
      span.className = "lesson-label";
      span.textContent = `L${lesson}`;
      labelCell.appendChild(span);
      container.appendChild(labelCell);
  
      days.forEach(day => {
        const key = `${day}-${lesson}`;
        const lessonObj = state.timetable[key];
        const cell = document.createElement("div");
        cell.className = "timetable-cell";
        if (lessonObj && matchesFilter(lessonObj, mode, value)) {
          cell.appendChild(createLessonCard(lessonObj));
        }
        container.appendChild(cell);
      });
    });
  }
  
  function matchesFilter(lesson, mode, value) {
    if (!value) return true;
    const v = value.toLowerCase();
    if (mode === "class") {
      return lesson.class.toLowerCase().includes(v);
    } else if (mode === "teacher") {
      return lesson.teacher.toLowerCase().includes(v);
    } else if (mode === "room") {
      return lesson.room.toLowerCase().includes(v);
    }
    return true;
  }
  
  // Notifications
  
  function renderNotifications() {
    const list = document.getElementById("notifications-list");
    list.innerHTML = "";
    state.notifications.slice().reverse().forEach(n => {
      const li = document.createElement("li");
      li.textContent = `${n.date}: ${n.text}`;
      list.appendChild(li);
    });
  }
  