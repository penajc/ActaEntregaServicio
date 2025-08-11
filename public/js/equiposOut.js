import { enviarPlacaAFlujoAzure } from './servicios.js';
import { showToast } from './toast.js';

let equipos = [];

export function setupEquiposOut() {
  const tablaEquipoOut = document.querySelector("#tablaEquipoOut tbody");
  const btnAgregarEquipoOut = document.getElementById("btnAgregarEquipoOut");
  const tipoRetiroSelect = document.getElementById("tipoRetiro");
  const motivoNoRetiroSelect = document.getElementById("motivoNoRetiro");
  const seleccioneARSelect = document.getElementById("seleccioneAR");

  btnAgregarEquipoOut.disabled = false;

  const actualizarTabla = () => {
    tablaEquipoOut.innerHTML = '';
    if (equipos.length === 0) {
      tablaEquipoOut.innerHTML = `<tr><td colspan="5">Sin datos aún</td></tr>`;
      return;
    }
    equipos.forEach((equipo, index) => {
      const nuevaFila = tablaEquipoOut.insertRow();
      nuevaFila.innerHTML = `
        <td>${equipo.tipo}</td>
        <td>${equipo.placa}</td>
        <td>${equipo.serial}</td>
        <td>${equipo.usuario}</td>
        <td><button class="btnEliminarOut" data-index="${index}"><i class="fas fa-trash-alt"></i></button></td>
      `;
    });
    tablaEquipoOut.querySelectorAll(".btnEliminarOut").forEach(btn => {
      btn.addEventListener("click", (e) => {
        equipos.splice(e.currentTarget.dataset.index, 1);
        actualizarTabla();
        showToast('Elemento retirado eliminado.', 'error');
      });
    });
  };

  function limpiarCampos(tipoRetiro) {
    if (tipoRetiro === 'equipoRetirado') {
      document.getElementById("usuarioRedRetirado").value = '';
      document.getElementById("placaRetirado").value = '';
      document.getElementById("serialRetirado").value = '';
      document.getElementById("tipoEquipoRetirado").value = '';
      document.getElementById("hostnameRetirado").value = '';
      document.getElementById("estadoRetirado").value = '';
    } else if (tipoRetiro === 'noRetira') {
      motivoNoRetiroSelect.value = '';
      seleccioneARSelect.value = '';
    } else if (tipoRetiro === 'noAsigna') {
      // No hay campos específicos que limpiar para 'noAsigna' en el formulario
    }
  }

  btnAgregarEquipoOut.addEventListener("click", (event) => {
    event.preventDefault();
    let equipo = {};
    let isValid = true;
    let errorMessage = "";

    const tipoRetiro = tipoRetiroSelect.value;

    if (tipoRetiro === 'equipoRetirado') {
      equipo = {
        placa: document.getElementById("placaRetirado").value.trim(),
        serial: document.getElementById("serialRetirado").value.trim(),
        tipo: document.getElementById("tipoEquipoRetirado").value.trim(),
        hostname: document.getElementById("hostnameRetirado").value.trim(),
        usuario: document.getElementById("usuarioRedRetirado").value.trim(),
        estado: document.getElementById("estadoRetirado").value.trim(),
      };
      
    } else if (tipoRetiro === 'noRetira') {
      const motivo = motivoNoRetiroSelect.value;
      const ar = seleccioneARSelect.value;
      if (!motivo) {
        isValid = false;
        errorMessage = "Por favor selecciona un motivo de no retiro.";
      }
      if (motivo === 'AR' && !ar) {
        isValid = false;
        errorMessage = "Por favor selecciona un AR.";
      }
      equipo = { tipo: `No se retira: ${motivo}` + (motivo === 'AR' ? ` - ${ar}` : ''), placa: 'NA', serial: 'NA', usuario: 'NA', estado: 'NA', motivoNoRetiro: motivo, arSeleccionado: ar };
    } else if (tipoRetiro === 'noAsigna') {
      equipo = { tipo: 'No se asigna equipo', placa: 'NA', serial: 'NA', usuario: 'NA', estado: 'NA' };
    }

    if (!isValid) {
      showToast(errorMessage, 'error');
      return;
    }

    equipos.push(equipo);
    actualizarTabla();
    limpiarCampos(tipoRetiro);
    showToast("Elemento agregado correctamente.", 'success');
  });

  document.getElementById("placaRetirado").addEventListener("change", async () => {
    const tipoRetiro = tipoRetiroSelect.value;
    if (tipoRetiro !== 'equipoRetirado') return; // Solo para equipos retirados

    const placa = document.getElementById("placaRetirado").value.trim();
    if (!placa) return;
    try {
      const datos = await enviarPlacaAFlujoAzure(placa);
      if (datos) {
        document.getElementById("serialRetirado").value = datos.serial || "";
        document.getElementById("tipoEquipoRetirado").value = datos.tipo || "";
      }
    } catch (error) {
      showToast("Error al consultar la placa.", 'error');
    }
  });

  const reset = () => {
      equipos = [];
      actualizarTabla();
      limpiarCampos(tipoRetiroSelect.value);
  };

  window.getEquiposOut = () => equipos;
  window.resetEquiposOut = reset;
}
