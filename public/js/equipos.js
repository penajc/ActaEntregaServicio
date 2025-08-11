import { enviarPlacaAFlujoAzure } from './servicios.js';
import { showToast } from './toast.js';

let equipos = [];

export function setupEquipos() {
  const btnAgregar = document.getElementById("btnAgregarEquipo");
  const tabla = document.querySelector("#tablaEquipos tbody");
  const tipoElementoSelect = document.getElementById('tipoElemento');

  btnAgregar.addEventListener("click", (event) => {
    event.preventDefault();

    const tipoElemento = tipoElementoSelect.value;
    let equipo = {};
    let isValid = true;
    let errorMessage = "";

    if (tipoElemento === 'equipo') {
      equipo = {
        placa: document.getElementById("placaEquipo").value.trim(),
        serial: document.getElementById("serialEquipo").value.trim(),
        tipo: document.getElementById("tipoEquipo").value.trim(),
        hostname: document.getElementById("hostnameEquipo").value.trim(),
        usuario: document.getElementById("usuarioRed").value.trim(),
        ctlag: document.getElementById("ctlag").value.trim(),
        systemRole: document.getElementById("systemRole").value.trim(),
      };
      if (!equipo.placa || !equipo.serial || !equipo.tipo || !equipo.hostname || !equipo.usuario || !equipo.ctlag || !equipo.systemRole) {
        isValid = false;
        errorMessage = "Por favor completa todos los campos obligatorios para el equipo.";
      }
    } else if (tipoElemento === 'periferico') {
      const perifericoSeleccionado = document.getElementById('listadoPerifericos').value;
      const usuarioPeriferico = document.getElementById('usuarioRedPeriferico').value.trim();

      if (!perifericoSeleccionado || !usuarioPeriferico) {
        isValid = false;
        errorMessage = "Por favor selecciona un periférico y especifica el usuario.";
      }
      equipo = {
        placa: 'NA',
        serial: 'NA',
        tipo: perifericoSeleccionado,
        hostname: 'NA',
        usuario: usuarioPeriferico,
        ctlag: '',
        systemRole: '',
      };
    } else if (tipoElemento === 'kitTecnologico') {
      const usuarioKitTecnologico = document.getElementById('usuarioRedKitTecnologico').value.trim();

      if (!usuarioKitTecnologico) {
        isValid = false;
        errorMessage = "Por favor especifica el usuario para el Kit Tecnológico.";
      }
      equipo = {
        placa: 'NA',
        serial: 'NA',
        tipo: 'Kit Tecnológico',
        hostname: 'NA',
        usuario: usuarioKitTecnologico,
        ctlag: '',
        systemRole: '',
      };
    }

    if (!isValid) {
      showToast(errorMessage, 'error');
      return;
    }

    equipos.push(equipo);
    actualizarTabla();
    limpiarCampos(tipoElemento);
    showToast("Elemento agregado correctamente.", 'success');
  });

  function actualizarTabla() {
    const filaSinDatos = tabla.querySelector("tr td[colspan]");
    if (filaSinDatos) {
      filaSinDatos.parentElement.remove();
    }

    // Limpiar tabla antes de agregar nuevos datos
    tabla.innerHTML = '';

    equipos.forEach((equipo, index) => {
      const nuevaFila = tabla.insertRow();
      nuevaFila.innerHTML = `
        <td>${equipo.tipo}</td>
        <td>${equipo.placa}</td>
        <td>${equipo.serial}</td>
        <td>${equipo.usuario}</td>
        <td><button class="btnEliminar" data-index="${index}"><i class="fas fa-trash-alt"></i></button></td>
      `;
    });

    if (equipos.length === 0) {
      const filaVacia = tabla.insertRow();
      filaVacia.innerHTML = `<td colspan="5">Sin datos aún</td>`;
    }

    // Añadir listeners a los botones de eliminar
    document.querySelectorAll('.btnEliminar').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = e.currentTarget.getAttribute('data-index');
        equipos.splice(index, 1);
        actualizarTabla();
        showToast('Elemento eliminado.', 'error');
      });
    });
  }

  function limpiarCampos(tipoElemento) {
    if (tipoElemento === 'equipo') {
      ["placaEquipo", "serialEquipo", "tipoEquipo", "hostnameEquipo", "usuarioRed", "ctlag", "systemRole"]
        .forEach(id => document.getElementById(id).value = "");
    } else if (tipoElemento === 'periferico') {
      document.getElementById('listadoPerifericos').value = '';
      document.getElementById('usuarioRedPeriferico').value = '';
    } else if (tipoElemento === 'kitTecnologico') {
      document.getElementById('usuarioRedKitTecnologico').value = '';
    }
  }

  const placaInput = document.getElementById("placaEquipo");
  placaInput.addEventListener("change", async () => {
    const tipoElemento = tipoElementoSelect.value;
    if (tipoElemento !== 'equipo') return; // Solo para equipos

    const placa = placaInput.value.trim();
    if (!placa) return;

    try {
      const datos = await enviarPlacaAFlujoAzure(placa);
      if (datos) {
        document.getElementById("serialEquipo").value = datos.serial || "";
        document.getElementById("tipoEquipo").value = datos.tipo || "";
      }
    } catch (error) {
      console.error("Error al consultar la placa:", error);
      showToast("Error al consultar la placa. Inténtalo de nuevo.", 'error');
    }
  });

  // Exportar los datos para que envio.js pueda usarlos
  const reset = () => {
    equipos = [];
    actualizarTabla();
    limpiarCampos(tipoElementoSelect.value); // Limpiar campos según el tipo actual
  };

  window.getEquiposIn = () => equipos;
  window.resetEquiposIn = reset;
}

