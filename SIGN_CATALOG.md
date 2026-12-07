# Catálogo LSP de SeñasFácil

## Recursos incorporados
- 24 imágenes del alfabeto manual LSP (A–Y sin J, Ñ, Z) en `public/signs/alphabet/*.webp`.
- Fuente: Expo99, *Static Hand Gestures of the Peruvian Sign Language Alphabet* — CC BY-SA 4.0 (ver `public/signs/alphabet/ATTRIBUTION.md`).
- J, Ñ y Z requieren movimiento y no están en la fuente: se informan como letras sin imagen, sin bloquear el resto.
- Señas de vocabulario: ninguna aún. El dataset CC0 de la PUCP (videos segmentados) no se incorporó porque no se pudo verificar el significado de los clips sin descargar ~1 GB.

## Motor
`textToSignSequence` (`src/lib/signs/translationService.ts`): normaliza (mayúsculas, sin tildes, conserva Ñ), busca frase completa → expresión más larga → palabra en `signDictionary` (solo `verified`), y si no existe deletrea con el alfabeto. Pausa de 400 ms entre palabras, 1,2 s por imagen.

## Añadir señas verificadas
Agrega entradas a `signDictionary` con `verification: 'verified'`, fuente y licencia; tienen prioridad sobre el deletreo.
