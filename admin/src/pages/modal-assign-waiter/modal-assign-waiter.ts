import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Table } from '../../models/table';
import { User } from '../../models/user';
import { StoreProvider } from '../../providers/store/store';
import * as firebase from 'firebase/app';
import { UserProvider } from '../../providers/user/user';
import { Store } from '../../models/store';
import { Subscription } from 'rxjs';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';

/**
 * Generated class for the ModalAssignWaiterPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-assign-waiter',
  templateUrl: 'modal-assign-waiter.html',
})
export class ModalAssignWaiterPage {
  tables: Array<Table>;
  waiter: User;
  store:Store;
  subjectSubscription:Subscription;

  constructor(public navCtrl: NavController, public navParams: NavParams, private storeProvider: StoreProvider,
    public viewCtrl: ViewController, private userProvider: UserProvider, 
    public commonProvider:CommonCodeProvider, private loadingProvider:LoadingProvider) {
    this.store = this.storeProvider.getCurrent();
    this.subjectSubscription = this.storeProvider.tableSubject.subscribe(res => {
      this.tables = res;
      this.tables.sort((n1, n2) => {
        return (n1.numberToShow ? n1.numberToShow : n1.numberId) - (n2.numberToShow ? n2.numberToShow : n2.numberId)
      });
    });
    this.waiter = this.navParams.get("waiter");
  }

  dismiss() {
    this.viewCtrl.dismiss();
    if(this.subjectSubscription)this.subjectSubscription.unsubscribe();
  }

  toggleAssigment(table) {
    if (table.assignedWaiter) {
      if (table.assignedWaiter.id != this.waiter.id) {
        return;
      } else {
        table.assignedWaiter = null;
      }
    } else {
      table.assignedWaiter = this.waiter;
    }
  }

  saveChanges() {
    this.loadingProvider.present("guardando...");
    let tablesToWaiter = [];
    for (let table of this.tables) {
      if (table.assignedWaiter && table.assignedWaiter.id == this.waiter.id) {
        tablesToWaiter.push({
          numberId: table.numberId,
          numberToShow: table.numberToShow ? table.numberToShow : table.numberId
        });
      }
    }
    this.store.tables = this.tables; 
    this.storeProvider.updateTables(this.store).then(res=>{
      this.userProvider.updateAssignedTables(this.waiter, tablesToWaiter).then( res => {
        this.dismiss();
        this.loadingProvider.dismiss();
      }).catch(err=>{
        this.loadingProvider.dismiss();
      });
    })
  }

}
