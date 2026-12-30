/**
 * commandsPage.js
 * Lógica de la página de comandos por categoría.
 * Importar en el <script> del .astro correspondiente.
 */

import { getCommandsByCategory, createCommand, deleteCommand } from './commands.js';
import { getCategories } from './commandsCategories.js';

// ─── Types ────────────────────────────────────────────────────────────────────
/** @typedef {{ id: number, comando: string, descripcion: string, grupo: string }} Comando */

// ─── State ────────────────────────────────────────────────────────────────────
let currentCategoryId = null;
let currentGroups = {};      // { [grupo]: Comando[] }
let dragSrcRow = null;       // row being dragged

// ─── Category helpers ─────────────────────────────────────────────────────────

/**
 * Load category metadata (icon, name) from the categories list.
 * @param {string|number} id
 */
export async function loadCategoryMeta(id) {
  const cats = await getCategories();
  return cats.find((c) => String(c.id) === String(id)) ?? null;
}

// ─── Page bootstrap ───────────────────────────────────────────────────────────

/**
 * Main entry point. Call once on page load.
 * @param {{
 *   catIcon: HTMLElement,
 *   catNombre: HTMLElement,
 *   catDesc: HTMLElement,
 *   loading: HTMLElement,
 *   content: HTMLElement,
 *   empty: HTMLElement,
 * }} els  DOM element references
 */
export async function initCommandsPage(els) {
  const params = new URLSearchParams(window.location.search);
  currentCategoryId = params.get('id');

  if (!currentCategoryId) {
    showEmpty(els, 'Categoría inválida');
    return;
  }

  try {
    // Category meta
    const cat = await loadCategoryMeta(currentCategoryId);
    if (cat) {
      els.catIcon.textContent   = cat.icono || '📁';
      els.catNombre.textContent = cat.nombre;
      els.catDesc.textContent   = 'Comandos frecuentes';
      document.title            = `${cat.nombre} · Commands`;
    }

    // Commands
    await refreshCommandsContent(els);
  } catch (err) {
    console.error(err);
    showEmpty(els, null);
  }
}

/**
 * Fetch commands and re-render the content area.
 */
export async function refreshCommandsContent(els) {
  const data = await getCommandsByCategory(currentCategoryId);
  currentGroups = data.grupos ?? {};

  els.loading.classList.add('hidden');

  if (Object.keys(currentGroups).length === 0) {
    showEmpty(els, null);
    return;
  }

  els.content.innerHTML = '';
  els.content.classList.remove('hidden');
  els.empty.classList.add('hidden');
  els.empty.classList.remove('flex');

  for (const [grupo, cmds] of Object.entries(currentGroups)) {
    els.content.appendChild(buildGroupTable(grupo, cmds, els));
  }
}

// ─── Table builder ────────────────────────────────────────────────────────────

/**
 * Build a table section for one group.
 * @param {string} grupo
 * @param {Comando[]} comandos
 * @param {object} els  page element refs (for delete refresh)
 */

export function buildGroupTable(grupo, comandos, els) {
  const wrap = document.createElement('div');
  wrap.dataset.group = grupo;

  wrap.innerHTML = `
    <h2 class="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
      ${escapeHtml(grupo)}
    </h2>
    <div class="rounded-2xl border border-slate-200 dark:border-slate-700/60 overflow-hidden">
      <table class="w-full text-sm border-collapse">
        <thead>
          <tr class="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/60">
            <th class="w-10 px-3 py-2.5"></th>
            <th class="text-left px-4 py-2.5 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider w-64">Comando</th>
            <th class="text-left px-4 py-2.5 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Descripción</th>
            <th class="w-12 px-3 py-2.5"></th>
          </tr>
        </thead>
        <tbody data-group="${escapeHtml(grupo)}"></tbody>
      </table>
    </div>
  `;

  const tbody = wrap.querySelector('tbody');
  comandos.forEach((c) => tbody.appendChild(buildRow(c, els)));

  return wrap;
}

function buildRow(cmd, els) {
  const tr = document.createElement('tr');
  tr.dataset.id = cmd.id;
  tr.classList.add('cmd-row', 'border-t', 'border-slate-100', 'dark:border-slate-700/40', 'transition-colors', 'duration-100');

  tr.innerHTML = `
    <td class="px-3 py-2.5 align-middle" title="Arrastrar para reordenar">
      <span class="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-grab active:cursor-grabbing transition-colors duration-100" draggable="false">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="2" y="2" width="10" height="1.5" rx=".75" fill="currentColor"/>
          <rect x="2" y="6.25" width="10" height="1.5" rx=".75" fill="currentColor"/>
          <rect x="2" y="10.5" width="10" height="1.5" rx=".75" fill="currentColor"/>
        </svg>
      </span>
    </td>
    <td class="px-4 py-2.5 align-top">
      <code class="font-mono text-xs bg-slate-100 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-lg whitespace-pre-wrap leading-relaxed inline-block">${escapeHtml(cmd.comando)}</code>
    </td>
    <td class="px-4 py-2.5 text-slate-600 dark:text-slate-300 align-top leading-relaxed">${escapeHtml(cmd.descripcion)}</td>
    <td class="px-3 py-2.5 align-middle text-right">
      <button class="btn-delete inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors duration-100 cursor-pointer opacity-0" data-id="${cmd.id}" title="Eliminar comando" aria-label="Eliminar comando">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M5.5 1.5h4M1.5 3.5h12M6 3.5v-.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v.5M2.5 3.5l.9 8.1A1 1 0 0 0 4.4 12.5h6.2a1 1 0 0 0 1-.9l.9-8.1" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </td>
  `;

  tr.querySelector('.btn-delete').addEventListener('click', () => {
    openDeleteModal(cmd.id, cmd.comando, els);
  });

  tr.setAttribute('draggable', 'true');
  tr.addEventListener('dragstart', onDragStart);
  tr.addEventListener('dragover',  onDragOver);
  tr.addEventListener('drop',      onDrop);
  tr.addEventListener('dragend',   onDragEnd);

  attachTouchDrag(tr);

  return tr;
}

// ─── Delete modal ─────────────────────────────────────────────────────────────

/**
 * Open the confirmation modal for deleting a command.
 */
export function openDeleteModal(cmdId, cmdText, els) {
  const modal   = document.getElementById('delete-modal');
  const preview = document.getElementById('delete-preview');
  const btnConfirm = document.getElementById('btn-confirm-delete');
  const btnCancel  = document.getElementById('btn-cancel-delete');

  preview.textContent = cmdText;
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  // Clone to remove old listeners
  const newConfirm = btnConfirm.cloneNode(true);
  btnConfirm.replaceWith(newConfirm);

  newConfirm.addEventListener('click', async () => {
    newConfirm.disabled = true;
    newConfirm.textContent = 'Eliminando…';
    try {
      await deleteCommand(cmdId);
      closeDeleteModal();
      await refreshCommandsContent(els);
    } catch (err) {
      console.error(err);
    } finally {
      newConfirm.disabled = false;
      newConfirm.textContent = 'Eliminar';
    }
  });

  btnCancel.onclick = closeDeleteModal;

  // Close on backdrop click
  modal.onclick = (e) => { if (e.target === modal) closeDeleteModal(); };
}

export function closeDeleteModal() {
  const modal = document.getElementById('delete-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ─── Add command modal ────────────────────────────────────────────────────────

/**
 * Open the "add command" modal.
 * @param {object} els  page element refs
 */
export function openAddModal(els) {
  const modal    = document.getElementById('add-modal');
  const form     = document.getElementById('add-form');
  const btnClose = document.getElementById('btn-close-add');
  const btnCancel = document.getElementById('btn-cancel-add');

  // Populate group datalist
  const dl = document.getElementById('grupos-list');
  dl.innerHTML = '';
  Object.keys(currentGroups).forEach((g) => {
    const opt = document.createElement('option');
    opt.value = g;
    dl.appendChild(opt);
  });

  form.reset();
  clearAddErrors();
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  // Usa onXxx para que se sobreescriba solo, sin acumular listeners
  modal.onclick    = (e) => { if (e.target === modal) closeAddModal(); };
  btnClose.onclick = () => closeAddModal();
  btnCancel.onclick = () => closeAddModal();

  form.onsubmit = async (e) => {
    e.preventDefault();
    await submitAddCommand(els);
  };
}

export function closeAddModal() {
  const modal = document.getElementById('add-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function submitAddCommand(els) {
  clearAddErrors();
  const comando     = document.getElementById('add-comando').value.trim();
  const descripcion = document.getElementById('add-descripcion').value.trim();
  const grupo       = document.getElementById('add-grupo').value.trim() || 'General';
  const btnSubmit   = document.getElementById('btn-submit-add');

  let hasError = false;
  if (!comando) { showAddError('err-comando', 'Campo requerido'); hasError = true; }
  if (!descripcion) { showAddError('err-descripcion', 'Campo requerido'); hasError = true; }
  if (hasError) return;

  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Guardando…';

  try {
    await createCommand({
      category_id: currentCategoryId,
      comando,
      descripcion,
      grupo,
    });
    closeAddModal();
    await refreshCommandsContent(els);
  } catch (err) {
    console.error(err);
    showAddError('err-descripcion', 'Error al guardar. Intenta de nuevo.');
  } finally {
    // ✅ siempre se ejecuta, éxito o error
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Guardar';
  }
}

function showAddError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
}
function clearAddErrors() {
  ['err-comando', 'err-descripcion'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  });
}

// ─── Drag & drop (mouse) ──────────────────────────────────────────────────────

function onDragStart(e) {
  dragSrcRow = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', ''); // required for Firefox
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const row = e.currentTarget;
  if (row === dragSrcRow) return;
  const tbody = row.parentNode;
  const rows  = [...tbody.querySelectorAll('tr.cmd-row')];
  const srcIdx = rows.indexOf(dragSrcRow);
  const tgtIdx = rows.indexOf(row);
  if (srcIdx < tgtIdx) {
    row.classList.add('drag-over-bottom');
    row.classList.remove('drag-over-top');
  } else {
    row.classList.add('drag-over-top');
    row.classList.remove('drag-over-bottom');
  }
}

function onDrop(e) {
  e.preventDefault();
  const target = e.currentTarget;
  if (!dragSrcRow || dragSrcRow === target) return;

  const tbody   = target.parentNode;
  const rows    = [...tbody.querySelectorAll('tr.cmd-row')];
  const srcIdx  = rows.indexOf(dragSrcRow);
  const tgtIdx  = rows.indexOf(target);

  if (srcIdx < tgtIdx) {
    tbody.insertBefore(dragSrcRow, target.nextSibling);
  } else {
    tbody.insertBefore(dragSrcRow, target);
  }

  target.classList.remove('drag-over-top', 'drag-over-bottom');
}

function onDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.cmd-row').forEach((r) => {
    r.classList.remove('drag-over-top', 'drag-over-bottom');
  });
  dragSrcRow = null;
}

// ─── Touch drag ───────────────────────────────────────────────────────────────

function attachTouchDrag(tr) {
  let startY = 0;
  let clone  = null;
  let origDisplay = '';

  tr.addEventListener('touchstart', (e) => {
    // Only trigger from handle
    if (!e.target.closest('.drag-handle')) return;
    e.preventDefault();
    startY = e.touches[0].clientY;

    origDisplay = tr.style.opacity;
    tr.style.opacity = '0.4';

    clone = tr.cloneNode(true);
    clone.style.cssText = `
      position:fixed; left:0; right:0; z-index:9999;
      pointer-events:none; opacity:.85;
      top:${tr.getBoundingClientRect().top}px;
    `;
    document.body.appendChild(clone);
    dragSrcRow = tr;
  }, { passive: false });

  tr.addEventListener('touchmove', (e) => {
    if (!dragSrcRow) return;
    e.preventDefault();
    const touch = e.touches[0];
    if (clone) clone.style.top = `${touch.clientY - 20}px`;

    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const targetRow = el?.closest('tr.cmd-row');
    if (targetRow && targetRow !== dragSrcRow) {
      document.querySelectorAll('.cmd-row').forEach((r) =>
        r.classList.remove('drag-over-top', 'drag-over-bottom')
      );
      const tbody = targetRow.parentNode;
      const rows  = [...tbody.querySelectorAll('tr.cmd-row')];
      const srcIdx = rows.indexOf(dragSrcRow);
      const tgtIdx = rows.indexOf(targetRow);
      if (srcIdx < tgtIdx) targetRow.classList.add('drag-over-bottom');
      else targetRow.classList.add('drag-over-top');
    }
  }, { passive: false });

  tr.addEventListener('touchend', (e) => {
    if (!dragSrcRow) return;
    if (clone) { clone.remove(); clone = null; }
    tr.style.opacity = origDisplay;

    const touch = e.changedTouches[0];
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const targetRow = el?.closest('tr.cmd-row');

    if (targetRow && targetRow !== dragSrcRow) {
      const tbody  = targetRow.parentNode;
      const rows   = [...tbody.querySelectorAll('tr.cmd-row')];
      const srcIdx = rows.indexOf(dragSrcRow);
      const tgtIdx = rows.indexOf(targetRow);
      if (srcIdx < tgtIdx) tbody.insertBefore(dragSrcRow, targetRow.nextSibling);
      else tbody.insertBefore(dragSrcRow, targetRow);
    }

    document.querySelectorAll('.cmd-row').forEach((r) =>
      r.classList.remove('drag-over-top', 'drag-over-bottom')
    );
    dragSrcRow = null;
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function showEmpty(els, msg) {
  els.loading.classList.add('hidden');
  els.empty.classList.remove('hidden');
  els.empty.classList.add('flex');
  if (msg) els.empty.textContent = msg;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}