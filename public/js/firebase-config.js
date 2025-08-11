// 📁 public/js/firebase-config.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged,
  signOut  // ¡Asegúrate de importar signOut aquí!
} from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8wXwDZn6YanCxvl036G05ZdOugKJDEyg",
  authDomain: "acta-de-entrega-del-servicio.firebaseapp.com",
  projectId: "acta-de-entrega-del-servicio",
  storageBucket: "acta-de-entrega-del-servicio.appspot.com",
  messagingSenderId: "306759693757",
  appId: "1:306759693757:web:8a614e3e1da8048b890ed4",
  measurementId: "G-KMJHD528L6"
};

const flowEndpoint = "https://prod-58.westus.logic.azure.com:443/workflows/1c9a1a46032549b690133d3f080ef827/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=O6r0jt-iwppdaGZ8ikPhZiJE7qQoooT316YuV9F61dg";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth, onAuthStateChanged, signOut, flowEndpoint };  // Exporta signOut