document.addEventListener("DOMContentLoaded", () => {
  const data = sessionStorage.getItem("tabla_filtrada");
  if (!data) return;

  const { tabla, columnas, filas } = JSON.parse(data);

  document.getElementById("titulo-tabla").textContent =
    `${tabla} – Vista completa`;

  const thead = document.getElementById("thead");
  const tbody = document.getElementById("tbody");

  thead.innerHTML = `
    <tr>
      <th>Intervalo</th>
      ${columnas.map(c => `<th>${c}</th>`).join("")}
    </tr>
  `;

  filas.forEach(row => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.intervalo || ""}</td>
      ${columnas.map(c => `<td>${row[c] || ""}</td>`).join("")}
    `;
    tbody.appendChild(tr);
  });
});
document.querySelectorAll('.ver-completa-btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    e.preventDefault();

    const tabla = this.dataset.tabla;

    const fechaInicio = document.getElementById('fecha_inicio').value;
    const fechaFin = document.getElementById('fecha_fin').value;
    const granularidad = document.getElementById('granularidad').value;

    if (!selectedTables.has(tabla)) {
      alert('No hay columnas seleccionadas');
      return;
    }

    const columnas = Array.from(selectedTables.get(tabla).columns);

    const params = new URLSearchParams();
    params.append('fecha_inicio', fechaInicio);
    params.append('fecha_fin', fechaFin);
    params.append('granularidad', granularidad);

    columnas.forEach(col => {
      params.append('columnas', col);
    });

    const url = `/tabla/${tabla}?${params.toString()}`;
    window.open(url, '_blank');
  });
});
