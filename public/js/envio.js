import { flowEndpoint, auth } from './firebase-config.js';
import { showToast } from './toast.js';

export function setupEnvio() {
  const btnEnviar = document.getElementById("btnEnviar");
  const emailInput = document.getElementById("emailUsuario");
  const formActa = document.getElementById('formContainer');

  if (!btnEnviar || !emailInput || !formActa) {
    console.error("Elementos requeridos no encontrados en setupEnvio");
    return;
  }

  const validateEmail = (email) => {
    const allowedDomains = ["unisys.com", "bancolombia.com.co", "nequi.com", "grupocibest.com.co"];
    const emailRegex = /^[^@]+@[^@]+\.[^@]+$/;
    if (!email) return { isValid: false, message: "El email es requerido" };
    if (!emailRegex.test(email)) return { isValid: false, message: "Formato de email inválido" };
    if (!allowedDomains.includes(email.split("@")[1])) return { isValid: false, message: "Dominio no permitido" };
    return { isValid: true };
  };

  btnEnviar.addEventListener("click", async (e) => {
    e.preventDefault();
    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando…";

    try {
      const vEmail = validateEmail(emailInput.value.trim());
      if (!vEmail.isValid) {
        emailInput.focus();
        throw new Error(vEmail.message);
      }

      const equiposIn = window.getEquiposIn ? window.getEquiposIn() : [];
      const equiposOut = window.getEquiposOut ? window.getEquiposOut() : [];
      const currentUserEmail = auth.currentUser ? auth.currentUser.email : emailInput.value.trim();

      console.log("Equipos IN:", equiposIn);
      console.log("Equipos OUT:", equiposOut);

      // Validar que al menos una opción de envío esté presente
      if (equiposIn.length === 0 && equiposOut.length === 0) {
        throw new Error("Por favor, agrega al menos un equipo o marca una opción de no asignación/retiro.");
      }

      const emailContent = buildEmailContent(equiposIn, equiposOut, currentUserEmail);
      const itemsParaSharePoint = buildSharePointItems(emailInput.value.trim(), equiposIn, equiposOut, currentUserEmail);

      const response = await fetch(flowEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailDestinatario: emailInput.value.trim(),
          asunto: `Acta de Entrega - ${val("sucursalAdmin") || "Sucursal"} - OC: ${val("ordenCambio") || "Sin OC"}`,
          cuerpoHTML: emailContent,
          itemsParaSharePoint
        })
      });

      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
      }

      showToast("¡Correo y acta enviados correctamente!", 'success');
      formActa.reset();
      if (window.resetEquiposIn) window.resetEquiposIn();
      if (window.resetEquiposOut) window.resetEquiposOut();

    } catch (err) {
      console.error("Error al enviar:", err);
      showToast(`Error: ${err.message}`, 'error');
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = "Enviar";
    }
  });

  function val(id) {
    const element = document.getElementById(id);
    return element ? element.value || "" : "";
  }

  function buildEmailContent(equiposIn, equiposOut, currentUserEmail) {
    return `
      <div style="font-family:Arial, sans-serif;line-height:1.5;max-width:800px;margin:0 auto;">
        <p>Cordial saludo,</p>
        <p>Entrega de servicio en la sucursal <strong>${val("sucursalAdmin")}</strong></p>
        ${getEquiposSectionHTML("Equipos Asignados o Intervenidos", ["Elemento", "Placa In", "Serial In", "Usuario"], equiposIn)}
        ${getEquiposRetiradosHTML(equiposOut)}
        <h2 style="color:#2a5885">Observaciones:</h2>
        <p>${val("observaciones") || "No hay observaciones"}</p>
        <p>Orden de cambio: ${val("ordenCambio") || "No especificada"}</p>
        <p style="margin-top: 20px; font-size: 0.9em; color: #555;">---<br>Registro creado por: ${currentUserEmail}</p>
      </div>`;
  }

  function getEquiposRetiradosHTML(equiposOut) {
    if (equiposOut.length === 0) return "";
    return `<h2 style="color:#2a5885">Equipos Retirados</h2>` +
           getEquiposSectionHTML(null, ["Elemento", "Placa Out", "Serial Out", "Usuario"], equiposOut);
  }

  function getEquiposSectionHTML(title, headers, equipos) {
    if (!equipos || equipos.length === 0) return "";

    let thead = `<tr>${headers.map(h => `<th style="padding:8px;border:1px solid #ddd;">${h}</th>`).join("")}</tr>`;
    let tbody = equipos.map(equipo => `
      <tr>
        <td style="padding:8px;border:1px solid #ddd;">${equipo.tipo || ''}</td>
        <td style="padding:8px;border:1px solid #ddd;">${equipo.placa || ''}</td>
        <td style="padding:8px;border:1px solid #ddd;">${equipo.serial || ''}</td>
        <td style="padding:8px;border:1px solid #ddd;">${equipo.usuario || ''}</td>
      </tr>`).join('');

    const table = `
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;margin-bottom:15px;">
        <thead style="background:#f5f5f5;">${thead}</thead>
        <tbody>${tbody}</tbody>
      </table>`;

    return title ? `<h2 style="color:#2a5885">${title}</h2>${table}` : table;
  }

  function getSingleLineTableHTML(header, value) {
    if (!value) return "";
    return `
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;margin-bottom:15px;">
        <thead style="background:#f5f5f5;">
          <tr>
            <th style="padding:8px;border:1px solid #ddd;">${header}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:8px;border:1px solid #ddd;">${value}</td>
          </tr>
        </tbody>
      </table>`;
  }

  function buildSharePointItems(email, equiposIn, equiposOut, currentUserEmail) {
    const items = [];
    // const currentUserEmail = auth.currentUser ? auth.currentUser.email : email; // Already passed as argument

    const datosComunesBase = {
      Title: "Acta de Entrega Servicio",
      OC: val("ordenCambio") || "NA",
      "USUARIO DE RED": email,
      SUCURSAL: val("sucursalAdmin") || "NA",
      CODIGO_SUCURSAL: val("codSucursal") || "NA",
      Observacion: `${val("observaciones")}\n\n---\nRegistro creado por: ${currentUserEmail}`,
      "Respuesta del Colaborador": "NA",
      "Comentarios del Colaborador": "NA",
      "Respuesta del Ingeniero": "",
    };

    if (equiposIn.length > 0) {
        equiposIn.forEach(equipo => {
        const isPerifericoOrKit = equipo.placa === 'NA' && equipo.serial === 'NA';

        items.push({
            ...datosComunesBase,
            Movimiento: "Asignado",
            "TIPO EQUIPO": equipo.tipo || "NA",
            "PLACA IN": isPerifericoOrKit ? "NA" : (equipo.placa || "NA"),
            "SERIAL IN": isPerifericoOrKit ? "NA" : (equipo.serial || "NA"),
            "HOSTNAME IN": isPerifericoOrKit ? "NA" : (equipo.hostname || "NA"),
            "PLACA OUT": "NA",
            "SERIAL OUT": "NA",
            "HOSTNAME OUT": "NA",
            Estado: "Deployed",
            Periferico: isPerifericoOrKit && equipo.tipo !== 'Kit Tecnológico' ? equipo.tipo : "NA",
            Kit_tecnologico: equipo.tipo === 'Kit Tecnológico' ? "Si" : "No",
            Citag: equipo.ctlag || "",
            System_role: equipo.systemRole || "",
            AR: "NA", // Default para equipos asignados
            noAsigna: false,
            noRetira: false,
            Motivo: "NA",
        });
        });
    }

    if (equiposOut.length > 0) {
        equiposOut.forEach(equipo => {
            let currentMotivo = "NA";
            let currentAR = "NA";
            let currentNoAsigna = false;
            let currentNoRetira = false;

            if (equipo.tipo.startsWith("No se retira:")) {
                currentNoRetira = true;
                currentMotivo = equipo.motivoNoRetiro || "NA";
                currentAR = equipo.arSeleccionado || "NA";
            } else if (equipo.tipo === "No se asigna equipo") {
                currentNoAsigna = true;
            }

            items.push({
                ...datosComunesBase,
                Movimiento: "Retirado", // O el movimiento específico si es no se asigna
                "TIPO EQUIPO": equipo.tipo || "NA",
                "PLACA IN": "NA",
                "SERIAL IN": "NA",
                "HOSTNAME IN": "NA",
                "PLACA OUT": equipo.placa || "NA",
                "SERIAL OUT": equipo.serial || "NA",
                "HOSTNAME OUT": equipo.hostname || "NA",
                Estado: equipo.estado || "Transferred",
                Periferico: "NA",
                Kit_tecnologico: "No", // Asegurar que siempre esté presente
                Citag: "",
                System_role: "",
                AR: currentAR,
                noAsigna: currentNoAsigna,
                noRetira: currentNoRetira,
                Motivo: currentMotivo,
            });
        });
    }

    return items;
  }
}