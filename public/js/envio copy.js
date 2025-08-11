import { flowEndpoint, auth } from './firebase-config.js';

// --- Función de notificación Toast (autónoma) ---
function showToast(message, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    // Crear el elemento toast si no existe
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);

    // Añadir estilos dinámicamente
    const style = document.createElement('style');
    style.textContent = `
      #toast {
        visibility: hidden;
        min-width: 250px;
        margin-left: -125px;
        background-color: #333;
        color: #fff;
        text-align: center;
        border-radius: 5px;
        padding: 16px;
        position: fixed;
        z-index: 1000;
        left: 50%;
        bottom: 30px;
        font-size: 17px;
        transition: visibility 0s, opacity 0.5s linear;
        opacity: 0;
        box-shadow: 0 0 10px rgba(0,0,0,0.5);
      }
      #toast.show { visibility: visible; opacity: 1; }
      #toast.error { background-color: #d9534f; }
      #toast.success { background-color: #5cb85c; }
    `;
    document.head.appendChild(style);
  }

  toast.textContent = message;
  toast.className = 'show ' + type;

  setTimeout(() => {
    toast.className = toast.className.replace('show', '');
  }, 3000);
}
// --- Fin de la función de notificación Toast ---

export function setupEnvio() {
  const btnEnviar  = document.getElementById("btnEnviar");
  const emailInput = document.getElementById("emailUsuario");

  const validateEmail = (email) => {
    const allowedDomains = ["unisys.com","bancolombia.com.co","nequi.com","grupocibest.com.co"];
    const emailRegex     = /^[^@]+@[^@]+\.[^@]+$/;
    if (!email) return { isValid: false, message: "El email es requerido" };
    if (!emailRegex.test(email)) return { isValid: false, message: "Formato de email inválido" };
    if (!allowedDomains.includes(email.split("@")[1])) return { isValid: false, message: "Dominio no permitido" };
    return { isValid: true };
  };

  emailInput.addEventListener("blur", () => {
    const v = validateEmail(emailInput.value.trim());
    emailInput.style.border = v.isValid ? "1px solid #ccc" : "1px solid red";
  });

  btnEnviar.addEventListener("click", async () => {
    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando…";
    try {
      const vEmail = validateEmail(emailInput.value.trim());
      if (!vEmail.isValid) { emailInput.focus(); throw new Error(vEmail.message); }

      const hasIn  = document.querySelectorAll("#tablaEquipos tbody tr:not(:has(td[colspan]))").length > 0;
      const hasOut = document.querySelectorAll("#tablaEquipoOut tbody tr:not(:has(td[colspan]))").length > 0;
      const noAsigna = document.getElementById("noAsigna").checked;
      const noRetira = document.getElementById("noRetira").checked;

      if (!hasIn && !noAsigna) throw new Error("Agrega equipo instalado o marca 'No se asigna equipo'");
      if (!hasOut && !noRetira) throw new Error("Agrega equipo retirado o marca 'No se retira equipo'");

      const emailContent = `
        <div style="font-family:Arial, sans-serif;line-height:1.5;max-width:800px;margin:0 auto;">
          <p>Cordial saludo,</p>
          <p>Entrega de servicio en la sucursal <strong>${val("sucursalAdmin")}</strong></p>
          ${getEquiposInstaladosHTML()}
          ${getEquiposRetiradosHTML()}
          <h2 style="color:#2a5885">Observaciones:</h2>
          <p>${val("observaciones") || "No hay observaciones"}</p>
          <p>Orden de cambio: ${val("ordenCambio") || "No especificada"}</p>
        </div>`;

      const itemsParaSharePoint = [];
      const currentUserEmail = auth.currentUser ? auth.currentUser.email : emailInput.value.trim();
      const datosComunes = {
        Title: "Acta de Entrega Servicio",
        OC:               val("ordenCambio") || "NA",
        "USUARIO DE RED": emailInput.value.trim(),
        SUCURSAL:         val("sucursalAdmin") || "NA",
        CODIGO_SUCURSAL:  val("codigoSucursal") || "NA",
        Observacion:      `${val("observaciones")}\n\n---\nRegistro creado por: ${currentUserEmail}`,
        "Respuesta del Colaborador":   val("respuestaColaborador") || "NA",
        "Comentarios del Colaborador": val("comentariosColaborador") || "NA",
        "Respuesta del Ingeniero": "",
        AR:            val("seleccioneAR") || "NA",
        Citag:         "",
        System_role:   "Puesto de Trabajo Standar",
        Kit_tecnologico:"No",
        noAsigna,
        noRetira
      };

      document.querySelectorAll("#tablaEquipos tbody tr:not(:has(td[colspan]))").forEach(row => {
        const cells = row.querySelectorAll("td");
        itemsParaSharePoint.push({
          ...datosComunes,
          Movimiento: "Asignado",
          "TIPO EQUIPO": cells[0]?.textContent.trim() || "NA",
          "PLACA IN":    cells[1]?.textContent.trim() || "NA",
          "SERIAL IN":   cells[2]?.textContent.trim() || "NA",
          "HOSTNAME IN": val("hostnameIn") || "NA",
          "PLACA OUT":   "NA",
          "SERIAL OUT":  "NA",
          "HOSTNAME OUT":"NA",
          Estado:        "Deployed",
          Periferico:    val("periferico") || "NA",
          Motivo:        "NA",
        });
      });

      document.querySelectorAll("#tablaEquipoOut tbody tr:not(:has(td[colspan]))").forEach(row => {
        const cells = row.querySelectorAll("td");
        itemsParaSharePoint.push({
          ...datosComunes,
          Movimiento: "Retirado",
          "TIPO EQUIPO": cells[0]?.textContent.trim() || "NA",
          "PLACA IN":    "NA",
          "SERIAL IN":   "NA",
          "HOSTNAME IN": "NA",
          "PLACA OUT":   cells[1]?.textContent.trim() || "NA",
          "SERIAL OUT":  cells[2]?.textContent.trim() || "NA",
          "HOSTNAME OUT": val("hostnameOut") || "NA",
          Estado:        "Transferred",
          Periferico:    "NA",
          Motivo:        val("motivoNoRetiro") || "NA",
        });
      });

      if (itemsParaSharePoint.length === 0 && (noAsigna || noRetira)) {
        itemsParaSharePoint.push(datosComunes);
      }

      const response = await fetch(flowEndpoint, {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({
          emailDestinatario: emailInput.value.trim(),
          asunto: `Acta de Entrega - ${val("sucursalAdmin") || "Sucursal"} - OC: ${val("ordenCambio") || "Sin OC"}`,
          cuerpoHTML: emailContent,
          itemsParaSharePoint
        })
      });

      if (!response.ok) throw new Error(`Error HTTP ${response.status}`);

      showToast("¡Correo y acta enviados correctamente!", 'success');
      resetFormulario();

    } catch (err) {
      console.error(err);
      showToast(`Error: ${err.message}`, 'error');
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = "Enviar";
    }
  });

  function val(id){ return document.getElementById(id)?.value || ""; }

  function resetFormulario() {
    document.getElementById('formActa').reset();
    document.querySelectorAll("#tablaEquipos tbody tr:not(:first-child)").forEach(row => row.remove());
    document.querySelectorAll("#tablaEquipoOut tbody tr:not(:first-child)").forEach(row => row.remove());
  }

  function getEquiposInstaladosHTML() {
    const rows = document.querySelectorAll("#tablaEquipos tbody tr:not(:has(td[colspan]))");
    if(!rows.length) return "";
    return tableHTML(rows, "Equipos Asignados o Intervenidos", ["Elemento","Placa In","Serial In","Usuario"]);
  }

  function getEquiposRetiradosHTML() {
    const noRetira = document.getElementById("noRetira").checked;
    let content = `<h2 style=\"color:#2a5885\">Equipos Retirados</h2>`;
    const rows = document.querySelectorAll("#tablaEquipoOut tbody tr:not(:has(td[colspan]))");

    if (noRetira) {
      content += `<p><strong>No se retira elemento.</strong> Motivo: ${val("motivoNoRetiro") || "No especificado"}</p>`;
    } else if (rows.length > 0) {
      content += tableHTML(rows, null, ["Elemento","Placa Out","Serial Out","Usuario"]);
    } else {
      return ""; // No mostrar la sección si no hay equipos y no se marcó la opción
    }
    return content;
  }

  function tableHTML(rows, title, headers){
    let thead = `<tr>${headers.map(h => `<th style=\"padding:8px;border:1px solid #ddd;\">${h}</th>`).join("")}</tr>`;
    let tbody = "";
    rows.forEach(r => {
      const c = r.querySelectorAll("td");
      tbody += `<tr>${[0,1,2,3].map(i => `<td style=\"padding:8px;border:1px solid #ddd;\">${c[i]?.textContent.trim()||""}</td>`).join("")}</tr>`;
    });
    let table = `<table border=\"1\" cellpadding=\"6\" cellspacing=\"0\" style=\"border-collapse:collapse;width:100%;margin-bottom:15px;\">
      <thead style=\"background:#f5f5f5;\">${thead}</thead><tbody>${tbody}</tbody>
    </table>`;
    return title ? `<h2 style=\"color:#2a5885\">${title}</h2>${table}` : table;
  }
}
