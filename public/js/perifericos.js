// perifericos.js

export function setupPerifericos() {
  const checkbox = document.getElementById("perifericos");
  const container = document.getElementById("listadoPerifericoContainer");
  const select = document.getElementById("listadoPerifericos");
  const seleccionados = document.getElementById("perifericosSeleccionados");
  const tabla = document.querySelector("#tablaEquipos tbody");
  
  // Elementos de equipos IN que queremos deshabilitar/opacar
  const equipoInputs = [
    "placaEquipo",
    "serialEquipo",
    "tipoEquipo",
    "hostnameEquipo",
    "usuarioRed",
    "ctlag",
    "systemRole"
  ].map(id => document.getElementById(id));
  const btnAgregarEquipo = document.getElementById("btnAgregarEquipo");

  const toggleEquiposSection = (disabled) => {
    const opacity = disabled ? 0.5 : 1;
    const pointerEvents = disabled ? "none" : "auto";
    
    // Aplicar estilos a los inputs
    equipoInputs.forEach(input => {
      input.style.opacity = opacity;
      input.disabled = disabled;
    });
    
    // Aplicar estilos al botón
    btnAgregarEquipo.style.opacity = opacity;
    btnAgregarEquipo.disabled = disabled;
    
    // También puedes agregar un estilo al fieldset o sección contenedora si lo deseas
    const fieldset = document.querySelector("fieldset#equiposFieldset"); // Ajusta este selector según tu HTML
    if (fieldset) {
      fieldset.style.opacity = opacity;
    }
  };

  checkbox.addEventListener("change", () => {
    container.style.display = checkbox.checked ? "block" : "none";
    if (!checkbox.checked) {
      Array.from(select.options).forEach(opt => opt.selected = false);
      seleccionados.textContent = "";
      tabla.querySelectorAll("tr.periferico").forEach(tr => tr.remove());
      toggleEquiposSection(false); // Habilitar sección de equipos
    }
  });

  select.addEventListener("change", () => {
    const values = Array.from(select.selectedOptions).map(opt => opt.value);
    seleccionados.textContent = "Seleccionados: " + (values.join(", ") || "Ninguno");

    tabla.querySelectorAll("tr.periferico").forEach(tr => tr.remove());
    const filaSinDatos = tabla.querySelector("tr td[colspan]");
    if (values.length > 0 && filaSinDatos) filaSinDatos.parentElement.remove();

    values.forEach(val => {
      const fila = tabla.insertRow();
      fila.classList.add("periferico");
      fila.innerHTML = `<td>${val}</td><td>NA</td><td>NA</td><td>NA</td><td><button class="btnEliminar"><i class="fas fa-trash-alt"></i></button></td>`;
      fila.querySelector(".btnEliminar").addEventListener("click", () => {
        fila.remove();
        Array.from(select.options).forEach(opt => {
          if (opt.value === val) opt.selected = false;
        });
        seleccionados.textContent = "Seleccionados: " + 
          (Array.from(select.selectedOptions).map(opt => opt.value).join(", ") || "Ninguno");
        
        // Si no hay periféricos seleccionados, habilitar equipos
        if (Array.from(select.selectedOptions).length === 0) {
          toggleEquiposSection(false);
        }
      });
    });

    if (values.length === 0) {
      const filaVacia = tabla.insertRow();
      filaVacia.innerHTML = `<td colspan="5">Sin datos</td>`;
      toggleEquiposSection(false); // Habilitar sección de equipos
    } else {
      toggleEquiposSection(true); // Deshabilitar sección de equipos
    }
  });
}