// Catálogo central de productos de CENTINEL Shop.
export const products = [
  {
    id: 1,
    nombre: "Laptop Ultraligera Air 14",
    descripcionCorta: "Laptop liviana para estudio, trabajo y movilidad.",
    descripcionCompleta: "Laptop de 14 pulgadas con diseño delgado, batería de larga duración y rendimiento equilibrado para tareas académicas y profesionales.",
    precio: 489900,
    categoria: "Computadoras",
    stock: 7,
    imagen: "assets/img/laptop-ultraligera-air-14.webp",
    destacado: true,
    oferta: false
  },
  {
    id: 2,
    nombre: "Laptop Gaming GX15",
    descripcionCorta: "Potencia para gaming y productividad exigente.",
    descripcionCompleta: "Laptop gaming con pantalla de alta frecuencia, gráficos dedicados y sistema de refrigeración preparado para sesiones prolongadas.",
    precio: 725000,
    categoria: "Computadoras",
    stock: 4,
    imagen: "assets/img/laptop-gaming-gx15.webp",
    destacado: true,
    oferta: true
  },
  {
    id: 3,
    nombre: "Monitor Creator 27",
    descripcionCorta: "Pantalla amplia para creación y entretenimiento.",
    descripcionCompleta: "Monitor de 27 pulgadas con resolución nítida, colores precisos y conectividad versátil para escritorios de trabajo y creación de contenido.",
    precio: 219900,
    categoria: "Periféricos",
    stock: 11,
    imagen: "assets/img/monitor-creator-27.webp",
    destacado: false,
    oferta: true
  },
  {
    id: 4,
    nombre: "Teclado Mecánico MK80",
    descripcionCorta: "Teclado compacto con respuesta mecánica precisa.",
    descripcionCompleta: "Teclado mecánico de formato compacto con iluminación ajustable, teclas resistentes y conexión USB para gaming o escritura diaria.",
    precio: 54900,
    categoria: "Periféricos",
    stock: 18,
    imagen: "assets/img/teclado-mecanico-mk80.webp",
    destacado: false,
    oferta: false
  },
  {
    id: 5,
    nombre: "Mouse Ergonómico M5",
    descripcionCorta: "Control preciso con diseño cómodo para largas jornadas.",
    descripcionCompleta: "Mouse inalámbrico con sensor de alta precisión, botones configurables y forma ergonómica para trabajo y entretenimiento.",
    precio: 32900,
    categoria: "Periféricos",
    stock: 23,
    imagen: "assets/img/mouse-ergonomico-m5.webp",
    destacado: false,
    oferta: true
  },
  {
    id: 6,
    nombre: "Audífonos Inalámbricos Wave",
    descripcionCorta: "Sonido envolvente y comodidad sin cables.",
    descripcionCompleta: "Audífonos inalámbricos con cancelación de ruido, controles integrados y batería diseñada para acompañarte durante todo el día.",
    precio: 69900,
    categoria: "Audio",
    stock: 9,
    imagen: "assets/img/audifonos-inalambricos-wave.webp",
    destacado: true,
    oferta: true
  },
  {
    id: 7,
    nombre: "Parlante Portátil Beat",
    descripcionCorta: "Audio potente en un formato fácil de llevar.",
    descripcionCompleta: "Parlante portátil con conexión inalámbrica, controles sencillos y batería recargable para disfrutar música en interiores o exteriores.",
    precio: 42900,
    categoria: "Audio",
    stock: 14,
    imagen: "assets/img/parlante-portatil-beat.webp",
    destacado: false,
    oferta: false
  },
  {
    id: 8,
    nombre: "Silla Gaming Force",
    descripcionCorta: "Soporte y comodidad para tus sesiones de juego.",
    descripcionCompleta: "Silla gaming con respaldo alto, apoyabrazos ajustables y cojines de soporte para mantener una postura cómoda durante largas sesiones.",
    precio: 164900,
    categoria: "Gaming",
    stock: 6,
    imagen: "assets/img/silla-gaming-force.webp",
    destacado: true,
    oferta: false
  },
  {
    id: 9,
    nombre: "Control Inalámbrico Playpad",
    descripcionCorta: "Precisión y respuesta para jugar en distintas plataformas.",
    descripcionCompleta: "Control inalámbrico con vibración, batería recargable y diseño familiar para disfrutar juegos de acción, carreras y aventura.",
    precio: 59900,
    categoria: "Gaming",
    stock: 12,
    imagen: "assets/img/control-inalambrico-playpad.webp",
    destacado: false,
    oferta: true
  },
  {
    id: 10,
    nombre: "Hub USB-C 7 en 1",
    descripcionCorta: "Más conexiones para tu laptop en un solo accesorio.",
    descripcionCompleta: "Hub compacto con puertos HDMI, USB, lector de tarjetas y carga USB-C para ampliar las posibilidades de tu estación de trabajo.",
    precio: 38900,
    categoria: "Accesorios",
    stock: 20,
    imagen: "assets/img/hub-usb-c-7-en-1.webp",
    destacado: false,
    oferta: false
  },
  {
    id: 11,
    nombre: "Mochila Tech Urban",
    descripcionCorta: "Protección organizada para tus dispositivos.",
    descripcionCompleta: "Mochila resistente al agua con compartimentos acolchados para laptop, tablet, cargadores y accesorios de uso diario.",
    precio: 47900,
    categoria: "Accesorios",
    stock: 16,
    imagen: "assets/img/mochila-tech-urban.webp",
    destacado: false,
    oferta: true
  },
  {
    id: 12,
    nombre: "Cargador Rápido GaN 65W",
    descripcionCorta: "Carga eficiente para tus dispositivos compatibles.",
    descripcionCompleta: "Cargador compacto con tecnología GaN, dos puertos USB-C y potencia de 65 W para cargar laptops, tablets y teléfonos compatibles.",
    precio: 44900,
    categoria: "Accesorios",
    stock: 25,
    imagen: "assets/img/cargador-rapido-gan-65w.webp",
    destacado: true,
    oferta: false
  }
];

export const formatPrice = (price) =>
  new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0
  }).format(price);
