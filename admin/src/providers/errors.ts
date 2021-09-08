export const UNSECIFIED_SYSTEM_ERROR = 'Ha ocurrido un error, por favor contáctese con el soporte técnico de Menoo'

export const ITEM_EDITING_SUCCESS_MSG = '¡Solicitúd en proceso. El equipo de Menoo procesará los cambios proximamente!'
export const PRINT_ERROR = '¡Error de impresión! Verifique la conexión de su impresora.';

export const CANT_CREATE_MARKET = 'No se ha podido generar el código QR, contáctese con soporte técnico'

export const INVALID_NAME = 'Nombre no es válido';
export const INVALID_DESCRIPTION = 'Descripción no es válida';
export const INVALID_PRICE = 'Precio es incorrecto';
export const INVALID_TA_PRICE = 'Precio de pedido es incorrecto';
export const INVALID_FORM = 'Formulario inválido';
export const PICK_CATEGORY = 'Ingrese una categoría';
export const INVALID_SOFTID = 'Ingrese un identificador de software';

export const RECOMMENDED_DISH_NEED_PHOTO = '¡Debe ingresar una foto para el plato si quiere recomendarlo!';
export const PRICE_CANT_BE_ZERO = 'El precio debe ser un número mayor a cero.';
export const OPTIONS_MIN_QTY_BIGGER_THAN_LENGTH = 'La cantidad de opciones agregadas debe ser igual a la cantidad mínima seleccionada.';
export const OPTIONS_MUST_HAVE_TITLE = 'Debe ingresar un título para la opción.';
export const OPTIONS_MUST_HAVE_NAME = 'Debe ingresar un nombre para la opción.';
export const OPTIONS_MIN_QTY_BIGGER_THAN_MAX_QTY = 'La cantidad mínima no puede ser mayor o igual a la cantidad máxima.';
export const OPTIONS_MIN_ACTIVE_QTY = 'La cantidad de opciones agregadas y activas debe ser igual o mayor a la cantidad mínima de opciones permitidas.';
export const OPTIONS_MAX_ACTIVE_QTY = 'La cantidad de opciones agregadas y activas debe ser igual o mayor a la cantidad máxima de opciones permitidas.';
export const OPTIONS_FIXED_ACTIVE_QTY = 'La cantidad de opciones agregadas y activas debe ser igual o mayor a la cantidad fija de opciones permitidas.';
export const OPTIONS_NAME_AND_PRICE = 'Debe ingresar un nombre y un precio para la opción.';
export const OPTIONS_AT_LEAST_ONE = 'Debe tener al menos una opción.';
export const OPTIONS_AT_LEAST_ONE_ACTIVE = 'Al activar una opción, se debe activar al menos una selección para continuar.';
export const OPTIONS_FIXED_QTY = 'Ingrese una cantidad fija.';
export const OPTIONS_FIXED_QTY_IS_NOT_NUMBER = 'La cantidad fija debe ser un número.';
export const OPTIONS_FIXED_QTY_OVER_ZERO = 'La cantidad fija debe ser mayor a cero.';
export const OPTIONS_MIN_QTY_IS_NOT_NUMBER = 'El mínimo debe ser un número.';
export const OPTIONS_MAX_QTY_IS_NOT_NUMBER = 'El máximo debe ser un número.';
export const OPTIONS_MIN_QTY_OVER_ZERO = 'El mínimo debe ser mayor a cero.';
export const OPTIONS_MAX_QTY_OVER_ZERO = 'El máximo debe ser mayor a cero.';
export const OPTIONS_NEED_MIN = 'Ingrese un mínimo.';
export const OPTIONS_NEED_OPTION_CONFIGURATION = 'Debe elegir una configuración para la lista de extras.';
export const WARNING_DELETE_OPTIONAL = '¿Seguro que desea eliminar?'

export const PAY_WITH_CASH_CONTACT_SUPPORT = 'Hubo un problema para procesar el pago en efectivo. Por favor contáctese con soporte técnico';
export const PAY_WITH_CASH_PAYMENT_ALREADY_EXISTS = 'El pago ya fue concretado por otro usuario.';

export const CATEGORY_CANNOT_BE_THE_SAME = 'La categoría de origen no puede ser igual que la de destino.';
export const CANT_EDIT_TABLE_WHEN_BUSY = 'No puede editar una mesa mientras la misma esté ocupada';

export const ERROR_CART_ADD_ITEM_STORE = 'Tiene productos de otro restaurante.';

export const ERROR_CANT_ADD_ORDER = 'No puede agregarle órdenes a la mesa porque está en proceso de pago o cerrada.';
export const CALENDAR_WARNING = 'Al marcar un día como cerrado, cualquier reserva hecha para el mismo será cancelada y en el caso de haber un pre pedido se hará una devolución. Revise sus Pedidos del día si desea cancelarlos. ';

export const MSG_MENU_MISSING_ITEMS = 'Algunos productos o categorías fueron eliminados y por lo tanto ya no aparecerán en el menú';
export const MSG_MENU_DELTE_ITEM_WARNING = 'Este ítem está incluido en alguna de sus cartas personalizadas, borrarlo implica que ya no esté disponible en la misma. ¿Seguro que desea borrarlo?'
export const MSG_MENU_DELTE_CAT_WARNING = 'Esta categoría está incluida en alguna de sus cartas personalizadas, borrarla implica que ya no esté disponible en la misma. ¿Seguro que desea borrarla?'

export const MY_CATEGORY_TITLE = 'Mis categorías';
export const SYSTEM_CATEGORY_TITLE = 'Categorías Menoo';

export const CATEGORY_DELETED = 'Una categoría ha sido borrada de platos';
export const ERROR_PICK_IMAGE = 'Por favor elija una imagen para poder guardar'

export const ERROR_TRANSACTION_TABLE_BUSY = "La mesa ya fue abierta por otra persona";
export const ERROR_CHOOSE_TABLE_NUMBER = "Elija una mesa por favor";
export const SELECT_WAITER = "Asigne un mozo a la mesa";
export const WARNING_LEAVE_TABLE_CREATION = 'Desea salir sin abrir la mesa?'
export const ERROR_GRANTED_GIFT_INVALID_QTY= 'La cantidad de regalos otorgados no debe ser mayor a la cantidad de comensales';

export const ERROR_SELECT_ACQUIRER = 'Seleccione un sello';
export const ERROR_SELECT_METHOD = 'Seleccione un método';

export const MSG_NO_CONSUMPTION_WARNING = 'No tiene ningun consumo para pagar, si prosigue se cerrará la mesa';

export const pplQtyText = 'Cantidad de personas';
export const cutleryNumText = 'Cantidad de cubiertos';
export const artisticCutleryNumText = 'Cantidad de cubiertos artísticos';
export const chooseTableText = 'Elija la mesa';
export const giftNumText = "Cantidad de regalos otorgados";

export const ERROR_TABLE_IS_ON_PAY_FLOW = 'Hay un proceso de pago en efectivo pendiente! confirmelo o rechazelo antes de cerrar la mesa';
export const WARNING_TABLE_ALREADY_HAS_WAITER = 'La mesa ya tiene un mozo asignado. ¿Desea cambiarlo?'

export const WARNING_NO_SELECTED_ITEMS_TO_PAY = 'No ha agregado ítems a la lista, desea salir?'
export const ERROR_CANT_PAY_ALL_CART = 'Alguno de los ítems ya fue pago por otro usuario, por favor vuela a seleccionar';
export const ERROR_PERMISSION_CANCEL_PREORDER ='No se pudieron cancelar las reservas y pre-pedidos pendientes del día por no tener permisos suficiente'
export const INVALID_CVV = "Token no válido o expirado.";

export const ERROR_CANT_CANCEL_REFUND_ISSUES = 'No se puede cancelar, hubo un problema al procesar la devolución';
export const ERROR_CANT_CONFIRM_CLIENT_PAYMENT = 'El método de pago del usuario fue rechazado, la orden ha sido cancelada. Motivo: '
export const ERROR_CANT_SERVE_ORDER_TIME = 'Para poder pasar la orden a servido, se debe estar a 15 minutos o menos de la hora de retiro'
export const ERROR_CANT_SERVE_BOOKING_UNTIL = 'No puede servir la orden de una reserva hasta ';
export const ERROR_CANT_SERVE_BOOKING_UNTIL2 = ' minutos antes de la misma'
export const ERROR_CANT_CANCEL_BOOKING_UNTIL = 'Solo se puede cancelar la orden de una reserva hasta '
export const ERROR_CANT_CONFIRM_ORDER = 'Error al confirmar orden';
export const ERROR_CANT_PROCESS_PAYMENT = 'El pedido ha sido cancelado.';
export const ERROR_PAYMENT_DENIED = 'Su pedido ha sido cancelado, la financiera rechazó el pago';
export const ERROR_CANT_UPDATE_ORDER = 'Error al actualizar orden';
export const ERROR_PROMOTION_TYPE_UNDEFINED = "Por favor, ingrese el tipo de la promoción";
export const ERROR_PROMOTION_UNDEFINED = "No hay promociones que guardar";
export const ERROR_CATEGORY_NAME_UNDEFINED = "Por favor, ingrese un nombre de categoría";
export const ERROR_PROMO_NAME_NOT_VALID = "Nombre de promoción incorrecto: ";
export const ERROR_PROMO_DISCOUNT_NOT_VALID = "Promoción tiene un descuento no valido."
export const WARNING_REFUND_QUESTION = '¿Seguro que desea realizar la devolución?'

//COMMON_PROVIDER ERRORS
export const ERROR_REFOUND_NOT_AVAILABLE = 'No es posible realizar devoluciones pasadas las 24 horas del pago. Por favor, contacte al equipo de soporte de Menoo si desea continuar con la operación. (Tel: 29044928)';

//TABLE WAITER ERRORS
export const ERROR_UNSPECIFIED_DAY = 'Debe especificar al menos un día';
export const ERROR_UNSPECIFIED_HOUR_START = 'Debe especificar una hora para hora inicial';
export const ERROR_UNSPECIFIED_MINUTES_START = 'Debe especificar minutos para hora inicial';
export const ERROR_UNSPECIFIED_HOUR_END = 'Debe especificar una hora para hora final';
export const ERROR_UNSPECIFIED_MINUTES_END = 'Debe especificar minutos para hora final';
export const ERROR_WRONG_TIME_ORDER = 'El horario de fin de turno no puede ser menor al horario inicial';
export const ERROR_SHIFT_CONFLICT = 'El turno actual no puede superponerse con el turno del día ';
export const ERROR_SHIFT_TABLE_CONFLICT = 'El turno que está modificando tiene mesas asignadas que ya estan asignadas a ';

export const ERROR_NO_CASH_REGISTER_DEVOLUTION = 'No hay una caja abierta para poder realizar la devolución';
export const ERROR_NO_CASH_REGISTER_PAY = 'No hay una caja abierta para poder realizar el pago';
export const ERROR_CASH_REGISTER_IS_CLOSING ='La caja se encuentra en proceso de cierre, no es posible realizar devoluciones al momento';
export const MSG_LEAVE_WITHOUT_CLOSE_CASH ='Desea salir y dejar el cierre de la caja pendiente?';
