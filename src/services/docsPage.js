/**
 * docsPage.js
 * Lógica de la vista de categoría de documentos.
 */

import { API_BASE } from './api.js';
import { openPdfModal } from './pdfModal.js';

const DOCS_URL       = `${API_BASE}/api/docs`;
const CATEGORIES_URL = `${API_BASE}/api/docs/categories`;

let currentCategoryId = null;

// ─── Bootstrap ────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   catIcon: HTMLElement,
 *   catName: HTMLElement,
 *   catDesc: HTMLElement,
 *   loading: HTMLElement,
 *   grid: HTMLElement,
 *   empty: HTMLElement,
 * }} els
 */

export async function initDocsPage(els) {
  const params = new URLSearchParams(window.location.search);
  currentCategoryId = params.get('id');

  if (!currentCategoryId) {
    showEmpty(els, 'Categoría inválida');
    return;
  }

  try {
    // category meta
    const cats = await fetch(CATEGORIES_URL).then((r) => r.json());
    const cat  = cats.find((c) => String(c.id) === String(currentCategoryId));
    if (cat) {
      els.catIcon.textContent = cat.icono || '📁';
      els.catName.textContent = cat.name;
      els.catDesc.textContent = cat.descripcion || '';
      document.title = `${cat.name} · Docs`;
    }

    await refreshDocs(els);
  } catch (err) {
    console.error(err);
    showEmpty(els, null);
  }
}

// ─── Load & render ────────────────────────────────────────────────────────────

export async function refreshDocs(els) {
  console.log('refreshDocs llamado, currentCategoryId:', currentCategoryId, 'els.grid:', els?.grid);
  
  const docs = await fetch(`${DOCS_URL}?category_id=${currentCategoryId}`).then((r) => r.json());
  console.log('Docs recibidos:', docs);

  els.loading.classList.add('hidden');
  els.grid.innerHTML = '';

  if (!docs.length) {
    showEmpty(els, null);
    return;
  }

  els.empty.classList.add('hidden');
  els.grid.classList.remove('hidden');
  els.grid.innerHTML = '';

  docs.forEach((doc) => els.grid.appendChild(buildCard(doc, els)));
}

// ─── Card builder ─────────────────────────────────────────────────────────────

function buildCard(doc, els) {
  const article = document.createElement('article');
  article.dataset.id = doc.id;
  article.className = `
    group relative flex flex-col gap-3 rounded-2xl
    border border-slate-200 dark:border-slate-700/60
    bg-white/70 dark:bg-slate-800/60 backdrop-blur-sm
    p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5
    transition-all duration-200
  `.replace(/\s+/g, ' ').trim();

  article.innerHTML = `
    <!-- accent bar -->
    <div class="h-0.5 w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500
                opacity-50 group-hover:opacity-100 transition-opacity"></div>

    <!-- icon + title -->
    <div class="flex items-start gap-3">
      <span class="text-2xl shrink-0 mt-0.5">📄</span>
      <h3 class="font-bold text-slate-800 dark:text-white text-sm leading-snug
                 group-hover:text-emerald-400 transition-colors line-clamp-2">
        ${escHtml(doc.title)}
      </h3>
    </div>

    <!-- description -->
    <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 flex-1">
      ${escHtml(doc.description || 'Sin descripción')}
    </p>

    <!-- footer -->
    <div class="flex items-center justify-between gap-2 pt-1">
      <button
        class="btn-pdf inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
               bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-500 dark:text-emerald-400
               transition-colors"
        data-path="${escHtml(doc.file_path)}"
        data-title="${escHtml(doc.title)}"
      >
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="1" y="1" width="8" height="11" rx="1.5" stroke="currentColor" stroke-width="1.25"/>
          <path d="M3 4h4M3 6.5h4M3 9h2.5" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
          <path d="M7 1v3h3" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
        </svg>
        Ver PDF
      </button>

      <button
        class="btn-delete-doc p-1.5 rounded-lg opacity-0 group-hover:opacity-100
               text-slate-300 dark:text-slate-600
               hover:text-rose-500 dark:hover:text-rose-400
               hover:bg-rose-50 dark:hover:bg-rose-500/10
               transition-all"
        data-id="${doc.id}"
        title="Eliminar documento"
        aria-label="Eliminar documento"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M4.5 1.5h5M1.5 3.5h11M5 3.5V3a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5v.5
                   M2.5 3.5l.85 7.6A1 1 0 0 0 4.35 12h5.3a1 1 0 0 0 .99-.9l.85-7.6"
            stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  `;

  // PDF preview
  article.querySelector('.btn-pdf').addEventListener('click', () => {
    const base = import.meta.env.DEV 
      ? 'http://localhost:3000'
      : 'https://www.heraldev.online';
    const fullUrl = `${base}${doc.file_path}`;
    const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(fullUrl)}&embedded=true`;
    openPdfModal(viewerUrl, doc.title);
  });

  // Delete
  article.querySelector('.btn-delete-doc').addEventListener('click', () => {
    openDeleteDocModal(doc.id, doc.title, els);
  });

  return article;
}

// ─── Upload modal ─────────────────────────────────────────────────────────────

export function openUploadModal(els) {
  const modal   = document.getElementById('upload-modal');
  const form    = document.getElementById('upload-form');
  const btnClose = document.getElementById('btn-close-upload');

  form.reset();
  clearUploadErrors();
  resetFileZone();
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.onclick    = (e) => { if (e.target === modal) closeUploadModal(); };
  btnClose.onclick = () => closeUploadModal();
  document.getElementById('btn-cancel-upload').onclick = () => closeUploadModal();

  form.onsubmit = async (e) => {
    e.preventDefault();
    await submitUpload(els);
  };
}

export function closeUploadModal() {
  const modal = document.getElementById('upload-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function submitUpload(els) {
  const title = document.getElementById('upload-title').value.trim();
  const desc  = document.getElementById('upload-desc').value.trim();
  const file  = document.getElementById('upload-file').files[0];

  let err = false;
  if (!title) { showUploadError('upload-err-title', 'Campo requerido'); err = true; }
  if (!file)  { showUploadError('upload-err-file',  'Selecciona un PDF'); err = true; }
  if (err) return;

  const btn = document.getElementById('btn-submit-upload');
  btn.disabled = true;
  btn.textContent = 'Subiendo…';

  try {
    const fd = new FormData();
    fd.append('category_id', currentCategoryId);
    fd.append('title', title);
    fd.append('description', desc);
    fd.append('file', file);

    const res = await fetch(DOCS_URL, { method: 'POST', body: fd });
    if (!res.ok) throw new Error('Error al subir');

    closeUploadModal();
    await refreshDocs(els);
  } catch (e) {
    console.error(e);
    showUploadError('upload-err-file', 'Error al subir. Intenta de nuevo.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Subir documento';
  }
}

// ─── Delete doc modal ─────────────────────────────────────────────────────────
export function openDeleteDocModal(docId, docTitle, els) {
  const modal   = document.getElementById('delete-doc-modal');
  const preview = document.getElementById('delete-doc-preview');
  const btnConfirm = document.getElementById('btn-confirm-delete-doc');

  preview.textContent = docTitle;
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.onclick = (e) => { if (e.target === modal) closeDeleteDocModal(); };
  document.getElementById('btn-cancel-delete-doc').onclick = () => closeDeleteDocModal();

  btnConfirm.onclick = async () => {
    btnConfirm.disabled = true;
    btnConfirm.textContent = 'Eliminando…';
    try {
      const res = await fetch(`${DOCS_URL}/${docId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      closeDeleteDocModal();
      await refreshDocs(els);
    } catch (e) {
      console.error(e);
    } finally {
      btnConfirm.disabled = false;
      btnConfirm.textContent = 'Eliminar';
    }
  };
}

export function closeDeleteDocModal() {
  const modal = document.getElementById('delete-doc-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ─── File drop zone helpers ───────────────────────────────────────────────────

export function initFileZone() {
  const zone  = document.getElementById('file-drop-zone');
  const input = document.getElementById('upload-file');
  const label = document.getElementById('file-zone-label');

  if (!zone || !input) return;

  zone.addEventListener('click', () => input.click());

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('border-emerald-400', 'bg-emerald-50', 'dark:bg-emerald-900/10');
  });
  zone.addEventListener('dragleave', () => {
    zone.classList.remove('border-emerald-400', 'bg-emerald-50', 'dark:bg-emerald-900/10');
  });
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('border-emerald-400', 'bg-emerald-50', 'dark:bg-emerald-900/10');
    const file = e.dataTransfer.files[0];
    if (file) setFile(file, input, label);
  });

  input.addEventListener('change', () => {
    if (input.files[0]) setFile(input.files[0], input, label);
  });
}

function setFile(file, input, label) {
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  label.textContent = file.name;
  label.classList.add('text-emerald-500', 'dark:text-emerald-400', 'font-medium');
}

function resetFileZone() {
  const label = document.getElementById('file-zone-label');
  if (label) {
    label.textContent = 'Haz clic o arrastra un PDF aquí';
    label.classList.remove('text-emerald-500', 'dark:text-emerald-400', 'font-medium');
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function showEmpty(els, msg) {
  els.loading.classList.add('hidden');
  els.grid.classList.add('hidden');
  els.empty.classList.remove('hidden');
  els.empty.classList.add('flex');
  if (msg) els.empty.querySelector('p').textContent = msg;
}

function showUploadError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
}
function clearUploadErrors() {
  ['upload-err-title', 'upload-err-file'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  });
}

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}