

//VERSIONS CHANGES
export const APP_VERSION = '1.0.44';

//RECORDAR CAMBIAR ESTA VARIABLE A 'PRODUCTION' CUANDO SE SUBA UNA NUEVA VERSION DE LA APP 
export let BUILD_TYPE = 'TESTING';


export let DEFAULT_AVATAR = 'https://i.imgur.com/NvB4Mhc.png';
// export let DEFAULT_CAT_THUMB = 'assets/imgs/default-thumbnail.jpg';
export let DEFAULT_ITEM_THUMB = 'assets/img/default-thumbnail.jpg';
export let DEFAULT_STORE_LOGO = './assets/img/Menoo_Logo-Final_color-3.png';
export let RESIZED_IMG_FOLDER = 'resized';
export let DEFAULT_CUSTOM_CATEGORY_IMG = 'plato_cubiertos.png';
export let CATEGORY_IMAGES_PATH = 'assets/img/categories/';
// export let ORDER_STATUS_pendiente = 'pendiente';
export let ORDER_STATUS_DELIVERING = 'delivering';
export let ORDER_STATUS_servido = 'servido';
export let ORDER_STATUS_cancelado = 'cancelado';
export let ADMIN_ORDER_NUMBER_START = 10000;
export let AUTH_ERROR_NO_PERMISSION = 'Sin permiso. Consulta al administrador.';
export let SECONDS_TO_CLOSE_NOTIFICATION = 15;
export let MOROSE_PENALTY = 25;
export let TAKEAWAY_CANCEL_LIMIT = 30;
export let TAKEAWAY_SERV_TIME = 15;
export let TAKEAWAY_CANCEL_GRACE = 15;
export let BOOKING_ORDER_CANCEL_LIMIT = 60;
export let BOOKING_ORDER_SERVE_LIMIT = 15;
export let INTERVAL_MINUTES = 15;
export let RUT_LENGTH = 12;
export const AUTO_ACCEPT_INTERVAL = 10000;
export const SIXTY_MINUTES = 60;
export const ZERO_HOURS = '00:00';
export const TWENTY_THREE_FORTY_FIVE = '23:45';
export const TWENTY_FOUR = '24:00';
export const TWENTY_FOUR_NUMBER = 24;
export const TWELVE_NUMBER = 12;
export const MIN_COST_PER_PERSON = 100;
export const CAN_SWITCH_TABLE = false;
export const TAKE_AWAY_SOUND_TIME = 1000 * 30;
export const CANCEL_ERROR_TYPE = 'cancel';

export const QR_ACTION_OPEN_TABLE = 1;
export const QR_ACTION_JOIN_TABLE = 2;
export const QR_ACTION_TAKE_AWAY_ON_DEMAND = 3;
export const QR_ACTION_MARKET_PLACE = 4;
export const QR_ACTION_BOOKING = 5;

export const DAY_OF_WEEK_ARRAY = [
  { number: 0, name: 'Domingo' },
  { number: 1, name: 'Lunes' },
  { number: 2, name: 'Martes' },
  { number: 3, name: 'Miércoles' },
  { number: 4, name: 'Jueves' },
  { number: 5, name: 'Viernes' },
  { number: 6, name: 'Sábado' },
];

export const CURRENCY_UNITS = [{ name: '01', qty: 0 }, { name: '02', qty: 0 }, { name: '05', qty: 0 }, { name: '10', qty: 0 }, { name: '20', qty: 0 },
{ name: '50', qty: 0 }, { name: '100', qty: 0 }, { name: '200', qty: 0 }, { name: '500', qty: 0 }, { name: '1000', qty: 0 }, { name: '2000', qty: 0 },];

export const HOURS = [
  '00',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
  '23',
];

export const MINUTES = [
  '00',
  '05',
  '10',
  '15',
  '20',
  '25',
  '30',
  '35',
  '40',
  '45',
  '50',
  '55',
];

export const ALPHA_NUMERIC_ALPHABET =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const MENOO_DOWNLOAD_URL = 'https://www.menoo.com.uy/download.html?';
export let PAGE_ICON = 'ios-home-outline';

/**
 * API url
 */
 export const API_URL = BUILD_TYPE =='TESTING' ? 'https://testing.menooservices.com/' : 'https://menooservices.com/';


export const category_images = [
  { fileName: DEFAULT_CUSTOM_CATEGORY_IMG },
  { fileName: 'americana.png' },
  { fileName: 'armenia.png' },
  { fileName: 'bebidas_alcoholicas.png' },
  { fileName: 'bebidas.png' },
  { fileName: 'brunch.png' },
  { fileName: 'cafe.png' },
  { fileName: 'calzone.png' },
  { fileName: 'carnes.png' },
  { fileName: 'Cena.png' },
  { fileName: 'cerveza.png' },
  { fileName: 'comida_congelada.png' },
  { fileName: 'Desayuno.png' },
  { fileName: 'empanadas.png' },
  { fileName: 'ensaladas.png' },
  { fileName: 'Entrada.png' },
  { fileName: 'falafel.png' },
  { fileName: 'hamburguesas.png' },
  { fileName: 'helados.png' },
  { fileName: 'hindú.png' },
  { fileName: 'internacional.png' },
  { fileName: 'lemenyun.png' },
  { fileName: 'Mediteranea.png' },
  { fileName: 'menu_infantil.png' },
  { fileName: 'meriendas.png' },
  { fileName: 'Mexicana.png' },
  { fileName: 'minutas.png' },
  { fileName: 'panchos.png' },
  { fileName: 'parrilla.png' },
  { fileName: 'pasta.png' },
  { fileName: 'peruano.png' },
  { fileName: 'pescadosYmariscos.png' },
  { fileName: 'picada.png' },
  { fileName: 'pizzas.png' },
  { fileName: 'pollo.png' },
  { fileName: 'postres.png' },
  { fileName: 'ramen_asiatica.png' },
  { fileName: 'sandwiches.png' },
  { fileName: 'shushi.png' },
  { fileName: 'sin_gluten.png' },
  { fileName: 'tapas.png' },
  { fileName: 'tartas.png' },
  { fileName: 'tortillas.png' },
  { fileName: 'vegano.png' },
  { fileName: 'venezolana.png' },
  { fileName: 'vinos.png' },
  { fileName: 'wraps.png' },
];


/**
 * Firebase config
 */
 export const firebaseConfig = BUILD_TYPE =='TESTING' ? {
  apiKey: 'AIzaSyCr5efpQ1cIpJmFw1Yjx6j2Wrm61q85h-M',
  authDomain: 'menootest-9fa5a.firebaseapp.com',
  databaseURL: 'https://menootest-9fa5a.firebaseio.com',
  projectId: 'menootest-9fa5a',
  storageBucket: 'menootest-9fa5a.appspot.com',
  messagingSenderId: '152369353977',
  appId: '1:152369353977:web:713eecbc2f9db9786d3e28',
}: {
  apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
  authDomain: "comemosya.firebaseapp.com",
  databaseURL: "https://comemosya.firebaseio.com",
  projectId: "comemosya",
  storageBucket: "comemosya.appspot.com",
  messagingSenderId: "713407117701"
};
