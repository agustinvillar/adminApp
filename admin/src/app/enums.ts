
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
  EliminadaAdm = 'eliminadaR'
}

export enum orderStatus {
  Pendiente = 'pendiente',
  Preparando = 'preparando',
  Servido = 'servido',
  Cancelado = 'cancelado',
  Aceptado = 'aceptado',
  Pronto = 'pronto'
}

export enum userType {
  cahseer = 'Cajero',
  waiter = 'Mozo',
  admin = 'admin'
}

export enum cancelSource {
  customer = 'cliente',
  restaurant = 'restaurante',
  system = 'sistema',
  pending = 'pendiente'
}

export enum integrSoftware {
  softRestaurant = 'SoftRestaurant',
  delisoft = 'Delisoft',
  icg = 'ICG',
  none = ""
}

export enum typeOfRestaurant {
  all = 'all',
  onlyTa = 'onlyTa',
  allButTa = 'allButTa',
  allButBook = 'allButBook',
  onlyTo = 'onlyTo',
}

export enum extraTab{
  Table = 'Mesa',
  TakeAway = 'TakeAway'
}

export enum PageType{
  Page = 'Page',
  Modal = 'Modal',
  PopOver = 'popOver'
}