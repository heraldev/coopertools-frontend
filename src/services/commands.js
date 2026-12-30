//Funciones para cargar, crear y eliminar comandos

import { API_BASE } from './api.js';

const URL = `${API_BASE}/api/commands`;

//get commands by category id, returns { grupos: }
export async function getCommandsByCategory(categoryId) {
  const res = await fetch(`${URL}/${categoryId}`);
  if (!res.ok) throw new Error('Error al obtener comandos');
  return res.json();
}

//create new command, data = { category_id, comando, descripcion, grupo? }
export async function createCommand(data) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Error al crear comando');
  return res.json();
}

//delete command by id
export async function deleteCommand(id) {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error al eliminar comando');
  return res.json();
}