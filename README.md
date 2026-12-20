# Charlie DK — Gym Tracker

PWA personal para registrar entrenamientos, pensada para iPhone y también compatible con navegadores de escritorio. Versión 1.0.0.

## Probar en Windows

Desde la carpeta del proyecto, ejecuta:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000` en el navegador. No abras directamente `index.html` con `file://`: el funcionamiento offline necesita HTTP en localhost o HTTPS.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (vacío si vas a subir desde Git).
2. Sube todos los archivos de esta carpeta, incluido `icons/`, `.nojekyll` y `manifest.webmanifest`, a la rama `main`.
3. En el repositorio, ve a **Settings → Pages**, elige **Deploy from a branch**, selecciona `main` y `/ (root)`, y guarda.
4. Cuando GitHub termine, abre la URL que aparece en Pages.
5. En el iPhone abre esa URL en Safari → Compartir → Añadir a pantalla de inicio.

## Funcionalidad

- Biblioteca editable de ejercicios (archivar conserva el historial).
- Rutinas reutilizables con ejercicios ordenados y número de series.
- Sesiones libres o basadas en rutinas; peso en kg, repeticiones y series completadas.
- Se recuerdan los valores del último entrenamiento del ejercicio.
- Calendario, historial editable y gráfico del peso máximo por sesión.
- Descanso configurable y temporizador con aviso acústico mientras el sistema permita el audio.
- Datos locales en IndexedDB, borrador persistente, importación y exportación JSON.
- Service worker para uso sin conexión tras la primera carga online completa.

## Datos y limitaciones

Los datos se guardan en el navegador/dispositivo, no en GitHub. No hay cuentas ni sincronización automática. Exporta copias JSON regularmente; importar sustituye todos los datos existentes. El temporizador no garantiza aviso con la app suspendida o el teléfono bloqueado. La prueba final debe realizarse en Safari del iPhone después de publicar.

La app no necesita dependencias, APIs externas ni datos de usuario en el repositorio. Al actualizar recursos, cambia la versión del nombre de caché en `sw.js`.
