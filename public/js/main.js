// 📁 public/js/main.js

// Importaciones de módulos
import { setupAccordion } from './accordion.js';
import { setupSucursal } from './sucursal.js';
import { setupEquipos } from './equipos.js';
import { setupPerifericos } from './perifericos.js';
import { setupEquiposOut } from './equiposOut.js';
import { setupEnvio } from './envio.js';
import { auth, onAuthStateChanged, signOut } from './firebase-config.js';
import { loginUsuario } from './auth.js';
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";

// Constantes de mensajes
const MESSAGES = {
  NOT_LOGGED_IN: "Por favor inicia sesión para continuar",
  LOGOUT_ERROR: "Error al cerrar sesión. Por favor intente nuevamente.",
  AUTH_ERROR: "Error de autenticación. Por favor recargue la página.",
  UNAUTHORIZED: "No tienes permisos para acceder a este sistema. Contacta al administrador.",
  LOGIN_ERROR: "Error al iniciar sesión. Verifica tus credenciales e intenta nuevamente.",
  PASSWORD_RESET_SUCCESS: "Se ha enviado un enlace de recuperación a tu correo.",
  PASSWORD_RESET_ERROR: "No se pudo enviar el enlace. Verifica que el correo esté registrado."
};

// Configuración inicial cuando el DOM está listo
document.addEventListener("DOMContentLoaded", () => {
  setupAccordion();
  setupAuthentication();
  setupLogoutHandler();
  setupLoginForm();
});

// Configuración de autenticación mejorada
function setupAuthentication() {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    try {
      if (!user) {
        showLoginUI();
        return;
      }

      if (!validarDominioAutorizado(user.email)) {
        showMessage(MESSAGES.UNAUTHORIZED, 'error');
        logoutUser();
        return;
      }

      showAppUI(user);
    } catch (error) {
      console.error("Error en el listener de autenticación:", error);
      showMessage(MESSAGES.AUTH_ERROR, 'error');
    }
  });

  // Retornar función para limpiar el listener si es necesario
  return () => unsubscribe();
}

// Configuración del formulario de login
function setupLoginForm() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', handleLoginSubmit);

  // Toggle para mostrar/ocultar contraseña
  const togglePassword = document.getElementById('togglePassword');
  if (togglePassword) {
    togglePassword.addEventListener('click', function() {
      const passwordInput = document.getElementById('loginPassword');
      const type = passwordInput.type === 'password' ? 'text' : 'password';
      passwordInput.type = type;
      this.classList.toggle('fa-eye-slash');
    });
  }

  // Recuperación de contraseña
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", handleForgotPassword);
  }
}

// Manejador de login
async function handleLoginSubmit(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const loginButton = document.querySelector('#loginForm button[type="submit"]');
  const loginMessage = document.getElementById('loginMessage');

  try {
    // Estado de carga
    loginButton.disabled = true;
    if (loginMessage) {
      loginMessage.textContent = 'Autenticando...';
      loginMessage.style.color = 'inherit';
    }

    const user = await loginUsuario(email, password);
    
    if (!validarDominioAutorizado(user.email)) {
      await logoutUser();
      throw new Error(MESSAGES.UNAUTHORIZED);
    }

    showAppUI(user);

  } catch (error) {
    console.error("Error en el login:", error);
    if (loginMessage) {
      loginMessage.textContent = error.message;
      loginMessage.style.color = '#dc3545';
    }
    showMessage(error.message, 'error');
  } finally {
    if (loginButton) loginButton.disabled = false;
  }
}

// Manejador de recuperación de contraseña
async function handleForgotPassword(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    showMessage("Por favor ingresa tu correo en el campo de login", 'error');
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showMessage(MESSAGES.PASSWORD_RESET_SUCCESS, 'success');
  } catch (error) {
    console.error("Error al enviar enlace de recuperación:", error);
    showMessage(MESSAGES.PASSWORD_RESET_ERROR, 'error');
  }
}

// Configuración del botón de logout
function setupLogoutHandler() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", async () => {
    try {
      await logoutUser();
      showMessage("Sesión cerrada correctamente", 'success');
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      showMessage(MESSAGES.LOGOUT_ERROR, 'error');
    }
  });
}

// Función para cerrar sesión
async function logoutUser() {
  try {
    await signOut(auth);
    showLoginUI();
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
    throw error;
  }
}

// Mostrar UI de login
function showLoginUI() {
  const loginSection = document.getElementById('loginSection');
  const formContainer = document.getElementById('formContainer');

  if (loginSection) loginSection.style.display = 'block';
  if (formContainer) {
    formContainer.style.display = 'none';
    formContainer.classList.remove('visible');
  }

  // Enfocar campo de email
  const emailInput = document.getElementById('loginEmail');
  if (emailInput) emailInput.focus();
}

// Mostrar UI de aplicación
function showAppUI(user) {
  const loginSection = document.getElementById('loginSection');
  const formContainer = document.getElementById('formContainer');

  if (loginSection) loginSection.style.display = 'none';
  if (formContainer) {
    formContainer.style.display = 'block';
    formContainer.classList.add('visible');
  }

  displayUserEmail(user.email);
  initializeFormModules();
}

// Validar dominio autorizado
function validarDominioAutorizado(email) {
  if (!email) return false;
  
  const dominiosAutorizados = [
    'bancolombia.com.co',
    'nequi.com',
    'grupocibest.com.co',
    'unisys.com'
  ];

  const dominio = email.split('@')[1];
  return dominiosAutorizados.includes(dominio);
}

// Inicializar módulos del formulario
function initializeFormModules() {
  try {
    setupSucursal();
    setupEquipos();
    // setupPerifericos(); // Lógica integrada en setupEquipos
    setupEquiposOut();
    setupEnvio();
    setupElementTypeSelection(); // Nueva función para manejar la visibilidad de campos
    setupRetiroTypeSelection(); // Nueva función para manejar la visibilidad de campos de retiro
    console.log("Módulos del formulario inicializados correctamente");
  } catch (error) {
    console.error("Error al inicializar módulos:", error);
    showMessage("Error al cargar algunas funciones. Recarga la página.", 'error');
  }
}

function setupElementTypeSelection() {
  const tipoElementoSelect = document.getElementById('tipoElemento');
  const equipoFields = document.getElementById('equipoFields');
  const perifericoFields = document.getElementById('perifericoFields');
  const kitTecnologicoFields = document.getElementById('kitTecnologicoFields');

  if (!tipoElementoSelect || !equipoFields || !perifericoFields || !kitTecnologicoFields) {
    console.error("Elementos de tipo de elemento no encontrados.");
    return;
  }

  const toggleFields = () => {
    const selectedType = tipoElementoSelect.value;
    equipoFields.style.display = selectedType === 'equipo' ? 'block' : 'none';
    perifericoFields.style.display = selectedType === 'periferico' ? 'block' : 'none';
    kitTecnologicoFields.style.display = selectedType === 'kitTecnologico' ? 'block' : 'none';

    // Limpiar campos al cambiar de tipo para evitar datos residuales
    if (selectedType !== 'equipo') {
      document.getElementById('placaEquipo').value = '';
      document.getElementById('serialEquipo').value = '';
      document.getElementById('tipoEquipo').value = '';
      document.getElementById('hostnameEquipo').value = '';
      document.getElementById('ctlag').value = '';
      document.getElementById('systemRole').value = '';
    }
    if (selectedType !== 'periferico') {
      document.getElementById('listadoPerifericos').value = '';
      document.getElementById('usuarioRedPeriferico').value = '';
    }
    if (selectedType !== 'kitTecnologico') {
      document.getElementById('usuarioRedKitTecnologico').value = '';
    }
  };

  tipoElementoSelect.addEventListener('change', toggleFields);
  // Ejecutar al cargar para establecer el estado inicial
  toggleFields();
}

function setupRetiroTypeSelection() {
  const tipoRetiroSelect = document.getElementById('tipoRetiro');
  const equipoRetiradoFields = document.getElementById('equipoRetiradoFields');
  const noRetiraFields = document.getElementById('noRetiraFields');
  const noAsignaFields = document.getElementById('noAsignaFields');
  const motivoNoRetiroSelect = document.getElementById('motivoNoRetiro');
  const seleccioneARContainer = document.getElementById('seleccioneARContainer');

  if (!tipoRetiroSelect || !equipoRetiradoFields || !noRetiraFields || !noAsignaFields || !motivoNoRetiroSelect || !seleccioneARContainer) {
    console.error("Elementos de tipo de retiro no encontrados.");
    return;
  }

  const toggleRetiroFields = () => {
    const selectedType = tipoRetiroSelect.value;
    equipoRetiradoFields.style.display = selectedType === 'equipoRetirado' ? 'block' : 'none';
    noRetiraFields.style.display = selectedType === 'noRetira' ? 'block' : 'none';
    noAsignaFields.style.display = selectedType === 'noAsigna' ? 'block' : 'none';

    // Limpiar campos al cambiar de tipo
    if (selectedType !== 'equipoRetirado') {
      document.getElementById('usuarioRedRetirado').value = '';
      document.getElementById('placaRetirado').value = '';
      document.getElementById('serialRetirado').value = '';
      document.getElementById('tipoEquipoRetirado').value = '';
      document.getElementById('hostnameRetirado').value = '';
      document.getElementById('estadoRetirado').value = '';
    }
    if (selectedType !== 'noRetira') {
      document.getElementById('motivoNoRetiro').value = '';
      document.getElementById('seleccioneAR').value = '';
      seleccioneARContainer.style.display = 'none';
    }
  };

  const toggleARField = () => {
    seleccioneARContainer.style.display = motivoNoRetiroSelect.value === 'AR' ? 'block' : 'none';
  };

  tipoRetiroSelect.addEventListener('change', toggleRetiroFields);
  motivoNoRetiroSelect.addEventListener('change', toggleARField);

  // Ejecutar al cargar para establecer el estado inicial
  toggleRetiroFields();
  toggleARField();
}

// Mostrar email del usuario
function displayUserEmail(email) {
  const userElement = document.getElementById("currentUser");
  if (userElement) {
    userElement.textContent = email;
  }
}

// Mostrar mensajes al usuario
function showMessage(message, type = 'info') {
  if (typeof showToast === 'function') {
    showToast(message, type);
  } else {
    alert(`${type.toUpperCase()}: ${message}`);
  }
}