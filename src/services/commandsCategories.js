//funciones para cargar, crear categorias de comandos

import { API_BASE } from './api.js';

const URL = `${API_BASE}/api/commands-categories`;

//load categories, returns array of { id, nombre, icono, color }
export async function getCategories() {
  const res = await fetch(URL);
  if (!res.ok) throw new Error('Error al obtener categorías');
  return res.json();
}

//create new category, data = { nombre, icono?, color? }
export async function createCategory(data) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Error al crear categoría');
  return res.json();
}

//delete category by id(no la uso en el frontend, pero la dejo por si acaso)
export async function deleteCategory(id) {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error al eliminar categoría');
  return res.json();
}