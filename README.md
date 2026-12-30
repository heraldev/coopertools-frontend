# CopperTools

Herramienta personal para gestionar comandos frecuentes y documentos por categoría.

---

## Stack

- **Frontend:** Astro + Tailwind CSS v4
- **Backend:** Node.js + Express
- **Base de datos:** MySQL (pool con `mysql2`)
- **Servidor:** nginx + Ubuntu

---

## Estructura del proyecto

```
/var/www/coppertools/
├── coppertoolsf/        # Frontend Astro
│   ├── src/
│   │   ├── pages/
│   │   │   ├── commands.astro       # Vista de comandos por categoría
│   │   │   └── doc-category.astro   # Vista de docs por categoría
│   │   └── services/
│   │       ├── commandsPage.js      # Lógica de comandos (drag & drop, modales)
│   │       ├── docsPage.js          # Lógica de docs (subir, eliminar, previsualizar)
│   │       ├── pdfModal.js          # Modal de previsualización de archivos
│   │       ├── commands.js          # API calls de comandos
│   │       ├── commandsCategories.js
│   │       ├── docs.js              # API calls de docs
│   │       └── api.js               # Base URL del API
│   └── public/
│       └── uploads/                 # ⚠️ (en caso de guardar pdf en front)
└── backnotes/           # Backend Express
    ├── routes/
    │   ├── commands.js
    │   └── docs.js
    ├── public/
    │   └── uploads/                 # Aquí se guardan actualmente los PDFs
    └── db.js
```
---

## PDFs — problema conocido y pendiente ⚠️

### Situación actual

Los PDFs se guardan en el backend:
```
/var/www/coppertools/backnotes/public/uploads/
```

Se sirven vía nginx proxy a `https://www.heraldev.online/uploads/archivo.pdf` — la URL directa funciona correctamente.

### Problema

El modal de previsualización **no funciona en producción**. Chrome bloquea PDFs cargados en `<iframe>`, `<embed>` y `<object>` cuando vienen de HTTPS, sin importar los headers de nginx.

### Solución temporal implementada

Se usa **Google Docs Viewer** como visor:
```
https://docs.google.com/viewer?url=URL_DEL_PDF&embedded=true
```

Funciona para PDF, DOCX, TXT, XLSX. **Limitación:** Google necesita poder acceder públicamente al archivo. Si Google no puede indexarlo o está caído, muestra "Vista previa no disponible".

### Solución definitiva pendiente: PDF.js

Instalar [PDF.js](https://mozilla.github.io/pdf.js/) en `coppertoolsf/public/pdfjs/` y cambiar la URL del viewer a:
```
/coppertools/pdfjs/web/viewer.html?file=URL_DEL_PDF
```

Ventajas:
- No depende de Google
- Funciona con archivos privados
- Soporta cualquier PDF sin restricciones de Chrome

Pasos pendientes:
1. Descargar el build de PDF.js desde https://github.com/mozilla/pdf.js/releases
2. Extraer en `coppertoolsf/public/pdfjs/`
3. En `pdfModal.js` cambiar la URL del viewer
4. Mover `uploads/` al frontend (`coppertoolsf/public/uploads/`) para que Astro los sirva directamente sin pasar por Express

---