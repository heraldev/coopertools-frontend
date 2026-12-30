/**
 * pdfModal.js
 * Modal reutilizable para previsualizar PDFs.
 * Uso: import { openPdfModal } from './pdfModal.js';
 *      openPdfModal('/uploads/archivo.pdf', 'Nombre del doc');
 */

const MODAL_ID = 'pdf-preview-modal';

function ensureModal() {
  if (document.getElementById(MODAL_ID)) return;

  const tpl = document.createElement('div');
  tpl.innerHTML = `
    <div
      id="${MODAL_ID}"
      class="hidden fixed inset-0 z-[100] items-center justify-center p-4"
      role="dialog" aria-modal="true"
    >
      <!-- backdrop -->
      <div id="pdf-modal-backdrop" class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      <!-- panel -->
      <div class="relative flex flex-col w-full max-w-4xl h-[90vh] rounded-2xl overflow-hidden
                  bg-white dark:bg-slate-800
                  border border-slate-200 dark:border-slate-700
                  shadow-2xl shadow-black/30 z-10">

        <!-- header -->
        <div class="flex items-center justify-between px-5 py-3.5
                    border-b border-slate-200 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-800/80 shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-emerald-400 shrink-0">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="1" width="11" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M5 5.5h6M5 8.5h6M5 11.5h4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>
                <path d="M10 1v4h4" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
              </svg>
            </span>
            <span id="pdf-modal-title"
              class="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0 ml-3">
            <a id="pdf-modal-download"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                     bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-500 dark:text-emerald-400
                     transition-colors"
              target="_blank" rel="noopener">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M6.5 1.5v7M4 6.5l2.5 2.5 2.5-2.5M2 10.5h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Save
            </a>
            <button id="pdf-modal-close"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200
                     hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Cerrar">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- iframe -->
        <div class="flex-1 bg-slate-100 dark:bg-slate-900 relative">
          <div id="pdf-modal-loader"
            class="absolute inset-0 flex items-center justify-center text-slate-400 text-sm gap-2">
            <svg class="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="31.4" stroke-dashoffset="10"/>
            </svg>
            Cargando PDF…
          </div>
          <object
  id="pdf-modal-iframe"
  class="w-full h-full border-0"
  type="application/pdf"
  data=""
>
  <p class="text-slate-400 text-sm text-center p-8">
    Tu navegador no puede mostrar el PDF.
    <a id="pdf-fallback-link" href="" target="_blank" class="text-emerald-400 underline ml-1">Ábrelo aquí</a>
  </p>
</object>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(tpl.firstElementChild);

  // listeners
  document.getElementById('pdf-modal-close').onclick   = closePdfModal;
  document.getElementById('pdf-modal-backdrop').onclick = closePdfModal;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePdfModal();
  });

}

export function openPdfModal(viewerUrl, title = 'Documento', originalUrl = '') {
  ensureModal();

  const modal    = document.getElementById(MODAL_ID);
  const iframe   = document.getElementById('pdf-modal-iframe');
  const loader   = document.getElementById('pdf-modal-loader');
  const titleEl  = document.getElementById('pdf-modal-title');
  const download = document.getElementById('pdf-modal-download');

  titleEl.textContent = title;
  download.href       = originalUrl || viewerUrl;
  iframe.src          = '';
  loader.classList.remove('hidden');

  requestAnimationFrame(() => { iframe.src = viewerUrl; });

  iframe.onload = () => loader.classList.add('hidden');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

export function closePdfModal() {
  const modal = document.getElementById(MODAL_ID);
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.getElementById('pdf-modal-iframe').data = '';
  document.body.style.overflow = '';
}