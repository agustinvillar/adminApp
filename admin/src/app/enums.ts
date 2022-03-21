
export enum promotionStatus {
  porAprobar = 'porAprobar',
  Aceptada = 'Aceptado',
  Rechazada = 'Rechazada'
}

export enum orderType {
  TakeAway = "TakeAway",
  Reserva = "Reserva",
  Mesa = "Mesas"
}

export enum bookingStatus {
  Aceptada = 'aceptada',
  Cancelada = 'cancelada',
  Caducada = 'caducada',
  Eliminada = 'eliminada',
  EliminadaAdm = 'eliminadaR',
  asistida = 'asistida'
}

export enum orderStatus {
  Pendiente = 'pendiente',
  Preparando = 'preparando',
  Servido = 'servido',
  Cancelado = 'cancelado',
  Aceptado = 'aceptado',
  Pronto = 'pronto',
  Reembolsado = 'reembolsado'
}

export enum userType {
  cahseer = 'Cajero',
  waiter = 'Mozo',
  admin = 'admin',
  backoffice = 'backoffice',
  MARKET = 'market'
}

export enum cancelSource {
  customer = 'cliente',
  restaurant = 'restaurante',
  system = 'sistema',
  pending = 'pendiente',
  paymentProvider = 'paymentProvider',
}
export enum cancelMotive {
  PAYMENT_FAILED = 'paymentFailed',
  MANUAL = 'manual',
}

export enum StoreIntegration {
  NONE = "Ninguno",
  SOFTRESTORAN = "SoftRestaurant",
  DELISOFT_1 = "Delisoft 1",
  DELISOFT_2 = "Delisoft 2",
  ICG = "ICG",
}

export enum typeOfRestaurant {
  all = 'all',
  onlyTa = 'onlyTa',
  allButTa = 'allButTa',
  allButBook = 'allButBook',
  onlyTo = 'onlyTo',
}

export enum extraTab {
  Table = 'Mesa',
  TakeAway = 'TakeAway'
}

export enum PaymentOrderType {
  TAKE_AWAY = 0,
  TABLE_OPENING = 1,
  DEUDA = 2,
  BOOKING = 3
}

export enum PaymentType {
  TAKE_AWAY = 'takeAway',
  TABLE_OPENING = 'tableOpening',
}

export enum PaymentStatus {
  CONFIRMED = 'Confirmed',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  TARJETA = 'TARJETA',
  EFECTIVO = 'EFECTIVO',
  POS = 'POS'
}

export enum SoftwareIntegration {
  NINGUNO = 'Ninguno',
  SOFT_RESTAURANT = 'Soft Restaurant',
  DELISOFT = 'Delisoft',
  ICG = 'ICG',
  OTRO = 'Otro',
}


export enum typeDoc {
  CSV = 'csv',
  XLS = 'xls'
}

export enum itemAction {
  CREATE_NEW_CATEGORY = 'CreacionConCate',
  CREATE = 'Creacion',
  UPDATE = 'Edicion',
}

export enum ReservationLightStatus {
  GREEN = 'Green',
  YELLOW = 'Yellow',
  RED = 'Red'
}

export enum SoundNotificationType {
  TABLE_OPENED = 'tableOpening',
  WAITER_CALLED = 'waiterCalled',
  NEW_ORDER = 'newOrder',
  CANCELED_ORDER = 'canceledOrder',
  PAYMENT_CONFIRMATION_NEEDED_CASH = 'paymentConfirmationNeededCash',
  PAYMENT_CONFIRMATION_NEEDED_POS = 'paymentConfirmationNeededPos',
  PAYMENT_RECIEVED = 'paymentReceived',
  NEW_BOOKING = 'newBooking',
  CANCELED_BOOKING = 'canceledBooking',
}

export enum Actions {
  UPDATE = 'update',
  DELETE = 'delete'
}

export enum UpdateType {
  ADD = 'ADD',
  CANCEL = 'CANCEL'
}

export enum AuditType {
  STORE = 'store',
  CUSTOM_CATEGORY = 'CustomCategory',
  CATEGORY_STORE = 'categoryStore',
  ITEM = "Item",
}

export enum AuditActions {
  UPDATE = 'Update',
  ADD = 'Add',
  DELETE = 'delete',
  MOVE_CATEGORY = "moveCategory",
}

export enum PrintEvents {
  TABLE_OPENED = 'TABLE_OPENED',
  TABLE_CLOSED = "TABLE_CLOSED",
  NEW_TABLE_ORDER = "NEW_TABLE_ORDER",
  NEW_BOOKING = "NEW_BOOKING",
  CANCELED_BOOKING = "CANCELED_BOOKING",
  NEW_TAKE_AWAY = "NEW_TAKE_AWAY",
  ORDER_CANCELLED = "ORDER_CANCELLED",
  REQUEST_PAYMENT = "REQUEST_PAYMENT",
  REPRINT_ORDER = "REPRINT_ORDER"
}
export enum paymentType {
  GEO_PAY = 'GEO Pay'
}
export enum fileType {
  JPG = 'image/jpeg',
  PNG = 'image/png'
}

export enum methodName {
  TARJETA = 'Tarjeta de Crédito',
  ONLINE = 'Pago Online'
}

/**
 * Local key Storages
 */
export enum Locals {
  CREDIT_CARDS = 'card_credits',
  CREDIT_CARDS_MP = 'card_credits_MP',
  CREDIT_CARDS_GEO = 'card_credits_GEO',
  SWAL_CUTLERY = 'swal_charge_cutlery',
  ADD_CARD = 'add_card',
  IMAGES = 'images'
}

/**
 * Define type card
 */
 export enum typeCard {
  CREDIT = 'credit',
  DEBIT = 'debit'
}