// 📁 public/js/auth.js
import { auth } from "./firebase-config.js";
import { 
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";

export async function loginUsuario(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Error en loginUsuario:", error);
    
    let errorMessage = "Error al iniciar sesión";
    switch (error.code) {
      case 'auth/invalid-email':
        errorMessage = "Correo electrónico inválido";
        break;
      case 'auth/user-disabled':
        errorMessage = "Usuario deshabilitado";
        break;
      case 'auth/user-not-found':
        errorMessage = "Usuario no encontrado";
        break;
      case 'auth/wrong-password':
        errorMessage = "Contraseña incorrecta";
        break;
      case 'auth/too-many-requests':
        errorMessage = "Demasiados intentos. Intenta más tarde";
        break;
    }
    
    throw new Error(errorMessage);
  }
}

export async function reestablecerContrasena(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error("Error en reestablecerContrasena:", error);
    
    let errorMessage = "Error al reestablecer la contraseña";
    switch (error.code) {
      case 'auth/invalid-email':
        errorMessage = "Correo electrónico inválido";
        break;
      case 'auth/user-not-found':
        errorMessage = "Usuario no encontrado";
        break;
    }
    
    throw new Error(errorMessage);
  }
}