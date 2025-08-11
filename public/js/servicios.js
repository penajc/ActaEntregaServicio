// servicios.js


// Función para consultar por código de sucursal
export async function enviarCodigoAFlujoAzure(codigo) {
    const uri = "https://prod-33.westus.logic.azure.com:443/workflows/fbaa6cf425d24f1fa17a52e87c364184/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=5hwkdwwZbw1NRBre8Hl2g981KIOQxizJmBlGDFmK2pQ";
    try {
      const response = await fetch(uri, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigoSucursal: codigo })
      });
  
      if (!response.ok) throw new Error(`Error en la solicitud: ${response.status}`);
  
      const data = await response.json();
      const item = data?.body?.[0];
      return item ? { nombreSucursal: item.Nombre || "" } : null;
    } catch (error) {
      console.error("Error consultando Azure:", error);
      alert("Error al consultar sucursal");
      return null;
    }
  }

// Función para consultar placa del equipo 
export async function enviarPlacaAFlujoAzure(placa) {
    const uri = "https://prod-146.westus.logic.azure.com:443/workflows/ac5fbf0bc93b44d492208f7cc5be865d/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=HVdykWS-4-2zYrGman2KT4Lnk_ADGRA45aEV6wqZgYo";
    try {
      const response = await fetch(uri, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placa })
      });
  
      if (!response.ok) throw new Error(`Error en la solicitud: ${response.status}`);
  
      const data = await response.json();
      const item = data?.body?.body?.[0];
      return item ? {
        serial: item.Serial || "",
        tipo: item["Tipo de Equipo"] || ""//,
       // hostname: item.Modelo || ""
      } : null;
    } catch (error) {
      console.error("Error al enviar la placa al flujo:", error);
      alert("Error al comunicarse con el flujo de Azure.");
      return null;
    }
  }
  