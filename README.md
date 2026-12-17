# Letcraft Elevate Dashboard FY27

Panel **de solo lectura** para las siete comunidades autónomas, con Microsoft Entra ID y Microsoft Graph. Fuente única: libro Excel privado en SharePoint.

## Publicar en GitHub
1. En el repositorio `AndreaLetcraft/letcraft-elevate-dashboard`, elige **Add file → Upload files**.
2. Descomprime el ZIP y sube **index.html, styles.css, config.js y app.js** a la raíz del repositorio. Confirma con **Commit changes**.
3. En **Settings → Pages → Build and deployment**, selecciona **Deploy from a branch**, rama **main**, carpeta **/(root)**, y guarda. Si Pages no está disponible para la visibilidad del repositorio, revisa el plan de GitHub. **No publiques datos privados como archivos estáticos**.
4. Abre `https://andrealetcraft.github.io/letcraft-elevate-dashboard/` e inicia sesión con Microsoft 365.

## Configuración de Entra
- App SPA (single-page application), redirect URI EXACTA `https://andrealetcraft.github.io/letcraft-elevate-dashboard/`.
- Permisos **delegados** `User.Read` y `Files.Read`; ningún secreto de cliente.
- El usuario debe tener acceso al libro compartido. El consentimiento debe estar permitido por las políticas de la organización.
- La configuración pública de `config.js` contiene IDs y enlace de referencia, **no** tokens ni secretos.

## Excel fuente
La aplicación consulta las hojas `Aragón`, `Baleares`, `Cantabria`, `Castilla y León` y crea fichas vacías para `Andalucía`, `Asturias` y `Valencia` mientras no existan hojas. Busca etiquetas como `Estado`, `Plataforma`, `Formato`, `Inicio`, `Fin`, `Matriculados en el campus`, `Inscritos`, `Insignia Explorer`.

Para el histórico, crea una hoja **Histórico semanal** con la primera fila:

`Fecha | Comunidad | Estado | Inscritos | Explorer | Seguimiento`

Añade **una fila por comunidad y semana**, sin sustituir las anteriores. La app muestra esas filas. Si usas una tabla de Excel, mantén los encabezados y coloca la tabla al inicio de la hoja.

## Prueba y diagnóstico
1. Abre la URL publicada, inicia sesión y comprueba las cuatro comunidades existentes.
2. Si recibes `403`, comprueba permisos de lectura y consentimiento de Entra. Si recibes `404`, comprueba el vínculo de SharePoint y el nombre de las hojas. Si recibes un error de Excel Graph, verifica que el libro es compatible con Excel REST API y que el usuario puede abrirlo en SharePoint.
3. Si aparece error de redirección, comprueba que el URI de Entra coincide **exactamente** con la URL publicada, incluida la barra final.
4. **Importante:** esta entrega no ha podido probarse contra el tenant autenticado. Puede ser necesario adaptar la resolución del enlace compartido o los permisos según las políticas de SharePoint.

## Seguridad y reporting
- No subas el XLSX ni un JSON exportado con datos internos a GitHub Pages.
- GitHub Pages distribuye el código del frontend; los datos se solicitan al navegador con el token delegado de la persona autenticada.
- El total de Explorer suma cifras de las hojas, sin deduplicación; no equivale necesariamente a la cifra oficial reconocida por Microsoft.
- El histórico semanal es de solo lectura desde el panel: las ediciones se realizan en el Excel de SharePoint.
