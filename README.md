# website-birthday

Carta de cumpleaños interactiva: un sobre de correo aéreo que se abre, una carta, una pared de fotos y velas que se apagan tocándolas o soplando al micrófono. HTML, CSS y JavaScript sin dependencias ni build, lista para GitHub Pages.

## Personalizar

Todo el contenido está en [`js/config.js`](js/config.js): nombre, carta, fotos, deseo y el bloque `event` con la fiesta.

- **Fiesta:** `event.start` es el inicio con hora de Honduras; de ahí salen la cuenta regresiva, el matasellos y el calendario.
- **Dirección:** al llenar `event.address` aparece el botón "Cómo llegar".
- **Fecha límite:** al llenar `event.rsvpDeadline` se muestra sobre el formulario.
- **WhatsApp:** `event.whatsapp` es el número que recibe las confirmaciones.

- **Fotos:** reemplaza los archivos de `images/` (ahora son placeholders) y ajusta la lista `photos`. Conviene reducirlas a unos 1600 px de ancho.
- **Enlace por persona:** agrega `?to=Nombre` al enlace y el sobre y el saludo salen con ese nombre.
- **Edad:** con `birthYear` el sello muestra la edad y hay una vela por año.

## Verla en local

Abre `index.html` en el navegador. El micrófono solo funciona en `https://` o `localhost`:

```sh
python3 -m http.server 8000
```

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub.
2. Settings → Pages → Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. La página queda en `https://<usuario>.github.io/website-birthday/`.
4. Para que WhatsApp muestre la vista previa, cambiá `og:image` en `index.html` por la URL completa, por ejemplo `https://<usuario>.github.io/website-birthday/og-image.png`.
