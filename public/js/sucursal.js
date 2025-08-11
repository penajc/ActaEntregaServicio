// sucursal.js

import { enviarCodigoAFlujoAzure } from './servicios.js';

export function setupSucursal() {
  const codigoInput = document.getElementById("codSucursal");
  codigoInput.addEventListener("change", async () => {
    const codigo = codigoInput.value.trim();
    if (!codigo) return;
    const datos = await enviarCodigoAFlujoAzure(codigo);
    if (datos) {
      document.getElementById("sucursalAdmin").value = datos.nombreSucursal || "";
    }
  });
}


