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
    // Las fechas que se ven en la página salen solas de "birthday" y "start":
    // el "28 NOV" tachado, el "26 DIC" grande, el "Sábado 26 de diciembre, 3:30 p.m."
    // y los días de atraso. En los textos podés usar estas marcas:
    //   {dias}   días entre el cumpleaños y la fiesta (28)
    //   {dia}    día de la fiesta (26)
    //   {fecha}  fecha de la fiesta (26 de diciembre)
    //   {cumple} fecha del cumpleaños (28 de noviembre)
    tagline: "Solo {dias} días tarde…",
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
    "Como sabrán, mi cumpleaños fue el {cumple}. Pero sé que me extrañan, así que, solo por ustedes (no es que yo los extrañe), lo vamos a celebrar el {dia}. Vení y celebrémoslo.",
    "Este año se fue rápido. Agradecido con Dios porque los puedo volver a ver. Algunos de los mejores momentos del año están abajito. Bajá, deslizá para abajo, mirá las fotos, ayudame con las velas y al final confirmame si venís.",
  ],
  signoff: "Nos vemos el {dia},",

  // Fotos y videos, por escenas. Cada escena aparece al bajar con su frase
  // (prompt) y una o dos fotos o videos. Poné los archivos en images/.
  // Los videos (.mp4) se reproducen solos, sin sonido; "poster" es la imagen
  // que se ve mientras cargan.
  scenes: [
    {
      prompt: "Mucho tiempo lo pasé estudiando.",
      items: [
        { src: "images/estudio-pizarra.mp4", poster: "images/estudio-pizarra-poster.jpg", caption: "" },
        { src: "images/estudio-circuito.mp4", poster: "images/estudio-circuito-poster.jpg", caption: "" },
      ],
    },
    {
      prompt: "Y cuando digo mucho, es mucho.",
      items: [
        { src: "images/estudio-laboratorio.mp4", poster: "images/estudio-laboratorio-poster.jpg", caption: "" },
        { src: "images/estudio-protoboard.mp4", poster: "images/estudio-protoboard-poster.jpg", caption: "" },
        { src: "images/estudio-pizarra-llena.jpg", caption: "" },
      ],
    },
    {
      prompt: "Pero no todo fue estudiar.",
      items: [
        { src: "images/amigos-lentes.jpg", caption: "" },
        { src: "images/noche-ciudad.jpg", caption: "" },
      ],
    },
    {
      prompt: "Hubo salidas que no estaban en el plan.",
      items: [
        { src: "images/noche-selfie.jpg", caption: "" },
        { src: "images/restaurante.jpg", caption: "" },
      ],
    },
    {
      prompt: "Y hasta con buena suerte y bendecido.",
      items: [{ src: "images/carta-pokemon.mp4", poster: "images/carta-pokemon-poster.jpg", caption: "" }],
    },
    {
      prompt: "Y hubo gente que hizo el año mejor.",
      items: [
        { src: "images/selfie-sofa.jpg", caption: "" },
        { src: "images/pulgares.jpg", caption: "" },
      ],
    },
    {
      prompt: "Uno que otro momento para la foto.",
      items: [{ src: "images/flores.jpg", caption: "" }],
    },
    {
      prompt: "Llamadas hasta la madrugada, a distancia.",
      items: [{ src: "images/videollamada.jpg", caption: "" }],
    },
    {
      prompt: "Y bueno, su servidor.",
      items: [
        { src: "images/espejo.jpg", caption: "" },
        { src: "images/espejo-cuarto.jpg", caption: "" },
      ],
    },
  ],

  // Música de fondo. Empieza al abrir el sobre y se puede silenciar con el
  // botón de arriba a la derecha. Poné null para no tener música.
  // (Gymnopédie n.º 1 de Erik Satie, piano de Robin Alciatore, dominio público, Musopen.)
  music: { src: "audio/gymnopedie-1.mp3", volume: 0.8 },

  // Lo que aparece cuando se apagan todas las velas.
  wish: "Deseo pedido. Gracias por la ayuda.",
};
