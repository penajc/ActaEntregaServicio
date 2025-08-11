// Módulo para mostrar notificaciones (toast)

let toastInitialized = false;

function initializeToast() {
  if (toastInitialized) return;

  const style = document.createElement('style');
  style.textContent = `
    .toast-notification {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background-color: #333;
      color: #fff;
      padding: 12px 20px;
      border-radius: 25px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 14px;
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.3s, bottom 0.3s;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
    }
    .toast-notification.show {
      opacity: 1;
      bottom: 30px;
    }
    .toast-notification.success {
      background-color: #28a745;
    }
    .toast-notification.error {
      background-color: #dc3545;
    }
    .toast-icon {
      margin-right: 10px;
      font-size: 1.2em;
    }
  `;
  document.head.appendChild(style);
  toastInitialized = true;
}

export function showToast(message, type = 'success') {
  initializeToast();

  const toast = document.createElement('div');
  toast.className = `toast-notification ${type}`;

  const icon = document.createElement('i');
  icon.className = `toast-icon fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`;
  
  toast.appendChild(icon);
  toast.appendChild(document.createTextNode(message));
  document.body.appendChild(toast);

  // Animar la entrada
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  // Ocultar y eliminar después de 3 segundos
  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => toast.remove());
  }, 3000);
}