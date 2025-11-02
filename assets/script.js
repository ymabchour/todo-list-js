// Tableau principal contenant toutes les tâches
let tasks = [];

// Variable utilisée pour savoir si on est en train de modifier une tâche existante
let editIndex = null;

// Filtre courant (toutes, à faire, terminées)
let currentFilter = "all";

// Terme recherché dans la barre de recherche
let searchTerm = "";

// Récupération de tous les éléments HTML nécessaires
const tasksContainer = document.getElementById("tasksContainer");
const addSection = document.getElementById("addTaskSection");
const inputTitle = document.getElementById("taskTitle");
const inputDate = document.getElementById("taskDate");
const addBtn = document.getElementById("addBtn");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const filterBtns = document.querySelectorAll(".filterBtn");
const searchInput = document.getElementById("searchInput");

// Retourne la date du jour au format ISO (AAAA-MM-JJ)
const todayISO = () => new Date().toISOString().split("T")[0];

// Convertit une date ISO (AAAA-MM-JJ) en format FR (JJ/MM/AAAA)
const formatDate = d => {
  if (!d) return new Date().toLocaleDateString("fr-FR");
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
};

// Convertit une date FR (JJ/MM/AAAA) en format ISO (AAAA-MM-JJ)
const convertToISO = d => {
  const [day, m, y] = d.split("/");
  return `${y}-${m}-${day}`;
};

// Charge les tâches depuis le localStorage ou retourne un tableau vide
const loadTasks = () => tasks = JSON.parse(localStorage.getItem("tasks")) ?? [];

// Sauvegarde le tableau des tâches dans le localStorage
const saveTasks = () => localStorage.setItem("tasks", JSON.stringify(tasks));

/**
 * Ajoute une nouvelle tâche ou met à jour une tâche existante.
 * - Si `editIndex` est défini, on modifie une tâche
 * - Sinon, on en crée une nouvelle
 */
function addTask() {
  const title = inputTitle.value.trim();
  const date = inputDate.value ? formatDate(inputDate.value) : formatDate(todayISO());
  
  // Si le champ titre est vide, on affiche un message d’erreur
  if (!title) return alert("Veuillez entrer une tâche !");

  // Si on modifie une tâche existante
  if (editIndex !== null) {
    tasks[editIndex] = { ...tasks[editIndex], title, date };
    editIndex = null;
    saveTaskBtn.textContent = "Ajouter";
  } 
  // Sinon, on ajoute une nouvelle tâche
  else {
    tasks.push({ title, date, isDone: false });
  }

  // Sauvegarde et mise à jour de l'affichage
  saveTasks();
  renderTasks();
  resetForm();
}

/**
 * Supprime une tâche après confirmation
 */
const deleteTask = i => {
  if (!confirm(`Supprimer "${tasks[i].title}" ?`)) return;
  tasks.splice(i, 1);
  saveTasks();
  renderTasks();
};

/**
 * Change l’état d’une tâche (faite / à faire)
 */
const toggleDone = i => {
  tasks[i].isDone = !tasks[i].isDone;
  saveTasks();
  renderTasks();
};

/**
 * Prépare le formulaire pour modifier une tâche existante
 */
const updateTask = i => {
  addSection.classList.add("show");
  inputTitle.value = tasks[i].title;
  inputDate.value = convertToISO(tasks[i].date);
  saveTaskBtn.textContent = "Modifier";
  editIndex = i;
};

/**
 * Réinitialise le formulaire d’ajout/modification
 */
const resetForm = () => {
  inputTitle.value = "";
  inputDate.value = todayISO();
  addSection.classList.remove("show");
};

/**
 * Gestion des filtres (tous / à faire / terminées)
 * On change le style du bouton actif et on relance l’affichage
 */
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

/**
 * Recherche dynamique dans les titres de tâches
 */
searchInput.addEventListener("input", e => {
  searchTerm = e.target.value.toLowerCase();
  renderTasks();
});

/**
 * Fonction principale d’affichage des tâches
 * Applique le filtre et le terme de recherche avant d’afficher la liste
 */
function renderTasks() {
  tasksContainer.innerHTML = "";

  // Filtrage selon le texte recherché et le statut de la tâche
  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(searchTerm);
    if (currentFilter === "done") return t.isDone && matchSearch;
    if (currentFilter === "todo") return !t.isDone && matchSearch;
    return matchSearch;
  });

  // Génération du HTML de chaque tâche
  filtered.forEach((task, i) => {
    tasksContainer.innerHTML += `
      <div class="tasks ${task.isDone ? "done" : ""}">
        <div class="task">
          <h3>${task.title}</h3>
          <p>${task.date}</p>
        </div>
        <div class="crudBtn">
          <button onclick="deleteTask(${i})" class="circular" style="background:#ff4d4d;">
            <span class="material-symbols-outlined">delete</span>
          </button>
          <button onclick="toggleDone(${i})" class="circular" style="background:${task.isDone ? '#2ecc71' : '#f39c12'};">
            <span class="material-symbols-outlined">${task.isDone ? 'check' : 'cancel'}</span>
          </button>
          <button onclick="updateTask(${i})" class="circular" style="background:#3498db;">
            <span class="material-symbols-outlined">edit</span>
          </button>
        </div>
      </div>`;
  });
}

/**
 * Ouverture/Fermeture du formulaire d’ajout
 */
addBtn.addEventListener("click", () => {
  addSection.classList.toggle("show");
  inputDate.value = todayISO();
  saveTaskBtn.textContent = "Ajouter";
  editIndex = null;
});

// Quand on clique sur le bouton "Ajouter" => on exécute addTask()
saveTaskBtn.addEventListener("click", addTask);

// Chargement initial des tâches et affichage
loadTasks();
renderTasks();
