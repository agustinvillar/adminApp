import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { NotificationUser } from '../../models/notificationUser';
import * as Enums from '../../app/enums';
import { Store } from '../../models/store';

/*
 Generated class for the CustomerNotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class CustomerNotificationProvider {
  constructor(public afs: AngularFirestore) { }

  getUserNotifications(userId){    
    return this.afs.collection<NotificationUser>(
      'notificationUser', ref => ref.where('userId', '==', userId)
    ).valueChanges();
  }
  
  notifyCustomerOrder(userId: string, status: Enums.orderStatus, cancelMotive?: string, estimatedTime?, cancelSource?) {

    let extraMsg = "";
    let msg: string;
    let estimated = '';
    if(estimatedTime){
      estimated = ('Tiempo Estimado: ' + estimatedTime).fontsize(3);
    }
    if(cancelMotive){
      extraMsg = cancelMotive.fontsize(3);
    }
    switch (status) {
      case Enums.orderStatus.Aceptado: {
        msg= '¡Tu pedido ha sido aceptado!' + estimated;
        break;
      }
      case Enums.orderStatus.Cancelado: {
        if(cancelSource && cancelSource == Enums.cancelSource.paymentProvider){
          msg= '<p style="font-size: 15px; font-weigth: 500; font-family: "Poppins", sans-serif;">Lamentablemente encontramos un error al procesar tu pago.</p>' + '<br>'+ '<p style="font-size: 15px; font-weigth: 400; font-family: "Poppins", sans-serif;"> El banco asociado a su tarjeta lo ha rechazado. Intente nuevamente';
          break;
        }else{
          msg= '<p style="font-size: 15px; font-weigth: 500; font-family: "Poppins", sans-serif;">¡Tu pedido ha sido cancelado por el restaurante!</p>' + '<br>'+ '<p style="font-size: 15px; font-weigth: 400; font-family: "Poppins", sans-serif;">Motivo: ' +  extraMsg;
          break;
        }
      }
      case Enums.orderStatus.Preparando: {
        msg= '¡Tu pedido está siendo preparado!';
        break;
      }
      case Enums.orderStatus.Pronto: {
        msg= '¡Tu pedido está pronto!';
        break;
      }
      case Enums.orderStatus.Servido: {
        msg= '¡Tu pedido ha sido servido!';
        break;
      }
    }
    
    try {
      this.notify({
        'userId': userId, 
        'msg': msg, 
        'redirectTo': 'orders'
      });
    } 
    catch (error) {
    }
  }

  notifyCustomerOfTableDebt(userId: string, store:Store){
    try {
      this.notify({
        'userId': userId, 
        'msg': 'El restuarente '+Store.name + ' te ha generado una deuda por mesa sin cerrar',
        'redirectTo': 'home'
      });
    } 
    catch (error) {
    }
  }

  notifyCustomerBooking(userId: string) {  
    try {
      this.notify({
        'userId': userId, 
        'msg': '¡Tu reserva ha sido cancelada por el restaurante!', 
        'redirectTo': 'bookings'
      });
    } 
    catch (error) {
    }
  }

  notifyCashConfirmationFailed(userId: string, recalculate?: boolean){
    try {
      this.notify({
        'userId': userId, 
        'msg': recalculate ? 'REC' : 'Tu pago en efectivo no fue aprobado, intenta nuevamente o pide ayuda a los funcionarios del restaurante', 
        'redirectTo': '',
        'from':'cash',
      });
    } 
    catch (error) {
    }
  }

  notifyPOSConfirmationFailed(userId: string){
    try{
      this.notify({
        'userId': userId,
        'msg': 'Tu pago con POS no fue aprobado, intenta nuevamente o pide ayuda a los funcionarios del restaurante',
        'redirectTo': '',
        'from': 'cash'
      })
    }
    catch(error){
    }
  }

  notify(notification: NotificationUser) {
    //chequeo duplicados ya que hay codigo que se esta ejecutando multiples veces en admin de ordenes y reservas
    let sub = this.getUserNotifications(notification.userId).subscribe(
      result => {
        sub.unsubscribe();
        if (result.findIndex(
          userNotification => { return userNotification.msg == notification.msg }
        ) === -1) {
          this.add(notification);
        }
      },
      error => {
        throw 'No se pudo notificar a usuario';
      }
    );
  }

  add(notification: NotificationUser){
    return this.afs.collection<NotificationUser>('notificationUser').add(notification);
  }

}