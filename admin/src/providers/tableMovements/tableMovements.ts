import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { Observable } from "rxjs/Observable";
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Subscription } from 'rxjs/Subscription';

@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  public tableOpened: TableOpening;
  private tableOpeningCollection: Array<TableOpening>;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  private tableMomvementFamilySubscription: Subscription;
  private tablesOpening: Observable<TableOpening>;
  private selectedTableOpening : TableOpening;
  private initialSubscription:Subscription;
  private callOnce:boolean;
  private index:number;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider,public events: Events) {
    this.tableOpeningCollection = [];
  }

  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
     this.tableOpeningFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
    ref => ref.where('storeId', '==', storeId).orderBy('createdAt', 'desc'));
    this.initialSubscription = this.all().subscribe(movements => {
      this.tableOpeningFamilyArray = movements;
      this.events.publish('LoadedAllTableMovements',this.tableOpeningFamilyArray);
      this.initialSubscription.unsubscribe();
    });
    this.getLastUpdated(storeId).subscribe(newMovement => {
      if(newMovement && newMovement.length>0){
        let movement = newMovement[0];
        this.tableOpeningFamilyArray = this.tableOpeningFamilyArray.filter((mov) => {
        return mov.createdAt != movement.createdAt;
        });
        this.tableOpeningFamilyArray.push(movement);
        this.events.publish('foundNewMovement',this.tableOpeningFamilyArray);
      }
    });
  }

  getFamilyInitiated(){
    return this.tableOpeningFamilyArray;
  }


  getLastUpdated(storeId){
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
    ref => ref.where('storeId', '==', storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return {id, ...data};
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

    changeTableNumberInFamily(tableOpeningFamily:TableOpeningFamily){
    for(var i= 0; i<tableOpeningFamily.tableOpenings.length;i++){
      this.updateToTable(tableOpeningFamily.tableOpenings[i].tableOpeningId,tableOpeningFamily.tableNumberId);
    }
    }

    getTableMovementsFromFamily(tableOpeningFamily:TableOpeningFamily){
      tableOpeningFamily.tableOpeningsDetails = [];
      let tempArray =  [];
      this.index = 0;
     for(var i= 0; i<tableOpeningFamily.tableOpenings.length;i++){

      this.getIfTableOpeningFromOrder(tableOpeningFamily.tableOpenings[i].tableOpeningId).take(1).subscribe( res => {
        let tableOp = res.id;
        this.callOnce = false;
        let sub = this.orderProvider.getOrdersForTable(tableOp).subscribe(orders => {
          let to = res;
          to.orders = orders;
          console.log("I am hereee", orders);
          // tableOpeningFamily.tableOpeningsDetails = tableOpeningFamily.tableOpeningsDetails.filter( t=> t.id !=to.id);
          if(this.callOnce){
            this.index++;
            tableOpeningFamily.tableOpeningsDetails.push(to);
            sub.unsubscribe();
          }else{
            this.callOnce = true;
          }
          if(this.index==tableOpeningFamily.tableOpenings.length){
            this.events.publish("GotAllTableMovementsFromFamily", tableOpeningFamily);
          }

        });
      });
     }
    }

    unsubscribeFromTableMovementFamily(){
      this.tableMomvementFamilySubscription.unsubscribe();
    }

    getTableMovements(){
      return this.tableOpeningCollection;
    }

  getIfTableOpeningFromOrder(tableOpeningId){
      return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).valueChanges();
    }

  sendWaiter(tableOpeningFamily){
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiterNeeded:false,
    });
  }

  addWaiter(tableOpeningFamily){
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiter:tableOpeningFamily.waiter,
    });
  }

  changeTable(tableOpeningFamily){
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      updatedAt:Date.now(),
      tableNumberId:tableOpeningFamily.tableNumberId,
    });
  }

  updateToTable(tableOpeningId,number){
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).update({
      tableNumber:number,
    });
  }

  all() {
    return this.tableOpeningFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
