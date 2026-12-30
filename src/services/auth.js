// src/utils/auth.js
import { API_BASE } from './api.js';
const URL = `${API_BASE}/api/auth`;

// Guardar y obtener el token del navegador
export const getToken = () => sessionStorage.getItem('portfolio_token');
export const removeToken = () => sessionStorage.removeItem('portfolio_token');

// Función para enviar la keyword al backend
export async function loginWithKeyword(keyword) {
  const res = await fetch(`${URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keyword })
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || 'incorrect or session expired');
  }

  const data = await res.json();
  sessionStorage.setItem('portfolio_token', data.token);
  return data;
}

/* Ejemplo de cómo debes adaptar tus funciones de fetch actuales para que lleven el token
export async function getCommandsByCategory(categoryId) {
  const token = getToken();
  
  const res = await fetch(`${URL}/api/commands/${categoryId}`, {
    headers: {
      'Authorization': `Bearer ${token}` // Aquí inyectas el pase de seguridad
    }
  });
  
  if (!res.ok) throw new Error('Error al obtener datos o sesión expirada');
  return res.json();
}
*/