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
    
    this.add({
      'userId': userId, 
      'msg': msg, 
      'redirectTo': 'orders'
    });
  }

  add(notification: NotificationUser){
    return this.afs.collection<NotificationUser>('notificationUser').add(notification);
  }

}