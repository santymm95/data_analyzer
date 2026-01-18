
  flatpickr("#fecha_inicio", {
    enableTime: true,
    time_24hr: true,        // Esto elimina el AM/PM y pone 13, 14, 15...
    dateFormat: "Y-m-d H:i", // Formato de envío de datos
  });


  document.addEventListener('DOMContentLoaded', function() {
    // Configuramos ambos inputs con la clase .datepicker
    flatpickr(".datepicker", {
        enableTime: true,
        dateFormat: "Y-m-d H:i", // Formato para el servidor
        time_24hr: true,         // <--- ESTO fuerzo las 24 horas
        locale: "es",            // Idioma español
        allowInput: true
    });
});