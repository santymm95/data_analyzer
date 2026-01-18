document.addEventListener('DOMContentLoaded', function() {
  const searchInput = document.getElementById('table-search');
  const tablesList = document.getElementById('tables-list');
  const tablesCount = document.getElementById('tables-count');
  const noResults = document.getElementById('no-results');
  const tableItems = document.querySelectorAll('.table-item');
  const totalTables = tableItems.length;
  
  // Actualizar contador inicial
  updateTablesCount(totalTables, totalTables);
  
  // Función para filtrar tablas
  function filterTables(searchTerm) {
    searchTerm = searchTerm.toLowerCase().trim();
    let visibleCount = 0;
    
    tableItems.forEach(item => {
      const tableName = item.dataset.tableName.toLowerCase();
      const tableCard = item.querySelector('.table-card');
      const tableNameSpan = item.querySelector('.table-name');
      
      // Restaurar texto original si estaba resaltado
      const originalText = tableNameSpan.dataset.originalText || tableNameSpan.textContent;
      tableNameSpan.textContent = originalText;
      tableNameSpan.dataset.originalText = originalText;
      
      if (searchTerm === '') {
        // Mostrar todas las tablas
        item.classList.remove('hidden');
        item.classList.remove('highlight');
        visibleCount++;
      } else if (tableName.includes(searchTerm)) {
        // Mostrar y resaltar coincidencia
        item.classList.remove('hidden');
        item.classList.add('highlight');
        visibleCount++;
        
        // Resaltar texto coincidente (opcional)
        highlightText(tableNameSpan, searchTerm);
      } else {
        // Ocultar
        item.classList.add('hidden');
        item.classList.remove('highlight');
      }
    });
    
    // Actualizar contador
    updateTablesCount(visibleCount, totalTables);
    
    // Mostrar/ocultar mensaje de no resultados
    if (visibleCount === 0 && searchTerm !== '') {
      noResults.style.display = 'block';
    } else {
      noResults.style.display = 'none';
    }
  }
  
  // Función para resaltar texto coincidente
  function highlightText(element, searchTerm) {
    const originalText = element.dataset.originalText || element.textContent;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const highlightedText = originalText.replace(
      regex, 
      '<span class="highlight-text">$1</span>'
    );
    element.innerHTML = highlightedText;
  }
  
  // Función para actualizar contador
  function updateTablesCount(visible, total) {
    if (visible === total) {
      tablesCount.innerHTML = `${total} tablas`;
    } else {
      tablesCount.innerHTML = 
        `<span class="filtered-count">${visible}</span> de ${total} tablas`;
    }
  }
  
  // Event listener para el buscador
  searchInput.addEventListener('input', function() {
    filterTables(this.value);
  });
  
  // Event listener para tecla Escape
  searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      this.value = '';
      filterTables('');
      this.blur();
    }
  });
  
  // Clear button functionality (si usas la opción)
  const clearBtn = document.querySelector('.search-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      searchInput.value = '';
      filterTables('');
      searchInput.focus();
    });
  }
  
  // Guardar texto original de cada tabla
  tableItems.forEach(item => {
    const tableNameSpan = item.querySelector('.table-name');
    tableNameSpan.dataset.originalText = tableNameSpan.textContent;
  });
});

// Agregar al script existente (después de cargar columnas)
function setupColumnsSearch() {
  const searchInput = document.getElementById('columns-search');
  const clearBtn = document.querySelector('.search-clear');
  const columnsList = document.getElementById('sidebar-columns-list');
  const noResults = document.getElementById('no-columns-found');
  const selectedCount = document.getElementById('selected-count');
  const totalColumns = document.getElementById('total-columns');
  const visibleColumns = document.getElementById('visible-columns');
  const filteredSelected = document.getElementById('filtered-selected');
  const applyCount = document.getElementById('apply-count');
  
  let allColumns = [];
  let currentColumns = [];
  
  // Funciones de utilidad
  function updateCounters() {
    const visibleItems = document.querySelectorAll('.column-filter-item:not(.hidden)');
    const selectedItems = document.querySelectorAll('.column-filter-item:not(.hidden) .column-checkbox:checked');
    const allSelected = document.querySelectorAll('.column-checkbox:checked');
    
    // Actualizar contadores
    selectedCount.textContent = allSelected.length;
    totalColumns.textContent = allColumns.length;
    visibleColumns.textContent = visibleItems.length;
    filteredSelected.textContent = selectedItems.length;
    applyCount.textContent = allSelected.length;
    
    // Actualizar botón de aplicar
    const applyBtn = document.getElementById('apply-filters-btn');
    if (allSelected.length === 0) {
      applyBtn.disabled = true;
      applyBtn.style.opacity = '0.6';
      applyBtn.style.cursor = 'not-allowed';
    } else {
      applyBtn.disabled = false;
      applyBtn.style.opacity = '1';
      applyBtn.style.cursor = 'pointer';
    }
  }
  
  function filterColumns(searchTerm) {
    searchTerm = searchTerm.toLowerCase().trim();
    let visibleCount = 0;
    
    document.querySelectorAll('.column-filter-item').forEach(item => {
      const columnName = item.dataset.column.toLowerCase();
      const label = item.querySelector('label');
      const columnText = label.querySelector('.column-text') || label;
      
      // Restaurar texto original
      const originalText = columnText.dataset.originalText || columnText.textContent;
      columnText.textContent = originalText;
      columnText.dataset.originalText = originalText;
      
      if (searchTerm === '') {
        // Mostrar todas las columnas
        item.classList.remove('hidden');
        item.classList.remove('highlight');
        visibleCount++;
      } else if (columnName.includes(searchTerm)) {
        // Mostrar y resaltar
        item.classList.remove('hidden');
        item.classList.add('highlight');
        visibleCount++;
        
        // Resaltar texto coincidente
        highlightColumnText(columnText, searchTerm, originalText);
      } else {
        // Ocultar
        item.classList.add('hidden');
        item.classList.remove('highlight');
      }
    });
    
    // Mostrar/ocultar mensaje de no resultados
    if (visibleCount === 0 && searchTerm !== '') {
      noResults.style.display = 'block';
      columnsList.style.display = 'none';
    } else {
      noResults.style.display = 'none';
      columnsList.style.display = 'block';
    }
    
    updateCounters();
  }
  
  function highlightColumnText(element, searchTerm, originalText) {
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const highlightedText = originalText.replace(
      regex, 
      '<span class="highlight-text">$1</span>'
    );
    
    // Separar nombre de columna y tipo
    const parts = highlightedText.split(/(?=\s+<span class="column-type-badge)/);
    if (parts.length > 1) {
      element.innerHTML = `<span class="column-text">${parts[0]}</span> ${parts[1]}`;
    } else {
      element.innerHTML = `<span class="column-text">${highlightedText}</span>`;
    }
  }
  
  // Event listeners
  searchInput.addEventListener('input', function() {
    filterColumns(this.value);
    clearBtn.style.display = this.value ? 'flex' : 'none';
  });
  
  clearBtn.addEventListener('click', function() {
    searchInput.value = '';
    filterColumns('');
    searchInput.focus();
    clearBtn.style.display = 'none';
  });
  
  searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      this.value = '';
      filterColumns('');
      clearBtn.style.display = 'none';
    }
  });
  
  // Escuchar cambios en checkboxes
  document.addEventListener('change', function(e) {
    if (e.target.classList.contains('column-checkbox')) {
      updateCounters();
      updateSelectAllCheckbox();
    }
  });
  
  // Botones de acciones rápidas
  document.getElementById('select-all-btn').addEventListener('click', function() {
    document.querySelectorAll('.column-filter-item:not(.hidden) .column-checkbox').forEach(cb => {
      cb.checked = true;
      cb.indeterminate = false;
    });
    updateCounters();
  });
  
  document.getElementById('select-none-btn').addEventListener('click', function() {
    document.querySelectorAll('.column-filter-item:not(.hidden) .column-checkbox').forEach(cb => {
      cb.checked = false;
      cb.indeterminate = false;
    });
    updateCounters();
  });
  
  document.getElementById('select-numeric-btn').addEventListener('click', function() {
    document.querySelectorAll('.column-filter-item:not(.hidden)').forEach(item => {
      const badge = item.querySelector('.column-type-badge');
      const checkbox = item.querySelector('.column-checkbox');
      if (badge && badge.classList.contains('number')) {
        checkbox.checked = true;
      }
    });
    updateCounters();
  });
  
  // Función para actualizar checkbox "Seleccionar todos"
  function updateSelectAllCheckbox() {
    const visibleCheckboxes = document.querySelectorAll('.column-filter-item:not(.hidden) .column-checkbox');
    const allChecked = visibleCheckboxes.length > 0 && 
                      Array.from(visibleCheckboxes).every(cb => cb.checked);
    const noneChecked = visibleCheckboxes.length > 0 && 
                       Array.from(visibleCheckboxes).every(cb => !cb.checked);
    
    // Podrías agregar un checkbox "Seleccionar todos visibles" si quieres
  }
  
  // Inicializar cuando se cargan columnas
  function initColumnsSearch(columns) {
    allColumns = columns;
    currentColumns = columns;
    updateCounters();
    
    // Guardar texto original de cada columna
    document.querySelectorAll('.column-filter-item').forEach(item => {
      const label = item.querySelector('label');
      const textElement = label.querySelector('.column-text') || label;
      textElement.dataset.originalText = textElement.textContent.trim();
    });
  }
  
  // Exponer función para inicializar
  window.initColumnsSearch = initColumnsSearch;
}

// Llamar a setupColumnsSearch cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', setupColumnsSearch);

// Modificar la función loadTableColumns para usar el buscador
async function loadTableColumns(tableName) {
  try {
    const res = await fetch(`/columnas/${tableName}`);
    const columns = await res.json();

    let html = '';
    
    // Agregar cada columna con su tipo
    columns.forEach(column => {
      const columnId = `col_${tableName}_${column}`;
      const columnType = getColumnType(column);
      const tableData = selectedTables.get(tableName);
      const selectedColumns = tableData ? tableData.columns : new Set();
      const isChecked = selectedColumns.has(column);

      html += `
      <div class="column-filter-item" data-column="${column}">
        <input type="checkbox"
               id="${columnId}"
               data-table="${tableName}"
               data-column="${column}"
               class="column-checkbox"
               ${isChecked ? 'checked' : ''}>
        <label for="${columnId}">
          <span class="column-text">${column}</span>
          <span class="column-type-badge ${columnType}">${columnType}</span>
        </label>
      </div>`;
    });

    document.getElementById('sidebar-columns-list').innerHTML = html;
    
    // Inicializar buscador
    if (window.initColumnsSearch) {
      window.initColumnsSearch(columns);
    }
    
    // Actualizar contadores
    updateColumnStats(tableName, columns.length);

  } catch (error) {
    document.getElementById('sidebar-columns-list').innerHTML = `
      <div class="error-state" style="color: var(--text-muted); padding: 40px; text-align: center;">
        Error al cargar columnas
      </div>
    `;
  }
}

// Función para actualizar estadísticas
function updateColumnStats(tableName, total) {
  const tableData = selectedTables.get(tableName);
  const selected = tableData ? tableData.columns.size : 0;
  
  // Actualizar título
  document.getElementById('sidebar-table-name').textContent = 
    `${tableName} (${selected}/${total})`;
}