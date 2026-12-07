# SeñasFácil

Escribe o dicta en español y míralo deletreado, letra por letra, con el alfabeto manual de la **Lengua de Señas Peruana (LSP)**.

- Traductor en dos paneles: mensaje en español a la izquierda, escenario de señas a la derecha.
- Reproductor con pausa, anterior/siguiente, velocidad 0,5× / 1× / 1,5× y línea de tiempo agrupada por palabras.
- Modo **pantalla completa** para mostrarle las señas a otra persona.
- Alfabeto manual LSP para practicar (24 letras con imagen; J, Ñ y Z requieren movimiento).
- Dictado por voz con el reconocimiento del navegador (`es-PE`). No se guarda audio ni texto.

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `Ctrl` + `Enter` | Mostrar en señas |
| `Espacio` | Reproducir o pausar |
| `←` / `→` | Seña anterior o siguiente |
| `Inicio` | Volver a la primera seña |
| `F` | Pantalla completa |
| `Esc` | Salir de pantalla completa |

## Desarrollo

Requiere [Bun](https://bun.sh) 1.2+ (o Node 22 con el gestor que prefieras).

```sh
bun install
bun run dev      # http://localhost:5173
bun run test     # pruebas del motor de deletreo
bun run build    # build de producción
```

## Despliegue

El proyecto usa TanStack Start + Nitro. En Vercel, `vite.config.ts` activa el preset `vercel`
y `vercel.json` fija la instalación y el build con Bun. Para desplegar desde la terminal:

```sh
vercel deploy --prod
```

## Créditos

Imágenes del alfabeto: [Expo99, Static Hand Gestures of the Peruvian Sign Language Alphabet](https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet), licencia CC BY-SA 4.0.
El deletreo manual no sustituye una traducción completa a LSP ni a una persona intérprete.
