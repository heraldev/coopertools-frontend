//Fucniones tanto para crear categorías de docs como para cargar,subir y eliminar documentos
import { API_BASE } from './api.js';

const BASE = `${API_BASE}/api/docs`;

//docs categories
export async function getDocCategories() {
  const res = await fetch(`${BASE}/categories`);
  if (!res.ok) throw new Error('Error al obtener categorías');
  return res.json();
}

export async function createDocCategory(data) {
  const res = await fetch(`${BASE}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Error al crear categoría');
  return res.json();
}

//docs management
export async function getDocsByCategory(categoryId) {
  const res = await fetch(`${BASE}?category_id=${categoryId}`);
  if (!res.ok) throw new Error('Error al obtener documentos');
  return res.json();
}

export async function createDoc(formData) {
  const res = await fetch(BASE, {
    method: 'POST',
    body: formData, // multipart
  });
  if (!res.ok) throw new Error('Error al subir documento');
  return res.json();
}

export async function deleteDoc(id) {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error al eliminar documento');
  return res.json();
} 