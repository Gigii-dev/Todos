const translations = {
    en: {
        language: "العربية",
        subtitle: "Make today count.",
        addLabel: "What needs to get done?",
        placeholder: "Write your next task...",
        addTask: "Add Task",
        saveChanges: "Save Changes",
        overview: "Your Overview",
        overviewSubtitle: "Small steps lead to big results.",
        total: "Total Tasks",
        completed: "Completed",
        remaining: "Remaining",
        progress: "Overall Progress",
        myTasks: "My Tasks",
        tasksSubtitle: "Keep your focus on what matters.",
        all: "All",
        active: "Active",
        completedFilter: "Completed",
        emptyAll: "No tasks yet. Add your first task!",
        emptyActive: "You have no active tasks. Great job!",
        emptyCompleted: "No completed tasks yet.",
        footer: "Built with ❤️",
        edit: "Edit task",
        delete: "Delete task"
    },

    ar: {
        language: "English",
        subtitle: "رتّبي يومك، مهمة وراء مهمة.",
        addLabel: "ما المهام التي ترغب في إنجازها؟",
        placeholder: "اكتب مهمتك هنا...",
        addTask: "إضافة مهمة",
        saveChanges: "حفظ التعديلات",
        overview: "نظرة عامة",
        overviewSubtitle: "خطوات صغيرة تصنع إنجازات كبيرة.",
        total: "كل المهام",
        completed: "المكتملة",
        remaining: "المتبقية",
        progress: "نسبة الإنجاز",
        myTasks: "مهامي",
        tasksSubtitle: "ركّز على الأشياء المهمة.",
        all: "الكل",
        active: "غير المكتملة",
        completedFilter: "المكتملة",
        emptyAll: "لا توجد مهام حاليًا. أضف مهمتك الأولى!",
        emptyActive: "لا توجد مهام متبقية، أحسنت!",
        emptyCompleted: "لم يتم إنجاز أي مهمة حتى الآن.",
        footer: "❤️ Built with",
        edit: "تعديل المهمة",
        delete: "حذف المهمة"
    }
};

let currentLanguage = localStorage.getItem("todoLanguage") || "ar";

function applyLanguage() {
    const t = translations[currentLanguage];

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
        currentLanguage === "ar" ? "rtl" : "ltr";

    document.getElementById("languageBtn").textContent =
        t.language + " 🌐";

    document.querySelector('[data-i18n="subtitle"]').textContent =
        t.subtitle;

    document.querySelector('#todoForm label').textContent =
        t.addLabel;

    document.getElementById("todoInput").placeholder =
        t.placeholder;

    document.querySelector(".statsSection h2").textContent =
        t.overview;

    document.querySelector(".statsSection .sectionHeading p").textContent =
        t.overviewSubtitle;

    document.querySelectorAll(".statCard p")[0].textContent = t.total;
    document.querySelectorAll(".statCard p")[1].textContent = t.completed;
    document.querySelectorAll(".statCard p")[2].textContent = t.remaining;

    document.querySelector(".progressInfo span:first-child").textContent =
        t.progress;

    document.querySelector(".tasksSection h2").textContent =
        t.myTasks;

    document.querySelector(".tasksSection .sectionHeading p").textContent =
        t.tasksSubtitle;

    const filterLabels = {
        all: t.all,
        active: t.active,
        completed: t.completedFilter
    };

    document.querySelectorAll(".filterBtn").forEach(button => {
        button.textContent = filterLabels[button.dataset.filter];
    });

    document.querySelector("footer p").textContent = t.footer;

    const addButton = document.querySelector("#addBtn span");

    addButton.textContent = editingId !== null
        ? t.saveChanges
        : t.addTask;

    updateUI();
}

document.getElementById("languageBtn").addEventListener("click", () => {
    currentLanguage = currentLanguage === "ar" ? "en" : "ar";

    localStorage.setItem("todoLanguage", currentLanguage);

    applyLanguage();
});

const todoForm = document.getElementById('todoForm');
const textarea = document.getElementById('todoInput');
const todoContainer = document.getElementById('todoContainer');

const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');

const progressText = document.getElementById('progressText');
const progressFill = document.getElementById('progressFill');
const progressBar = document.getElementById('progressBar');

const filterBtns = document.querySelectorAll('.filterBtn');

let todoList = [];
let currentFilter = 'all';
let editingId = null;


function initialLoad() {
    try {
        const savedData = JSON.parse(localStorage.getItem('todos'));

        if (savedData && Array.isArray(savedData.todoList)) {
            todoList = savedData.todoList.map((todo, index) => {
                if (typeof todo === 'string') {
                    return {
                        id: `old-${index}`,
                        text: todo,
                        completed: false
                    };
                }

                return {
                    id: todo.id ?? `old-${index}`,
                    text: todo.text ?? '',
                    completed: Boolean(todo.completed)
                };
            });
        }
    } catch (error) {
        console.error('Could not load saved tasks:', error);
        todoList = [];
    }

    updateUI();
}

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify({ todoList }));
}


todoForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const text = textarea.value.trim();

    if (!text) {
        textarea.focus();
        return;
    }

    if (editingId !== null) {
        const task = todoList.find(todo => todo.id === editingId);

        if (task) {
            task.text = text;
        }

        editingId = null;
        document.querySelector('#addBtn span').textContent = 'Add Task';
        document.querySelector('#addBtn i').className = 'fa-solid fa-plus';
    } else {
        todoList.push({
            id: Date.now(),
            text: text,
            completed: false
        });
    }

    textarea.value = '';
    saveTodos();
    updateUI();
});


function editTodo(id) {
    const task = todoList.find(todo => todo.id === id);

    if (!task) return;

    textarea.value = task.text;
    editingId = id;

    document.querySelector('#addBtn span').textContent = 'Save Changes';
    document.querySelector('#addBtn i').className = 'fa-solid fa-check';

    textarea.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteTodo(id) {
    todoList = todoList.filter(todo => todo.id !== id);

    if (editingId === id) {
        editingId = null;
        textarea.value = '';

        document.querySelector('#addBtn span').textContent = 'Add Task';
        document.querySelector('#addBtn i').className = 'fa-solid fa-plus';
    }

    saveTodos();
    updateUI();
}

function toggleTodo(id) {
    const task = todoList.find(todo => todo.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTodos();
    updateUI();
}

filterBtns.forEach(button => {
    button.addEventListener('click', function () {
        currentFilter = button.dataset.filter;

        filterBtns.forEach(btn => {
            const isActive = btn === button;

            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });

        updateUI();
    });
});


function updateStats() {
    const total = todoList.length;

    const completed = todoList.filter(todo => todo.completed).length;

    const remaining = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalCount.textContent = total;
    completedCount.textContent = completed;
    remainingCount.textContent = remaining;

    progressText.textContent = `${progress}%`;
    progressFill.style.width = `${progress}%`;
    progressBar.setAttribute('aria-valuenow', progress);
}


function updateUI() {
    updateStats();

    let filteredTodos = todoList;

    if (currentFilter === 'active') {
        filteredTodos = todoList.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todoList.filter(todo => todo.completed);
    }

    todoContainer.replaceChildren();

    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'emptyMessage';

        const icon = document.createElement('i');
        icon.className = currentFilter === 'completed'
            ? 'fa-solid fa-circle-check'
            : 'fa-solid fa-clipboard-list';

        const message = document.createElement('p');

        const t = translations[currentLanguage];

        if (currentFilter === 'completed') {
            message.textContent = t.emptyCompleted;
        } else if (currentFilter === 'active') {
            message.textContent = t.emptyActive;
        } else {
            message.textContent = t.emptyAll;
        }

        emptyMessage.append(icon, message);
        todoContainer.appendChild(emptyMessage);
        saveTodos();
        return;
    }

    filteredTodos.forEach(todo => {
        const todoElement = document.createElement('div');
        todoElement.className = 'todo';

        if (todo.completed) {
            todoElement.classList.add('completed');
        }

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'taskCheckbox';
        checkbox.checked = todo.completed;
        checkbox.setAttribute('aria-label', 'Mark task as completed');

        checkbox.addEventListener('change', () => {
            toggleTodo(todo.id);
        });

        const taskText = document.createElement('p');
        taskText.className = 'taskText';
        taskText.textContent = todo.text;

        const taskContent = document.createElement('div');
        taskContent.className = 'taskContent';
        taskContent.append(checkbox, taskText);

        const btnContainer = document.createElement('div');
        btnContainer.className = 'btnContainer';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'iconBtn';
        editBtn.setAttribute(
            'aria-label',
            translations[currentLanguage].edit
        );
        editBtn.title = translations[currentLanguage].edit;

        const editIcon = document.createElement('i');
        editIcon.className = 'fa-solid fa-pen-to-square';
        editBtn.appendChild(editIcon);

        editBtn.addEventListener('click', () => {
            editTodo(todo.id);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'iconBtn deleteBtn';
        deleteBtn.setAttribute(
            'aria-label',
            translations[currentLanguage].delete
        );
        deleteBtn.title = translations[currentLanguage].delete;

        const deleteIcon = document.createElement('i');
        deleteIcon.className = 'fa-solid fa-trash';
        deleteBtn.appendChild(deleteIcon);

        deleteBtn.addEventListener('click', () => {
            deleteTodo(todo.id);
        });

        btnContainer.append(editBtn, deleteBtn);
        todoElement.append(taskContent, btnContainer);
        todoContainer.appendChild(todoElement);
    });

    saveTodos();
}

initialLoad();
