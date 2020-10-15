import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { GeneralProvider } from '../API/general/general';
import { PaymentMethod } from '../../app/enums';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';
import { CommonCodeProvider } from '../common-code/common-code';

@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;
  private defaultCutleryOrder: any = {
    itemId: null,
    name: 'Cubiertos',
    variations: []
  };

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public logProvider: LogProvider, public commonCodeProvider: CommonCodeProvider
  ) {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
  }

  isSRStore(store: Store): boolean {
    return store.softIntegrated && store.softName && store.softId ? true : false;
  }

  getExternalTableOpening(tableFamilyId: string) {
    return this.externalTableOpeningCollection.doc(tableFamilyId).ref.get();
  }

  async checkSoftRestPayment(store: Store, tableOpening: TableOpening, tableFamily: TableOpeningFamily) {
    if (this.isSRStore(store)) {
      await this.sendCashPaymentToSoftRestaurant(store, tableOpening);
      if (tableFamily.closed) { this.closeTable(store, tableFamily, true); }
    }
  }

  async sendCashPaymentToSoftRestaurant(store: Store, tableOpening: TableOpening) {
    try {
      const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpening);
      await this.apiStoreProvider.sendCashPaymentToSR(store, tableOpening.totalToPay, tableNumber);
      this.addExternalCashPayment(store, tableOpening);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendCashPaymentToSoftRestaurant SP17",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async closeTable(store: Store, tableOpeningFamily: TableOpeningFamily, consumption: boolean) { 
    try {      
      let doc = await this.getExternalTableOpening(tableOpeningFamily.id);
  
      //check si ya no se habia cerrado la mesa para no duplicar envio a SR
      if (doc.exists && !doc.data().closed) {
        if (consumption) { await this.sendCutlery(store, tableOpeningFamily); }
        const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily);
        await this.apiStoreProvider.sendTableClosedSR(store, tableNumber, tableOpeningFamily.id)
        
        let closedAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
        this.externalTableOpeningCollection.doc(tableOpeningFamily.id).update({
          closed: true,
          closedAt: closedAt
        });
      }

    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(tableOpeningFamily),
        page: "SRIntegrationProvider",
        function: "closeTable CT82",
        module: "mobileApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCutlery(store: Store, tableOpeningFamily: TableOpeningFamily) { 
    if (store.cutlery && store.culteryPrice && tableOpeningFamily.cutlery) {
      this.defaultCutleryOrder.id = store.softCutleryId;
      this.defaultCutleryOrder.price = store.culteryPrice;
      this.defaultCutleryOrder.quantity = tableOpeningFamily.cutlery; 

      const tableNumber = this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily);
      await this.apiStoreProvider.sendOrderToStoreSR(store, tableNumber, [this.defaultCutleryOrder], ''); 
      this.addExternalTableOrder(tableOpeningFamily.id, [this.defaultCutleryOrder], '');
    }
  }

  async addExternalTableOrder(
    tableFamilyId: string, softOrders: Array<ItemSoftRestaurant>, observations: String
  ) {
    let doc = await this.getExternalTableOpening(tableFamilyId);
    let tableData = { orders: [...doc.data().orders, ...softOrders] };
    if (observations) { tableData["notes"] = [...doc.data().notes, observations]; };

    return this.externalTableOpeningCollection.doc(tableFamilyId).update(tableData);
  }

  async addExternalCashPayment(store: Store, tableOpening: TableOpening) {
    let paymentSR = {
      storeId: store.id, 
      storeSoftId: store.softId, 
      tableNumber: this.commonCodeProvider.getTableNumberToShow(tableOpening), 
      totalToPay: tableOpening.totalToPay, 
      paymentMethod: PaymentMethod.EFECTIVO, 
      cash: true
    };

    if (tableOpening.tableFamilyId) {
      let doc = await this.getExternalTableOpening(tableOpening.tableFamilyId);
      let payments = doc.data().payment ? doc.data().payment : [];
      payments.push(paymentSR);

      this.externalTableOpeningCollection.doc(tableOpening.tableFamilyId).update({
        payment: payments
      });
    }
  }
}
