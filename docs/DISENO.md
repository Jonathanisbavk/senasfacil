# Diseño de SeñasFácil (rediseño de UX/UI)

## Referencias revisadas
sign.mt (Rylo), Hand Talk, Signapse, DeepL Translator, Lingvano y Be My Eyes.
Lo que se tomó de ellas:
- **DeepL / sign.mt:** traductor en una sola tarjeta de dos paneles, texto de entrada grande (20 px), contador.
- **Signapse:** modo "mostrar a la otra persona" en pantalla completa.
- **Lingvano / fingerspelling.xyz:** la mano como protagonista sobre un fondo sólido.
- **DeepL / Be My Eyes:** etiquetas accesibles en español en cada botón de icono, enlace para saltar al contenido.

## Sistema visual: sillar y tintes andinos
| Token | Hex | Uso |
| --- | --- | --- |
| Sillar | `#F2F3EF` | Fondo (piedra volcánica de Arequipa) |
| Añil | `#23306B` | Acción principal, bloque "Sobre la LSP" |
| Añil profundo | `#141A3A` | Escenario de señas |
| Cochinilla | `#C2185B` / `#F06A9B` | Solo la seña actual (letra gigante, progreso) |
| Tinta | `#15182B` | Texto |

Tipografías: **Atkinson Hyperlegible Next** (texto, diseñada para baja visión) y **Bricolage Grotesque** (titulares y la letra gigante).

## Principios
1. La seña actual es lo único que grita: letra gigante en cochinilla junto a la foto de la mano.
2. La palabra se ve completa con la letra actual resaltada, para que se entienda el deletreo.
3. Todo lo demás es sobrio: un solo acento de color, sin decoración.
4. Accesible por defecto: foco visible, objetivos táctiles de 44 px, `prefers-reduced-motion`, atajos con `aria-keyshortcuts`.
