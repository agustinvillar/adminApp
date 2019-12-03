import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { NotificationUser } from '../../models/notificationUser';
import * as Enums from '../../app/enums';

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

  notifyCustomerOrder(userId: string, status: Enums.orderStatus) {
    const dontNotify = [Enums.orderStatus.Pendiente, Enums.orderStatus.Servido];
    if ( dontNotify.indexOf(status) !== -1 ) return;

    let msg: string;
    switch (status) {
      case Enums.orderStatus.Aceptado: {
        msg= '¡Tu pedido ha sido aceptado!';
        break;
      }
      case Enums.orderStatus.Cancelado: {
        msg= '¡Tu pedido ha sido cancelado por el restaurante!';
        break;
      }
      case Enums.orderStatus.Preparando: {
        msg= '¡Tu pedido está siendo preparado!';
        break;
      }
      case Enums.orderStatus.Pronto: {
        msg= '¡Tu pedido está pronto!';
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
      console.log(error);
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