# Charlie DK — Gym Tracker

PWA personal para registrar entrenamientos, pensada para iPhone y también compatible con navegadores de escritorio. Versión 1.2.0.

## Probar en Windows

Desde la carpeta del proyecto, ejecuta:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000` en el navegador. No abras directamente `index.html` con `file://`: el funcionamiento offline necesita HTTP en localhost o HTTPS.

## Publicar en GitHub Pages

Repositorio: [CharlieDK/Gym-Tracker](https://github.com/CharlieDK/Gym-Tracker).

1. En GitHub, utiliza **Add file > Upload files** (o **uploading an existing file** si el repositorio está vacío). No necesitas instalar Git para este método.
2. Sube `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `.nojekyll`, `.gitignore`, `README.md` y las carpetas `icons/` y `assets/` (incluye la fotografía `hero.webp`). La carpeta `tests/` contiene pruebas de desarrollo y es opcional para publicar la app. `index.html` debe quedar en la raíz del repositorio.
3. Pulsa **Commit changes** en la rama `main`.
4. En **Settings > Pages**, elige **Deploy from a branch**, selecciona `main` y `/ (root)`, y guarda.
5. Cuando GitHub termine de desplegar, abre la URL de Pages: `https://charliedk.github.io/Gym-Tracker/`.
6. En el iPhone abre esa URL en Safari > Compartir > Añadir a pantalla de inicio. Abre la app desde su icono al menos una vez con conexión.

No subas archivos de copia de seguridad JSON: contienen tu historial personal y se guardan fuera del repositorio.

## Funcionalidad

- Biblioteca editable de ejercicios, agrupados por color y zona corporal (archivar conserva el historial).
- Rutinas reutilizables con ejercicios ordenados y número de series.
- Sesiones libres o basadas en rutinas; peso en kg, repeticiones y series completadas.
- Se recuerdan los valores del último entrenamiento del ejercicio.
- Calendario, historial editable y gráfico del peso máximo por sesión.
- Descanso configurable y temporizador con aviso a los 10, 3, 2 y 1 segundos restantes, y sonido distinto al finalizar.
- Opción para mantener la pantalla encendida durante el entrenamiento o descanso mediante Screen Wake Lock API.
- Datos locales en IndexedDB, borrador persistente, importación y exportación JSON.
- Service worker para uso sin conexión tras la primera carga online completa.

## Interfaz y navegación

- Cabecera compacta, contenido central desplazable y barra inferior persistente; la fotografía de Inicio se desplaza junto con su contenido.
- Durante un entrenamiento, la barra principal se sustituye por Inicio y Guardar entrenamiento. El temporizador ocupa su propia región inferior sin tapar series; cada serie se completa con su botón junto al peso y las repeticiones.
- La posición de desplazamiento se conserva al volver a una pantalla durante la sesión de uso. Los modales tienen su propio desplazamiento, con acciones accesibles.
- Diseño oscuro de alto contraste, superficies de vidrio, áreas seguras de iOS, tamaños táctiles y soporte para movimiento reducido.

## Copias de seguridad y conservación de datos

La aplicación guarda ejercicios, rutinas, sesiones, borrador y ajustes en IndexedDB, en el navegador o dispositivo. Una actualización de los archivos publicados **no borra los datos** mientras se conserve el mismo almacenamiento y dirección de la aplicación.

- **Ajustes > Exportar copia JSON:** crea una copia completa de todos los datos.
- **Ajustes > Importar copia JSON:** restaura una copia. La importación sustituye los datos existentes; exporta una copia previa si tienes información que quieras conservar.
- Para trasladar las rutinas creadas en `localhost:8000` al iPhone, exporta la copia en el ordenador, transfiérela al teléfono (por ejemplo, mediante iCloud Drive) e impórtala desde la app instalada.

No hay cuentas ni sincronización automática entre dispositivos. Conserva copias periódicas, especialmente antes de una actualización: el sistema o el usuario pueden eliminar el almacenamiento local.

## Actualizaciones y limitaciones

Al actualizar la aplicación, reemplaza los archivos modificados en GitHub y cambia el nombre de caché en `sw.js`. Si todavía aparece una versión anterior, vuelve a cargar la aplicación. En escritorio, puedes utilizar `Ctrl + F5` y comprobar el número de versión en Ajustes.

El temporizador no garantiza aviso con la app suspendida o el teléfono bloqueado. Mantener pantalla activa depende del sistema y requiere un navegador compatible y contexto seguro (HTTPS o localhost). En PWA instalada en iPhone, requiere iOS 18.4 o posterior. La prueba final debe realizarse en Safari del iPhone después de publicar.

La app no necesita dependencias, APIs externas ni datos de usuario en el repositorio.

## Validación antes de publicar

Para ejecutar las pruebas automáticas de escritorio con Node.js y Chrome instalado:

```powershell
node tests/smoke.mjs
```

Las pruebas comprueban rutinas, borradores, historial, progresión, señales del temporizador, recarga offline y arquitectura de scroll en Chromium con viewport móvil simulado. No sustituyen las pruebas de Safari en un dispositivo real.

En Safari del iPhone y también desde el icono instalado en la pantalla de inicio:

- Exporta primero una copia JSON de tus datos.
- Desplaza la biblioteca hasta el final: la navegación debe permanecer estable y el último ejercicio debe verse por completo.
- Abre una rutina larga, introduce peso y repeticiones con el teclado numérico, cierra el teclado y comprueba que no hay saltos ni campos tapados.
- Completa una serie y desplázate durante el descanso: el temporizador y las acciones deben seguir accesibles. Comprueba los avisos acústicos y la pantalla activa.
- Vuelve a Inicio, reanuda el borrador y abre/cierra un modal. Comprueba cambios de orientación y áreas seguras superior e inferior.
- Verifica que tus rutinas, registros y ajustes anteriores siguen disponibles después de actualizar a 1.2.0.

## Historial de versiones

### v1.2.0

- Rediseño visual oscuro de rendimiento deportivo, fotografía original optimizada y navegación translúcida.
- Shell de tres regiones, scroll central, controles persistentes de entrenamiento y temporizador independiente del contenido.
- Adaptación al viewport dinámico, áreas seguras, modales y gestión del teclado mediante Visual Viewport cuando está disponible.
- Compatibilidad con los datos anteriores sin migración del esquema, y caché offline actualizada.

### v1.1.0

- Selección de ejercicios agrupada por zona: tren superior (azul), tren inferior (naranja), core (morado) y otros (gris), con filtros y asignación manual de zona corporal.
- Preaviso acústico a los 10 segundos restantes, cuenta atrás 3-2-1 y sonido distinto al finalizar el descanso.
- Opción para mantener la pantalla encendida durante el entrenamiento o descanso, activada por defecto.
- Compatibilidad con los datos y las copias guardadas en la v1.0.0.

### v1.0.0

- Primera versión con biblioteca, rutinas, sesiones, historial, progresión, temporizador, copias JSON y uso sin conexión.
