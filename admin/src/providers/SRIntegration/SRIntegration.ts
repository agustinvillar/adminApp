import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { UserProvider } from '../user/user';
import { LogProvider } from '../log/log';
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ErrorLog } from '../../models/ErrorLog';
import { ExternalOrder } from '../../models/ExternalOrder';
import { Order } from '../../models/order';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { CartItem } from '../../models/cart-item';
import { PaymentMethod, orderType, UpdateType, StoreIntegration } from '../../app/enums';
import { ClosedBy } from '../../models/closedBy';

@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;
  private externalOrderCollection: AngularFirestoreCollection<ExternalOrder>;
  private defaultCutleryOrder: any = {
    itemId: null,
    name: 'Cubiertos',
    variations: []
  };

  constructor(
    public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public generalProvider: GeneralProvider,
    public logProvider: LogProvider, public commonCodeProvider: CommonCodeProvider, public userProvider: UserProvider
  ) {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening');
    this.externalOrderCollection = this.afs.collection<ExternalOrder>('externalOrder');
  }

  isSRStore(store: Store): boolean {
    return Boolean(store.softIntegrated && store.softName == StoreIntegration.SOFTRESTORAN && store.softId);
  }

  getExternalTableOpening(tableFamilyId: string) {
    return this.externalTableOpeningCollection.doc(tableFamilyId).ref.get();
  }
  getExternalTakeAwayOpening(takeAwayOpeningId: string) {
    return this.externalOrderCollection.doc(takeAwayOpeningId).ref.get();
  }

  async sendOrdersToSoftRestaurant(data: {
    store: Store, 
    orders: Order[], 
    tableNumber: string | Number, 
    tableOpening: TableOpening
  }) {
    try {
      const softOrders = this.convertOrdersToSoftRestaurant(data.orders);

      await this.apiStoreProvider.sendOrderToStoreSR({
        store: data.store, 
        tableNumber: this.commonCodeProvider.getTableNumberToShow(data.tableOpening), 
        orders: softOrders, 
        observations: ''
      });

      this.updateExternalTableOrders({
        type: UpdateType.ADD,
        tableFamilyId: data.tableOpening.tableFamilyId, 
        softOrders: softOrders, 
        observations: ''
      });
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendOrdersToSoftRestaurant SOT24",
        module: "adminApp",
        extraData: JSON.stringify(data.tableOpening)        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async checkSoftRestPayment(store: Store, tableOpening: TableOpening, tableFamily: TableOpeningFamily) {
    if (this.isSRStore(store)) {
      await this.sendCashPaymentToSoftRestaurant(store, tableOpening);
      if (tableFamily.closed) { this.closeTable(store, tableFamily, true); }
    }
  }

  async sendCashPaymentToSoftRestaurant(store: Store, tableOpening: TableOpening) {
    try {
      await this.apiStoreProvider.sendCashPaymentToSR({
        store: store, 
        totalToPay: tableOpening.totalToPay, 
        tableNumber: this.commonCodeProvider.getTableNumberToShow(tableOpening)
      });
      this.addExternalCashPayment(store, tableOpening);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "sendCashPaymentToSoftRestaurant SP17",
        module: "adminApp"        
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
        await this.apiStoreProvider.sendTableClosedSR(store, tableNumber, tableOpeningFamily.id);

        /**
         * get current user
         */
        let user = this.userProvider.getCurrentUser();

        let closedBy: ClosedBy = {
          id: user.id, 
          email: user.email, 
          name: user.name
        }

        let closedAt = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');

        this.externalTableOpeningCollection.doc(tableOpeningFamily.id).update({
          closed: true,
          closedAt: closedAt,
          closedBy: closedBy
        });
        
      }

    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(tableOpeningFamily),
        page: "SRIntegrationProvider",
        function: "closeTable CT82",
        module: "adminApp"        
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCutlery(store: Store, tableOpeningFamily: TableOpeningFamily) { 
    if (!(store.cutlery && store.culteryPrice && tableOpeningFamily.cutlery)) return;
    
    this.defaultCutleryOrder.id = store.softCutleryId;
    this.defaultCutleryOrder.price = store.culteryPrice;
    this.defaultCutleryOrder.quantity = tableOpeningFamily.cutlery; 

    await this.apiStoreProvider.sendOrderToStoreSR({
      store: store, 
      tableNumber: this.commonCodeProvider.getTableNumberToShow(tableOpeningFamily), 
      orders: [ this.defaultCutleryOrder ]
    }); 
    this.updateExternalTableOrders({
      type: UpdateType.ADD,
      tableFamilyId: tableOpeningFamily.id,
      softOrders: [ this.defaultCutleryOrder ]
    });
  }

  async addExternalCashPayment(store: Store, tableOpening: TableOpening) {
    if (!tableOpening.tableFamilyId) return;

    let paymentSR = {
      storeId: store.id, 
      storeSoftId: store.softId, 
      tableNumber: this.commonCodeProvider.getTableNumberToShow(tableOpening), 
      totalToPay: tableOpening.totalToPay, 
      paymentMethod: PaymentMethod.EFECTIVO, 
      cash: true
    };
    let doc = await this.getExternalTableOpening(tableOpening.tableFamilyId);
    let payments = doc.data().payment ? doc.data().payment : [];
    payments.push(paymentSR);

    this.externalTableOpeningCollection.doc(tableOpening.tableFamilyId).update({
      payment: payments
    });
  }

  async checkCancelSR(store: Store, order: Order) {
    try {
      if (!this.isSRStore(store) || order.orderType === orderType.Reserva) return;
      
      let cancelData: any = {
        store: store,
        orderId: order.id
      }
  
      let doc;
      if (order.orderType === orderType.TakeAway) {
        cancelData.takeAwayOpeningId = order.tableOpeningId;
        doc = await this.getExternalTakeAwayOpening(order.tableOpeningId);  
      } else if (order.orderType === orderType.Mesa) {
        cancelData.tableFamilyId = order.tableOpeningFamilyId;
        doc = await this.getExternalTableOpening(order.tableOpeningFamilyId);  
      }
      cancelData.tableNumber = doc.data().tableNumber;
  
      this.cancelOrderToSoftRestaurant(cancelData);
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "checkCancelSR CHC42",
        module: "adminApp",
        extraData: JSON.stringify(order)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async cancelOrderToSoftRestaurant(data: { 
    store: Store, 
    tableNumber: string | Number, 
    orderId: string,
    tableFamilyId?: string,
    takeAwayOpeningId?: string
  }) {
    const { store, tableNumber, orderId, tableFamilyId, takeAwayOpeningId } = data;
    try {
      await this.apiStoreProvider.sendCancelToStoreSR(store, tableNumber, orderId);
      tableFamilyId ? 
        this.updateExternalTableOrders({
          type: UpdateType.CANCEL,
          tableFamilyId: tableFamilyId, 
          orderId: orderId
        }) : 
        this.updateExternalTakeAwayOrder({
          type: UpdateType.CANCEL,
          takeAwayOpeningId: takeAwayOpeningId
        });
    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "SRIntegrationProvider",
        function: "cancelOrderToSoftRestaurant COT42",
        module: "adminApp",
        extraData: JSON.stringify(data)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async updateExternalTableOrders(data: {
    type: UpdateType,
    tableFamilyId: string, 
    softOrders?: Array<ItemSoftRestaurant>, 
    observations?: string,
    orderId?: string
  }) {
    try {
      let doc = await this.getExternalTableOpening(data.tableFamilyId);
      let tableData;
  
      if (data.type === UpdateType.ADD) {
        tableData = { orders: [ ...doc.data().orders, JSON.stringify(data.softOrders) ] };
        if (data.observations) { tableData["notes"] = [...doc.data().notes, data.observations]; };
      } else if (data.type === UpdateType.CANCEL) {
        tableData = { cancelledOrders: [ ...doc.data().cancelledOrders, data.orderId ] };
      }
  
      this.externalTableOpeningCollection.doc(data.tableFamilyId).update(tableData);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(data),
        page: "SRIntegrationProvider",
        function: "updateExternalTableOrders UET16",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async updateExternalTakeAwayOrder(data: {
    type: UpdateType,
    takeAwayOpeningId: string, 
    softOrders?: Array<ItemSoftRestaurant>, 
    observations?: string
  }) {
    try {
      let doc = await this.getExternalTakeAwayOpening(data.takeAwayOpeningId);
      let takeAwayData;
  
      if (data.type === UpdateType.ADD) {
        takeAwayData = { orders: [...doc.data().orders, JSON.stringify(data.softOrders)] };
        if (data.observations) { takeAwayData["notes"] = [...doc.data().notes, data.observations]; };
      } else if (data.type === UpdateType.CANCEL) {
        takeAwayData = { cancelled: true };
      }
      return await this.externalOrderCollection.doc(data.takeAwayOpeningId).update(takeAwayData);
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: JSON.stringify(data),
        page: "SRIntegrationProvider",
        function: "updateExternalTakeAwayOrder UETA17",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  convertOrdersToSoftRestaurant(orders: Order[]): ItemSoftRestaurant[] {
    let srOders: ItemSoftRestaurant[] = [];
    
    orders.forEach((order: Order) => {      
      order.items.forEach((item: CartItem) => {
        let srItemOptions: Array<ItemSoftRestaurant> = [];
        if (item.options){
          item.options.forEach((option: ItemVariableDetail) => {
            let itemSoftRestaurantOption : ItemSoftRestaurant = {
              id: option.softId || '',
              itemId: item.id || '',
              orderId: order.id,
              name: option.name,
              price: option.price,
              quantity: item.quantity,
              notes: item.guestComment || ''
            };
            srItemOptions.push(itemSoftRestaurantOption);
          });
        }
        let itemSoftRestaurant: ItemSoftRestaurant = {
          id: item.softId || '',
          itemId: item.id || '',
          orderId: order.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          variations: srItemOptions,
          notes: item.guestComment || ''
        };
        srOders.push(itemSoftRestaurant);
      }); 
    });

    return srOders;
  }
}
