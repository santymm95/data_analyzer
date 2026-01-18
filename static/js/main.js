 
/* =========================================================
   VARIABLES GLOBALES
========================================================= */

// -------- PAGINACIÓN --------
const tableStates = {};

// -------- GESTIÓN DE TABLAS --------
const selectedTablesContainer = document.getElementById("selected-tables-container");
const resultsSection = document.getElementById("results-section");
const initialState = document.getElementById("initial-state");
const filtersSidebar = document.getElementById("filters-sidebar");
const sidebarColumnsList = document.getElementById("sidebar-columns-list");
const sidebarTableName = document.getElementById("sidebar-table-name");
const closeFiltersBtn = document.getElementById("close-filters-btn");
const applyFiltersBtn = document.getElementById("apply-filters-btn");
const overlay = document.getElementById("overlay");
const mainForm = document.getElementById("main-form");
const exportExcelBtn = document.getElementById("export-excel-btn");
const exportStatus = document.getElementById("export-status");

let selectedTables = new Map();
let currentTableEditing = null;

/* =========================================================
   INICIALIZACIÓN DESDE BACKEND (JINJA)
========================================================= */

// Estados de paginación
{% for tabla, datos in datos_por_tabla.items() %}
initTableState('{{ tabla }}', {{ columnas_seleccionadas[tabla]|tojson|safe }});
{% endfor %}

// Tablas seleccionadas
{% for tabla, cols in columnas_seleccionadas.items() %}
selectedTables.set("{{ tabla }}", {
  element: document.querySelector('[data-table="{{ tabla }}"]'),
  columns: new Set([{% for c in cols %}"{{ c }}",{% endfor %}])
});
{% endfor %}

/* =========================================================
   DOM READY
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  // Toggle de tablas
  document.querySelectorAll(".table-header").forEach(header => {
    const tableName = header.dataset.table;
    header.addEventListener("click", () => toggleTable(tableName));
  });

  // Checkboxes de tablas
  document.querySelectorAll(".table-checkbox").forEach(checkbox => {
    checkbox.addEventListener("change", function () {
      const tableName = this.value;

      if (this.checked) {
        if (!selectedTables.has(tableName)) {
          selectedTables.set(tableName, { element: null, columns: new Set() });
        }
        updateSelectedTableCard(tableName);
        openFiltersSidebar(tableName);
      } else {
        removeTable(tableName);
      }

      updateUI();
    });
  });

  // Sidebar
  closeFiltersBtn.addEventListener("click", closeFiltersSidebar);
  overlay.addEventListener("click", closeFiltersSidebar);
  applyFiltersBtn.addEventListener("click", applySelectedFilters);
  document.addEventListener("keydown", e => e.key === "Escape" && closeFiltersSidebar());

  setupExistingButtons();
  updateUI();
  updateExportButton();
});

/* =========================================================
   PAGINACIÓN
========================================================= */

function initTableState(tableName, columns) {
  const allRows = [];
  document.querySelectorAll(`[data-table="${tableName}"].all-data-row`).forEach(row => {
    const cells = row.querySelectorAll("td");
    const rowData = { intervalo: cells[0]?.textContent || "" };

    columns.forEach((col, i) => {
      rowData[col] = cells[i + 1]?.textContent || "";
    });

    allRows.push(rowData);
  });

  tableStates[tableName] = {
    allRows,
    columns,
    currentPage: 1,
    rowsPerPage: 250,
    totalRows: allRows.length,
    totalPages: Math.ceil(allRows.length / 250),
    sortColumn: null,
    sortDirection: "asc",
    isSorted: false,
    isExpanded: false
  };

  updateTableStats(tableName);
  updateTablePaginationButtons(tableName);
}

function toggleTable(tableName) {
  const state = tableStates[tableName];
  const content = document.getElementById(`table-content-${tableName}`);
  const panel = document.getElementById(`pagination-panel-${tableName}`);
  const icon = document.getElementById(`toggle-icon-${tableName}`);

  state.isExpanded = !state.isExpanded;

  content.style.display = state.isExpanded ? "block" : "none";
  panel.style.display = state.isExpanded ? "flex" : "none";
  icon.textContent = state.isExpanded ? "▲" : "▼";

  if (state.isExpanded) loadTablePage(tableName, state.currentPage);
}

function loadTablePage(tableName, page) {
  const state = tableStates[tableName];
  const tbody = document.getElementById(`table-body-${tableName}`);
  if (!tbody) return;

  tbody.querySelectorAll("tr:not(.all-data-row)").forEach(r => r.remove());

  const start = (page - 1) * state.rowsPerPage;
  const end = state.rowsPerPage === 0 ? state.totalRows : start + state.rowsPerPage;

  state.allRows.slice(start, end).forEach(row => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td class="interval-cell">${row.intervalo}</td>` +
      state.columns.map(c => `<td>${row[c] || ""}</td>`).join("");
    tbody.appendChild(tr);
  });
}

/* =========================================================
   COLUMNAS / SIDEBAR
========================================================= */

const columnTypes = {
  temperatura: "number",
  humedad: "number",
  presion: "number",
  fecha: "date",
  hora: "time",
  timestamp: "datetime",
  id: "integer",
  valor: "number"
};

function getColumnType(name) {
  name = name.toLowerCase();
  for (const key in columnTypes) if (name.includes(key)) return columnTypes[key];
  return "string";
}

function openFiltersSidebar(tableName) {
  currentTableEditing = tableName;
  sidebarTableName.textContent = `Columnas de ${tableName}`;
  filtersSidebar.classList.add("active");
  overlay.classList.add("active");
  loadTableColumns(tableName);
}

function closeFiltersSidebar() {
  filtersSidebar.classList.remove("active");
  overlay.classList.remove("active");
  currentTableEditing = null;
}

/* =========================================================
   UI
========================================================= */

function updateUI() {
  const hasTables = selectedTables.size > 0;
  selectedTablesContainer.style.display = hasTables ? "grid" : "none";
  resultsSection.style.display = hasTables ? "block" : "none";
  if (initialState) initialState.style.display = hasTables ? "none" : "flex";
}

/* =========================================================
   EXPORTACIÓN
========================================================= */

function updateExportButton() {
  exportExcelBtn.disabled = {% if datos_por_tabla %}false{% else %}true{% endif %};
}

exportExcelBtn.addEventListener("click", exportToExcel);

/* =========================================================
   FORMULARIO
========================================================= */

mainForm.addEventListener("submit", prepareFormForSubmit);
 
function abrirTablaCompleta(tableName) {
  const state = tableStates[tableName];
  if (!state) return;

  sessionStorage.setItem(
    "tabla_filtrada",
    JSON.stringify({
      tabla: tableName,
      columnas: state.columns,
      filas: state.allRows
    })
  );

  window.open("/ver_tabla_completa", "_blank");
}
