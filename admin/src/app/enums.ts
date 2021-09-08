
export enum promotionStatus {
  porAprobar = 'porAprobar',
  Aceptada = 'Aceptado',
  Rechazada = 'Rechazada'
}

export enum orderType {
  TakeAway = "TakeAway",
  Reserva = "Reserva",
  Mesa = "Mesas",
  Delivery = "Delivery"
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

export enum userRoles {
  close_cash = "closeCash",
}

export enum userType {
  cahseer = 'Cajero',
  delivery = 'Delivery',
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
  BOOKING = 3,
  DELIVERY = 4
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

export enum MovementType {
  MENOO_TABLE = 'MenooTable',
  MENOO_TAKE_AWAY = 'MenooTakeAway',
  TAKE_AWAY = 'TakeAway',
  DELIVERY = 'Delivery',
  TABLE = 'Table',
  DEPOSIT = 'Deposit',
  WITHDRAWAL = 'Withdrawal',
}

export enum SoftwareIntegration {
  NINGUNO = 'Ninguno',
  SOFT_RESTAURANT = 'Soft Restaurant',
  DELISOFT = 'Delisoft',
  ICG = 'ICG',
  OTRO = 'Otro',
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

export enum DiscountType {
  PERCENT = "percent",
  AMOUNT = "amount",
}

export enum AdminOrderStatus {
  EMPTY = 'Sin Consumo',
  OPEN = 'Abierto',
  BILLED = 'Impreso',
  PAYED = 'Pago',
  CLOSED = 'Cerrado',
}

export enum AdminPaymentStatus {
  INVOICE_ISSUED = 'Facturado',
  INVOICE_NULLED = 'Anulada',
  INVOICE_REISSUED = 'Re Facturado',
  PAY_COMPLETED = 'Pago'
}

export enum AdminOrderType {
  TABLE = 'Mesa',
  TAKE_AWAY = 'TakeAway',
  DELIVERY = 'Delivery'
}

export enum AdminOrderActions {
  ADD_ITEM = 'Agregar item',
  REMOVE_ITEM = 'Sacar item',
  OPEN = 'Abrir',
  PRINT = 'Imprimir',
  ADD_USER = 'Agregar usuario',
  ADD_DISCOUNT = 'Agregar descuento',
  REMOVE_DISCOUNT = 'Quitar descuento',
  SET_PAY_AMOUNT = 'Setear monto',
  PAY = 'Pagar',
  CLOSE = 'Cerrar'
}

export enum AdminModulesIds {
  GESTION = 'GESTION', 
  ONLINE = 'ONLINE',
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

<<<<<<< HEAD
export enum PrintEvents {
  TABLE_OPENED = 'TABLE_OPENED',
  TABLE_CLOSED = "TABLE_CLOSED",
  NEW_TABLE_ORDER = "NEW_TABLE_ORDER",
  NEW_BOOKING = "NEW_BOOKING",
  CANCELED_BOOKING = "CANCELED_BOOKING",
  NEW_TAKE_AWAY = "NEW_TAKE_AWAY",
  ORDER_CANCELLED = "ORDER_CANCELLED",
  REQUEST_PAYMENT = "REQUEST_PAYMENT",
}
=======
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
