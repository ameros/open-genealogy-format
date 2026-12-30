# Guía de Open Genealogy Viewer

Esta guía explica las principales funciones de Open Genealogy Viewer para trabajar con proyectos genealógicos.

## Abrir un proyecto o probar un ejemplo

Usa **Proyecto / ejemplos…** para crear un proyecto vacío o cargar un ejemplo. Hay ejemplos con nombres de campos en inglés y polaco, claves personalizadas y datos importados desde GEDCOM.

También puedes crear un enlace directo a un ejemplo, un registro y una vista del Viewer. El parámetro `sample` carga un ejemplo integrado; `individual`, `family` o `source` selecciona un registro; y `view` abre una visualización. Los identificadores funcionan con o sin los caracteres `@` que los rodean.

Por ejemplo, `?sample=en-timeline&individual=I-T1&view=timeline` abre la cronología de una persona; `?sample=en-source-network&source=S1&view=source-network` abre la red de fuentes centrada en una fuente; y `?sample=en-gedcom&individual=I1604&view=map` abre el mapa de la persona si hay coordenadas válidas. Usa `view=tree` con un registro Individual o Family para abrir el árbol familiar.

Las vistas admitidas son `tree`, `timeline`, `source-network` y `map`. La vista solicitada solo se abre cuando termina de cargarse el ejemplo y se verifica el registro. Si el registro o la vista no existen o son incompatibles, se muestra un mensaje de estado. Los enlaces antiguos `sample` + `individual` siguen funcionando.

## Elegir un tema de color

Abre **Configuración del proyecto** y elige Greens-n-Roses, Arboreal o Meadow en el selector **Tema de color**. Meadow ofrece una interfaz clara, casi blanca, y colores azules, coral y amarillos para el árbol. Viewer sigue automáticamente la preferencia clara u oscura del navegador o del sistema; no hay un interruptor de apariencia independiente. El tema elegido se guarda en este navegador.

## Trabajar con registros

Viewer muestra los registros del proyecto. Selecciona uno para consultar sus detalles y seguir los enlaces a registros relacionados. Mantén cada persona, familia y fuente en un registro separado y conéctalos mediante referencias.

Al añadir un registro, Viewer intenta continuar el patrón de identificadores usado por los registros de ese tipo, contando desde el número existente más alto y no desde la cantidad de registros. Esto funciona con identificadores importados de GEDCOM y con convenciones YAML reconocibles. Si no puede identificar el patrón con fiabilidad, usa prefijos inspirados en GEDCOM, como `@I1@` para personas y `@F1@` para familias. Los identificadores y referencias existentes nunca se reescriben.

## Entender los nombres de los campos

El diccionario proporciona etiquetas legibles y organiza los campos para su visualización. La clave del campo sigue siendo el identificador de los datos: cambiar su etiqueta no cambia la clave almacenada. Se permiten claves personalizadas; añádelas al diccionario para asignarles una etiqueta clara u organizarlas.

## Mostrar un pie de foto bajo el retrato

Configura `@meta@.image_field` para seleccionar el campo del retrato. Si el registro también tiene un pie de foto o crédito, establece `@meta@.image_caption` con el nombre de ese campo (por ejemplo, `obje_titl`). Su valor aparece en cursiva debajo del retrato en la ficha de detalles. Este ajuste no modifica el valor almacenado ni se muestra en los nodos del árbol.

## Elegir qué nombres se muestran

Un registro Individual puede guardar varias variantes de nombre. Viewer utiliza los ajustes de visualización de nombres en `@meta@` para elegir el título de una persona y el nombre que aparece en las referencias. Cambiar este ajuste no reescribe los nombres registrados. Consulta [Visualización de nombres](specs/NAME-DISPLAY.md), con ejemplos de dos matrimonios en los que uno utiliza un nombre específico de la familia y el otro recurre al nombre del registro Individual vinculado.

## Explorar el árbol familiar

Abre la vista de árbol. Selecciona un nodo para centrarte en ese registro; utiliza los controles de antepasados, descendientes y generaciones para cambiar el alcance de la familia mostrada. Usa el zoom y el desplazamiento para moverte por el gráfico. El árbol muestra las relaciones ya presentes en los registros Family; no inventa relaciones que falten. Consulta [Vista de árbol](specs/TREE-VIEW.md) para conocer la configuración.

## Explorar las conexiones entre fuentes

Selecciona un registro Source y abre la acción de árbol para ver la **Red de fuentes**. El gráfico conecta esa fuente con las personas y familias que la citan. Selecciona una persona o familia conectada para centrar de nuevo el gráfico en ese registro y explorar sus otras fuentes. Cuando existen, los detalles de la conexión indican el evento o grupo repetido en el que se cita la fuente. La red es de solo lectura: muestra referencias existentes y no añade, cambia ni deduce datos genealógicos.

## Explorar la cronología de una persona

Abre una ficha Individual y elige **Mostrar cronología**. La cronología SVG reúne las fechas configuradas de esa persona, matrimonios y divorcios de los registros Family vinculados, nacimientos de hijos y fallecimientos de cónyuges e hijos relacionados mediante esas familias. El nacimiento de un cónyuge permanece en su propia cronología. La muerte de un hijo solo aparece si cae dentro del periodo de vida conocido del progenitor seleccionado, incluidos los límites; si se desconoce el nacimiento o fallecimiento del progenitor, ese límite se considera abierto. Cada persona relacionada aparece una sola vez, aunque figure en varias familias vinculadas.

Configura fechas adicionales en `@meta@.tree.individual.additional_dates`. Usa `event_label` para una etiqueta fija o `event_field` para obtenerla de la misma ocurrencia del evento. Las rutas con puntos, como `resi.date`, permiten indicar grupos anidados repetidos. Cada ocurrencia conserva sus propios detalles y utiliza las etiquetas del diccionario.

Arrastra para desplazar la vista y usa la rueda del ratón o los botones de zoom. La cronología se ajusta al espacio disponible al abrirse; el icono de restablecer vista vuelve a encajarla. Selecciona un evento para ver sus detalles y abrir una persona relacionada. Es una vista de solo lectura: no crea ni modifica hechos genealógicos. Consulta [Configuración de la cronología](specs/TREE-VIEW.md#person-timeline) y prueba el [ejemplo de cronología](samples/sample-en-person-timeline.ogf.yaml).

## Guardar y exportar

Con un registro Individual seleccionado, usa **Informe de antepasados PDF** en el menú Exportar para crear un informe A4 horizontal. Comienza con esa persona, sigue los registros Family configurados a través de las generaciones conocidas de antepasados e incluye solo los hermanos del probando. Las generaciones posteriores contienen únicamente antepasados directos; se excluyen los hermanos de los antepasados. La última sección reproduce como texto los registros Family pertinentes; no dibuja un diagrama familiar. Usa el diálogo de impresión del navegador para imprimir o elegir **Guardar como PDF**.

El informe incorpora los retratos disponibles antes de abrir la vista de impresión, incluidas las imágenes de una carpeta multimedia local. Todas las fichas reservan la misma columna para el retrato, aunque no haya imagen, para mantener alineado el texto. Si aparece un pie de foto bajo el retrato, ese campo no se repite en los detalles. Los textos del informe, incluidos los encabezados de generación, siguen el idioma de Viewer. Los cónyuges del probando aparecen como fichas relacionadas. La navegación entre padres, cónyuges e hijos sigue el modelo GEDCOM/OGF: los enlaces de las fichas de personas llevan al registro Family correspondiente, nunca directamente de una persona a otra. Los valores usan las mismas etiquetas de opciones que las tarjetas del Viewer; las etiquetas de campo se alinean a la izquierda y los identificadores no aparecen. El recuento de hermanos indica cuántos se muestran del total conocido. Cada página agrupa una o dos fichas completas; si una ficha cabe entera, pasa a la página siguiente en vez de dividirse.

El menú **YAML** permite editar YAML en Viewer, abrir un archivo YAML del ordenador o descargar el proyecto completo. Usa **Exportar árbol** para la salida PDF; SVG sigue disponible en los formatos avanzados.

El árbol también puede exportarse como SVG o prepararse para imprimir en PDF:
- **SVG** exporta el árbol visible como ilustración vectorial sin fotografías; está en **Formatos avanzados de exportación**.
- **PDF** abre un diseño de impresión. En el navegador, elige **Imprimir → Guardar como PDF**. Admite A4 a A0, vertical u horizontal, y dos escalas: **Ajustar a una página** reduce todo el árbol a una hoja; **Tamaño real** conserva su escala y lo distribuye en varias páginas si hace falta.

Para obtener un PDF limpio, selecciona el mismo papel y orientación en el diálogo de impresión y desactiva encabezados y pies de página. Revisa el PDF antes de enviarlo a imprimir, especialmente si el árbol es grande y contiene fotografías.

## Aprender a escribir datos genealógicos

Visita [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) para una introducción paso a paso sobre cómo escribir registros de personas y familias, usar fechas y fuentes, añadir fotografías y aprender con ejemplos YAML completos.

El botón **Abrir YAML del ejemplo actual** abre el archivo real del ejemplo seleccionado. El menú **YAML** independiente permite editar o descargar el proyecto que está actualmente en memoria. También puedes consultar los ejemplos [en inglés](samples/sample-en.ogf.yaml), [derivado de GEDCOM](samples/sample-en-from-gedcom.ogf.yaml), [polaco](samples/sample-pl.ogf.yaml), [grupos repetidos](samples/sample-en-repeated-events.ogf.yaml), [cronología](samples/sample-en-person-timeline.ogf.yaml), [historial de nombres matrimoniales](samples/sample-en-marriage-name-history.ogf.yaml) y [tradiciones de nombres](samples/sample-en-naming-traditions.ogf.yaml). El ejemplo también muestra a un marido que adopta el apellido de su esposa (Jack White) y a Jacqueline Kennedy Onassis usando nombres contextuales distintos en dos matrimonios.

## Documentación técnica

- [Especificación OGF](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — reglas del formato de datos.
- [Guía de importación GEDCOM](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — conservación de la información importada, incluidas las estructuras repetidas.
- [Vista de árbol](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — configuración y comportamiento del árbol.
- [Visualización de nombres](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — variantes y ajustes de visualización de nombres.

## Compartir una persona

Usa el icono de compartir en una ficha Individual para copiar un enlace a esa persona. Si el registro pertenece a un ejemplo integrado, el enlace abre el ejemplo y selecciona automáticamente a la persona.

En tu propio proyecto, el enlace contiene el identificador del registro de la persona. Envía también el archivo YAML de OGF; el destinatario podrá abrir el enlace, cargar ese archivo y Viewer seleccionará a la persona indicada. Los datos YAML no se suben ni se incluyen en el enlace.
