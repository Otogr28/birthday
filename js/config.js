// Todo lo que vas a querer cambiar está en este archivo.
// Edita el texto entre comillas, guarda y recarga la página.

window.CARD = {
  // De quién es la carta.
  name: "Oto",

  // Tu cumpleaños como "MM-DD".
  birthday: "11-28",

  // La fiesta. Cambiá aquí todo lo del evento.
  event: {
    title: "Oto's Birthday",
    // Inicio con la hora de Honduras (UTC-6). La cuenta regresiva usa este
    // instante, sin importar la zona horaria de quien abra la página.
    start: "2026-12-26T15:30:00-06:00",
    durationHours: 5,
    // Lo que se ve en grande al abrir la carta.
    realDate: "28 NOV",
    partyDate: "26 DIC",
    tagline: "Un poco tarde, pero en casa y con ustedes.",
    // Textos de la sección de detalles.
    when: "Sábado 26 de diciembre, 3:30 p.m.",
    where: "Mi casa",
    // Dirección para el botón "Cómo llegar". Vacía = el botón no aparece.
    address: "",
    // Fecha límite para confirmar, por ejemplo "20 de diciembre". Vacía = no se muestra.
    rsvpDeadline: "",
    // Número de WhatsApp para confirmar: solo dígitos, con código de país.
    whatsapp: "13512016075",
  },

  // Tu año de nacimiento. Se usa para el número del sello y la cantidad de velas.
  // Ponlo en null para ocultar la edad (el sello muestra una vela).
  birthYear: null,

  // Cuántas velas poner cuando birthYear es null.
  candles: 5,

  // Lo que sale en el sobre cuando el enlace no trae nombre.
  // Personaliza el enlace para cada persona con ?to=Nombre, por ejemplo:
  //   https://tuusuario.github.io/website-birthday/?to=Maria
  defaultRecipient: "ti",

  // La carta. Un texto por párrafo.
  letter: [
    "Como sabrán, mi cumpleaños fue el 28 de noviembre. Pero sé que me extrañan, así que, solo por ustedes (no es que yo los extrañe), lo vamos a celebrar el 26. Vení y celebrémoslo.",
    "Este año se fue rápido. Algunas de sus mejores partes están en las fotos de abajo, y es bastante probable que salgas en alguna.",
    "Bajá, mirá las fotos, ayudame con las velas y al final confirmame si venís.",
  ],
  signoff: "Nos vemos el 26,",

  // Fotos. Pon los archivos en la carpeta images/ y lístalos aquí.
  // Sirve cualquier forma. Si falta un archivo, sale un aviso en vez de romperse.
  photos: [
    { src: "images/01.jpg", caption: "Escribí aquí el pie de foto" },
    { src: "images/02.jpg", caption: "Y aquí otro" },
    { src: "images/03.jpg", caption: "" },
    { src: "images/04.jpg", caption: "" },
    { src: "images/05.jpg", caption: "" },
    { src: "images/06.jpg", caption: "" },
  ],

  // Lo que aparece cuando se apagan todas las velas.
  wish: "Deseo pedido. Gracias por la ayuda.",
};
