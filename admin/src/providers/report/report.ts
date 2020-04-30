import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Order } from '../../models/order';
import { Observable } from 'rxjs';
/*
  Generated class for the ReportProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class ReportProvider {

  private storeId: any;

  constructor(public afs: AngularFirestore) {

  }

  init(storeId) {
    this.storeId = storeId;
  }


  getReport(): Observable<any> {

    return new Observable<any>(observer => {

      const currentYear = new Date().getFullYear();
      //* Miliseconds passed from 1 January 1970 to current year
      const miliseconds = Date.UTC(currentYear, 0);

      this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).where('updatedAt', '>=', miliseconds))
        .valueChanges().subscribe(orders => {

          const today = this.getTotalDays(orders);
          const thisMonth = this.getTotalMonth(orders);
          const thisYear = this.getTotalYear(orders);
          const pendiente = this.getTotalPendientes(orders);
          const preparando = this.getTotalPreparando(orders);
          const servido = this.getTotalServido(orders);
          const cancelado = this.getTotalCancelado(orders);
          const averange = this.getTotalAvg(orders);
          const total = this.getTotal(orders);

          let reporte = {
            today: today,
            thisMonth: thisMonth,
            thisYear: thisYear,
            pendiente: pendiente,
            preparando: preparando,
            servido: servido,
            averange: averange,
            cancelados: cancelado,
            total: total,
            orders: orders
          }

          observer.next(reporte);
        });
    });
  }
  sumOrders(orders: Order[]) {
    return orders.reduce((sum, current) => sum += current.total, 0);
  }
  getTotalAvg(orders: Order[]) {
    return this.sumOrders(orders) / orders.length;
  }
  getTotalCancelado(orders: Order[]) {
    return orders.filter(orden => orden.status == 'cancelado').length;
  }
  getTotalServido(orders: Order[]) {
    return orders.filter(orden => orden.status == 'servido').length;
  }
  getTotalPreparando(orders: Order[]) {
    return orders.filter(orden => orden.status == 'preparando').length;
  }
  getTotalPendientes(orders: Order[]) {
    return orders.filter(orden => orden.status == 'pendiente').length;
  }
  getTotalYear(orders: Order[]) {
    return this.sumOrders(orders.filter(orden => orden.status == 'servido'));
  }
  getTotalMonth(orders: Order[]) {

    const month = new Date().getMonth();
    const year = new Date().getFullYear();
    const miliseconds = Date.UTC(year, month);

    const filtradas = orders.filter(o => o.updatedAt >= miliseconds && o.status == 'servido');
    return this.sumOrders(filtradas);
  }
  getTotalDays(orders: Order[]) {

    const day = new Date().getDate();
    const month = new Date().getMonth()
    const year = new Date().getFullYear();
    const miliseconds = Date.UTC(year, month, day);

    const filtradas = orders.filter(o => o.updatedAt >= miliseconds && o.status == 'servido');
    return this.sumOrders(filtradas);
  }
  getTotal(orders: Order[]) {
    return this.sumOrders(orders.filter(o => o.status == 'servido'));
  }
}
