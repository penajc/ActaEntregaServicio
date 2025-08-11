// 📁 public/js/auth-service.js
import { auth, onAuthStateChanged, signOut } from './firebase-config.js';

export const setupAuthListener = (callback) => {
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
};

export const logout = async () => {
  try {
    await signOut(auth);
    console.log("Sesión cerrada correctamente");
  } catch (error) {
    console.error("Error en logout:", error);
    throw new Error("No se pudo cerrar la sesión. Por favor intente nuevamente.");
  }
};

export const isAuthenticated = async () => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(!!user);
    });
  });
};