import { API_BASE } from './api.js';

const URL = `${API_BASE}/api/notes`;

export async function getNotes(page = 1) {
  const res = await fetch(`${URL}?page=${page}&limit=4`);
  if (!res.ok) throw new Error('Error al obtener notas');
  return res.json(); // { notes, total, page, pages }
}

export async function createNote(content) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error('Error al crear nota');
  return res.json();
}

export async function deleteNote(id) {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error al eliminar nota');
  return res.json();
}