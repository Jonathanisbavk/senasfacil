CORRECCIÓN URGENTE: IMPLEMENTAR MOTOR REAL DE TEXTO Y VOZ A SECUENCIA VISUAL DE SEÑAS

OBJETIVO PRINCIPAL

Tengo una aplicación existente llamada SeñasFácil, creada en este mismo proyecto Lovable.

Actualmente la aplicación tiene una interfaz, pero no cumple su propósito principal: el usuario introduce texto o voz y no obtiene una secuencia funcional de imágenes que representen señas.

Quiero que corrijas el proyecto existente y entregues un sistema completamente integrado que incluya:

1. Recursos visuales de lengua de señas incorporados desde el inicio.
2. Un motor que convierta automáticamente texto en una secuencia ordenada de recursos visuales.
3. Reproducción automática, imagen por imagen.
4. Entrada mediante micrófono y transcripción.
5. Controles reales de reproducción.
6. Diseño moderno, accesible y responsive.

REQUISITO INNEGOCIABLE: el usuario final NO debe buscar, descargar, subir, registrar ni administrar imágenes. La aplicación debe venir con su catálogo inicial de recursos ya incorporado.

No crear pantallas de carga de recursos, importadores, administradores de imágenes o solicitudes de archivos al usuario.

No crear otro proyecto. Corrige el que ya existe.

⸻

1. INCORPORACIÓN AUTOMÁTICA DE RECURSOS VISUALES

La primera tarea es incorporar imágenes auténticas y reutilizables del alfabeto manual de Lengua de Señas Peruana (LSP).

Fuente inicial

Utiliza este repositorio público:

https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet

Contiene imágenes de 24 configuraciones manuales estáticas del alfabeto de LSP, con licencia CC BY-SA 4.0.

Procedimiento obligatorio:

1. Inspecciona el repositorio y su estructura real.
2. Identifica las imágenes disponibles y su correspondencia con cada letra.
3. Selecciona una representación clara por cada letra disponible, priorizando visibilidad de dedos, orientación y buena calidad.
4. Descarga e incorpora las imágenes seleccionadas dentro de los recursos estáticos del proyecto.
5. Optimiza las imágenes para carga web, sin alterar el gesto representado.
6. Mantén la atribución de la fuente y cumple las condiciones de la licencia.
7. Crea un diccionario de correspondencia entre letras y rutas locales.
8. Verifica que cada archivo exista y se pueda visualizar.

Usa rutas locales como:

/signs/alphabet/a.webp

/signs/alphabet/b.webp

/signs/alphabet/c.webp

Estas rutas son convenciones propuestas: adáptalas a los archivos reales incorporados.

No inventes nombres ni rutas sin crear sus respectivos archivos.

El repositorio contiene 24 letras estáticas; no supongas que incluye J, Ñ y Z. Para letras ausentes, busca representaciones específicas de LSP con permisos adecuados. Si no existen, márcalas como pendientes, sin sustituirlas por gestos inventados.

Fuente complementaria de señas

Evalúa la utilización de los videos segmentados de LSP publicados por la PUCP:

https://datos.pucp.edu.pe/dataset.xhtml?persistentId=hdl:20.500.12534/OJYYYS

Este conjunto está publicado con licencia CC0 e incluye videos originales y segmentados por seña.

No descargues el paquete completo de aproximadamente 1 GB si no es necesario.

Si puedes identificar, extraer y validar de forma confiable algunos clips etiquetados, incorpora una pequeña selección optimizada al catálogo de vocabulario.

No asignes palabras a videos cuyo significado no hayas podido verificar.

No utilices recursos ASL etiquetándolos como LSP.

⸻

2. MOTOR AUTOMÁTICO DE CONVERSIÓN

Implementa un motor de conversión real llamado textToSignSequence.

Debe funcionar completamente en el navegador y no requerir llamadas a inteligencia artificial de pago.

Entrada

Recibe un texto en español.

Ejemplo:

“HOLA CASA”

Procesamiento

Paso 1. Normalizar el texto:

* Convertir a mayúsculas.
* Eliminar espacios duplicados.
* Conservar la letra Ñ.
* Normalizar vocales acentuadas para la búsqueda alfabética.
* Separar palabras respetando su orden.
* Excluir signos de puntuación del deletreo, preservando pausas cuando resulte conveniente.

Paso 2. Buscar expresiones verificadas:

* Primero buscar la frase completa.
* Después buscar expresiones de varias palabras, priorizando la coincidencia más larga.
* Después consultar palabras disponibles.
* Finalmente, cuando no exista una seña de vocabulario, utilizar deletreo manual.

Paso 3. Construir una secuencia de reproducción ordenada.

Cada elemento debe incluir:

* ID.
* Palabra o expresión de origen.
* Tipo: seña de vocabulario, expresión completa o letra manual.
* Ruta real del recurso.
* Formato de archivo.
* Duración.
* Índice.
* Fuente y licencia.

Paso 4. Iniciar el reproductor.

La función de conversión nunca debe modificar ni desordenar el texto original.

EJEMPLO FUNCIONAL OBLIGATORIO

Usuario introduce:

“HOLA”

Si no existe una seña de vocabulario verificada para HOLA, construir la siguiente secuencia de deletreo:

H → O → L → A

El visor debe:

1. Mostrar la imagen real correspondiente a H.
2. Cambiar automáticamente a O.
3. Cambiar automáticamente a L.
4. Cambiar automáticamente a A.
5. Finalizar y ofrecer la opción de repetir.

Al escribir:

“CASA”

Debe mostrar:

C → A → S → A

Al escribir:

“HOLA CASA”

Debe completar primero HOLA, hacer una pausa breve entre palabras y después reproducir CASA.

No reemplazar esta secuencia por letras de texto grandes, emojis, iconos o imágenes genéricas.

Se deben visualizar las imágenes reales de las configuraciones manuales.

Cuando se usa el alfabeto, indicar visiblemente “Deletreo manual LSP”. No presentarlo como traducción gramatical completa.

Si existe una seña de vocabulario verdaderamente verificada, utilizar su recurso en lugar de deletrear la palabra.

⸻

3. REPRODUCTOR AUTOMÁTICO DE SEÑAS

Crear o corregir el componente SignSequencePlayer.

El reproductor tendrá un visor principal que mostrará un solo recurso visual a la vez.

Comportamiento

* Reproducir automáticamente después de convertir.
* Duración inicial para imágenes: 1,2 segundos.
* Pausa entre palabras: 400 ms.
* Permitir velocidades 0.5x, 1x y 1.5x.
* Reproducir los videos hasta el final antes de avanzar.
* Precargar el siguiente recurso visual.
* Evitar parpadeos entre imágenes.
* Utilizar transiciones discretas, sin animaciones distractoras.
* Ajustar imágenes con object-fit: contain.
* Mantener visible la configuración completa de las manos.

Controles funcionales

* Play.
* Pausa.
* Anterior.
* Siguiente.
* Reiniciar.
* Repetir.
* Velocidad.
* Barra de progreso.

Todos los controles deben responder a clic y táctil.

Crear un hook useSignPlayback para manejar:

* sequence
* currentIndex
* isPlaying
* playbackSpeed
* isLooping
* status

Utilizar temporizadores gestionados correctamente con useEffect, useRef y limpieza de efectos.

Al cambiar de texto, detener la reproducción anterior, cancelar temporizadores, reiniciar el índice y comenzar la nueva secuencia.

No permitir que se reproduzcan varias secuencias simultáneas.

⸻

4. CONVERSIÓN DE VOZ

Mantener la funcionalidad de texto e incorporar el reconocimiento de voz real.

Utilizar Web Speech API:

SpeechRecognition o webkitSpeechRecognition.

Configurar español de Perú (es-PE).

Flujo:

1. Usuario pulsa el micrófono.
2. Se solicita permiso.
3. Se muestra estado “Escuchando”.
4. La voz se transcribe a texto.
5. El usuario pulsa “Detener” o finaliza su intervención.
6. Se muestra el texto reconocido para revisión.
7. Al finalizar la entrada confirmada, se ejecuta textToSignSequence.
8. Se reproduce automáticamente la secuencia de recursos disponibles.

El audio y el texto deben utilizar exactamente el mismo motor de conversión. No dupliques la lógica.

Manejar navegadores incompatibles, permisos denegados, ausencia de voz y errores de reconocimiento.

⸻

5. DISEÑO VISUAL Y RESPONSIVE

Preserva la identidad de SeñasFácil y mejora los componentes existentes.

Estilo: SaaS premium de accesibilidad, minimalista, tecnológico y muy fácil de usar.

Paleta:

* Azul profundo: #14213D
* Turquesa: #0D9488
* Blanco: #FFFFFF
* Fondo: #F8FAFC
* Texto: #0F172A
* Bordes: #E2E8F0

Tipografía: Inter.

Escritorio

Diseño de dos columnas:

40% izquierda: entrada

* Selector Texto / Voz.
* Campo de texto grande.
* Botón principal “Convertir a señas”.
* Transcripción editable.
* Estados de reconocimiento de voz.

60% derecha: reproducción

* Visor grande para imágenes o videos.
* Expresión actual.
* Indicador del elemento actual.
* Progreso.
* Controles.
* Selector de velocidad.

Debajo, una línea horizontal de miniaturas que muestre la secuencia real que se reproducirá.

La miniatura activa debe estar resaltada.

Móviles

Diseño mobile-first de una sola columna.

Orden:

1. Header compacto.
2. Entrada de texto o voz.
3. Botón de conversión.
4. Reproductor visual.
5. Controles.
6. Miniaturas desplazables.

Requisitos:

* Sin scroll horizontal de página.
* Botones táctiles de mínimo 44 px.
* Padding lateral de 16 px.
* Visor visual responsivo.
* Imágenes completas, sin recortar manos.
* Controles distribuidos sin superponerse.
* Tamaño de texto legible.
* Soporte para 320 px de ancho o superior.

Utilizar Tailwind CSS y componentes actuales del proyecto. Evitar instalar bibliotecas de diseño adicionales.

Estados

Estado inicial: “Escribe o habla para comenzar”.

Estado reproduciendo: recurso visual real, sin placeholders.

Estado sin recurso: identificar específicamente la letra o seña faltante.

Estado finalizado: último recurso visible y botón para repetir.

⸻

6. PRUEBAS FUNCIONALES QUE DEBES EJECUTAR

Esta tarea no puede terminar únicamente cuando la interfaz se vea bonita.

Prueba 1: recursos integrados

Verificar que las imágenes incorporadas están físicamente disponibles en el proyecto y devuelven contenido válido.

No asumir que las rutas funcionan.

Prueba 2: texto HOLA

Introducir “HOLA”.

Resultado esperado:

* 4 recursos correspondientes a H, O, L y A, salvo que exista una seña completa verificada de HOLA.
* Reproducción automática.
* Progreso correcto.
* Ninguna imagen rota.

Prueba 3: CASA

Introducir “CASA”.

Verificar la secuencia C-A-S-A y que cada imagen cambia realmente.

Prueba 4: HOLA CASA

Comprobar orden y pausa entre palabras.

Prueba 5: controles

Durante la reproducción:

* Pausar y comprobar que la imagen queda fija.
* Reanudar sin saltar elementos.
* Volver al recurso anterior.
* Avanzar.
* Cambiar velocidad.
* Repetir al finalizar.

Prueba 6: voz

En navegador compatible, dictar “Hola casa”, revisar la transcripción y verificar que utiliza el mismo motor y reproduce los recursos.

Prueba 7: responsive

Verificar en 360, 390, 768 y 1280 px de ancho.

No deben existir controles ocultos, imágenes recortadas o desbordamientos.

Prueba 8: errores

Probar texto vacío, caracteres no compatibles, imágenes faltantes y nueva conversión durante una secuencia activa.

Una letra sin imagen no debe bloquear las siguientes.

⸻

7. OPTIMIZACIÓN DE CRÉDITOS Y RECURSOS

Prioridades:

* Reutilizar los componentes existentes.
* Hacer cambios precisos en los archivos necesarios.
* No crear nuevas páginas.
* No integrar Supabase.
* No utilizar APIs pagadas.
* No generar imágenes con modelos de IA.
* No utilizar avatares 3D.
* No crear paneles administrativos.
* No instalar dependencias innecesarias.
* No descargar miles de imágenes repetidas.
* Mantener recursos optimizados en el proyecto.
* Usar caché y precarga selectiva.
* Conservar la arquitectura simple.

No consumas créditos de ejecución generando traducciones con IA en cada interacción.

⸻

8. CRITERIO FINAL DE ÉXITO

El usuario debe abrir la aplicación, escribir “HOLA” y ver automáticamente una secuencia real de imágenes H-O-L-A, sin configurar ni subir absolutamente nada.

Debe poder escribir nuevas palabras y utilizar automáticamente los recursos del alfabeto disponible como mecanismo de deletreo.

Si existen señas de vocabulario verificadas, deben tener prioridad sobre el deletreo.

Todas las imágenes deben estar integradas en la aplicación y las rutas deben funcionar.

No simules una conversión exitosa mediante texto, imágenes aleatorias, emojis o iconos.

No confundas deletreo con traducción a LSP.

No consideres la tarea completada si solo creaste el algoritmo pero todavía no existen recursos visuales funcionales.

IMPLEMENTA LAS CORRECCIONES DIRECTAMENTE EN EL PROYECTO EXISTENTE.

Al finalizar, informa:

1. Cuántos recursos reales quedaron incorporados.
2. Qué fuente y licencia utiliza cada grupo de recursos.
3. Qué palabras o letras se pueden representar.
4. Qué pruebas ejecutaste realmente.
5. Qué limitaciones quedan pendientes.

No solicites al usuario cargar imágenes ni configurar un catálogo. Esta tarea incluye la integración automática de los recursos disponibles.