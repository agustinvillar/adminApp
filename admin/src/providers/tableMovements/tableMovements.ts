import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Subscription } from 'rxjs/Subscription';
import moment from 'moment';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { CommonCodeProvider } from '../common-code/common-code';
import { StoreProvider } from '../store/store';
import firebase from 'firebase';
import { interval } from 'rxjs/observable/interval'
import { SoundsProvider } from '../sounds/sounds';
import { GeneralProvider } from '../API/general/general';
import Recta from 'recta';


@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  public tableOpened: TableOpening;
  private tableOpeningCollection: Array<TableOpening>;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  private tableMomvementFamilySubscription: Subscription;
  private initialSubscription: Subscription;
  private index: number;
  private store: Store;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider, public events: Events,
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider,
    public soundsProvider: SoundsProvider, public generalProvider: GeneralProvider) {
    this.tableOpeningCollection = [];

  }
  // find orders by userId, sort by created time
  init(storeId) {

    this.storeId = storeId;
    let date = new Date();
    let start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    let end = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
    this.getLastUpdatedClosed(storeId).subscribe(newClosed =>{
      if(newClosed && newClosed.length > 0){
        let closed = newClosed[0];
        console.log('closedtable', closed);
        if(closed.printed == undefined || closed.printed == false){
          if(this.store){
            this.getTableMovementsFromFamily(closed);
            this.events.subscribe("GotAllTableMovementsFromFamily", tableOpeningFamily =>{
              this.events.unsubscribe("GotAllTableMovementsFromFamily");
              if(this.store.allowPrinting){
                console.log('taopening', tableOpeningFamily);  
                this.printNewClosedTable(tableOpeningFamily);
                this.update(tableOpeningFamily.id, true);
              }
            });
          }
        }
      }
    });
    this.tableOpeningFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', storeId)
        .where('createdAt', '>=', Number(start))
        .where('createdAt', '<=', Number(end))
        .where('closed', '==', false)
        .orderBy('createdAt', 'desc'));

    this.tableOpeningFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', storeId).where('closed', '==', false).orderBy('createdAt', 'desc'));
    this.getAllOpenedTableMovementsOnce().then(movements => {
      let aux: any = movements;
      this.tableOpeningFamilyArray = aux;
      this.events.publish('LoadedAllTableMovements', this.tableOpeningFamilyArray);
    });
    this.get(storeId).subscribe(store =>{
      this.store = store;
    })
    this.getLastUpdated(storeId).subscribe(newMovement => {
      if (newMovement && newMovement.length > 0) {
        let movement = newMovement[0];
        if (this.tableOpeningFamilyArray) {
          this.tableOpeningFamilyArray = this.tableOpeningFamilyArray.filter((mov) => {
            return mov.id != movement.id;
          });
        } else {
          this.tableOpeningFamilyArray = [];
        }
        this.tableOpeningFamilyArray.push(movement);

        if (this.soundsProvider.getOnOff()) {
          this.soundsProvider.playTableSound();
        }
        this.events.publish('foundNewMovement', this.tableOpeningFamilyArray);
      }
    });

  }
  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  printNewClosedTable(taOpeningFam){
    let text = "";
    for(let i = 0; i<taOpeningFam.tableOpeningsDetails.length; i++){
      for(let p=0; p<taOpeningFam.tableOpeningsDetails[i].orders.length; p++){
        if(taOpeningFam.tableOpeningsDetails[i].orders[p].status == "servido"){
          for(let x=0; x<taOpeningFam.tableOpeningsDetails[i].orders[p].items.length; x++){
            text += taOpeningFam.tableOpeningsDetails[i].orders[p].items[x].name + ' x' + taOpeningFam.tableOpeningsDetails[i].orders[p].items[x].quantity + ' $' +
            (taOpeningFam.tableOpeningsDetails[i].orders[p].items[x].price * taOpeningFam.tableOpeningsDetails[i].orders[p].items[x].quantity) + 
            "\n"
          }
        }
      }
    }
    let printer = new Recta(this.store.printHostNumber, '1811');
            printer.open().then(function (){
              printer.align('center')
              .bold(true)
              .mode('doubleHeight', 'doubleWidth', 'emphasized')
              .text('Mesa Cerrada')
              .feed(1)
              .text('Nro de Mesa: ' + taOpeningFam.tableNumberId)
              .feed(1)
              .underline(false)
              .bold(false)
              .text('Items:')
              .text(text)
              .text('Total: ' +' $' + taOpeningFam.totalToPay)
              .feed(5)
              .cut()
              .print()
            });
  }
  update(tableOpeningFamilyId, printed: boolean) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamilyId).update({
      printed: printed,
      updatedAt: Date.now(),
  });
}
  getAllOpenedTableMovementsOnce() {
    let mov;
    let movements = [];
    let date = new Date();
    let start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    let end = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
    const db = firebase.firestore();
    const collection = db.collection('tableOpeningFamily');
    let query = collection.where('storeId', '==', this.storeId)
      .where('createdAt', '>=', Number(start))
      .where('createdAt', '<=', Number(end))
      .where('closed', '==', false)
      .orderBy('createdAt', 'desc');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          mov = doc.data();
          mov.id = doc.id;
          movements.push(mov);
        });
        resolve(movements);
      });
    });
  }


  getFamilyInitiated() {
    return this.tableOpeningFamilyArray;
  }

  getLastUpdated(storeId) {
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getLastUpdatedClosed(storeId){
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily', 
      ref => ref.where('storeId', '==', storeId).where('closed', '==', true).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions =>{
        return actions.map(a =>{
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data};
        });
      });
  }


  //create new booking
  // registerTableOpening(store: Store, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
  //   let now = moment();
  //   let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
  //   this.afs.collection<TableOpening>('tableOpenings').add({
  //     userId: this.userId,
  //     storeId: store.id,
  //     bookingId: bookingId,
  //     tableNumber: tableNumber,
  //     guestQuantity: guestQuantity,
  //     bookingObservations: observations,
  //     openedAt: createdAt
  //   });
  // }

  changeTableNumberInFamily(tableOpeningFamily: TableOpeningFamily) {
    for (var i = 0; i < tableOpeningFamily.tableOpenings.length; i++) {
      this.updateToTable(tableOpeningFamily.tableOpenings[i].tableOpeningId, tableOpeningFamily.tableNumberId);
    }
  }

  getTableMovementsByDates(from: number, to: number): Promise<TableOpeningFamily[]> {
    return new Promise(resolve => {
      this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
        ref => ref.where('storeId', '==', this.storeId)
          .where('createdAt', '>=', Number(from))
          .where('createdAt', '<=', Number(to))
          .orderBy('createdAt', 'desc')).valueChanges().subscribe(tables => {
            resolve(tables);
          });
    });
  }
  getTableMovementsFromFamily(tableOpeningFamily: TableOpeningFamily) {
    let tempArray = [];
    this.index = 0;
    for (var i = 0; i < tableOpeningFamily.tableOpenings.length; i++) {
      this.getIfTableOpeningFromOrder(tableOpeningFamily.tableOpenings[i].tableOpeningId).take(1).subscribe(res => {
        let tableOp = res.id;
        let to = res;

        this.index = 0;
        to.orders = [];
        this.orderProvider.getOrdersForTable(tableOp, to).then(nTo => {
          tempArray.push(nTo);
          this.index++;
          if (this.index == tableOpeningFamily.tableOpenings.length) {
            tableOpeningFamily.tableOpeningsDetails = tempArray;
            this.events.publish("GotAllTableMovementsFromFamily", tableOpeningFamily);
          }
        });
      });
    }
  }

  unsubscribeFromTableMovementFamily() {
    this.tableMomvementFamilySubscription.unsubscribe();
  }

  getTableMovements() {
    return this.tableOpeningCollection;
  }

  getIfTableOpeningFromOrder(tableOpeningId) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).valueChanges();
  }

  sendWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiterNeeded: false,
    });
  }

  addWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiter: tableOpeningFamily.waiter,
    });
  }

  changeTable(tableOpeningFamily) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
        updatedAt: time,
        tableNumberId: tableOpeningFamily.tableNumberId,
      });
    });
  }

  updateToTable(tableOpeningId, number) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).update({
      tableNumber: number,
    });
  }

  all() {
    return this.tableOpeningFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  async closeTableOpening(tableOpening: TableOpening, store: Store, tableOpeningFamily: TableOpeningFamily) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data).then((res) => {
      let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      tableOpeningFamily.closedAt = closedAt;
      tableOpeningFamily.closed = true;
      return this.generalProvider.getServerIncremental().then(time => {
        tableOpeningFamily.updatedAt = time;
        let data = JSON.parse(JSON.stringify(tableOpeningFamily));
        return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
      });
    })
  }

}
