import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { WaiterDayOfWeek } from '../../models/waiterDayOfWeek';
import { WaiterShift } from '../../models/waiterShift';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-modal-assign-waiter',
  templateUrl: 'modal-assign-waiter.html',
})
export class ModalAssignWaiterPage {
  tables: Array<any>;
  waiters: Array<User>;
  waiter: User;
  store: Store;
  shift: WaiterShift;
  subjectSubscription: Subscription;
  userSubscription: Subscription;
  dayToCheck: WaiterDayOfWeek;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private storeProvider: StoreProvider,
    public viewCtrl: ViewController,
    private userProvider: UserProvider,
    public commonProvider: CommonCodeProvider,
    private loadingProvider: LoadingProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.waiter = this.navParams.get('waiter');
    this.shift = this.navParams.get('shift');
    this.dayToCheck = this.navParams.get('waiterDayOfWeek');
    this.subjectSubscription = this.storeProvider.tableSubject.subscribe(
      (res) => {
        this.tables = this.commonProvider.cloneArray(res);
        this.tables.sort((n1, n2) => {
          return (
            (n1.numberToShow ? n1.numberToShow : n1.numberId) -
            (n2.numberToShow ? n2.numberToShow : n2.numberId)
          );
        });
        if (this.waiters) {
          this.checkUnavailabeTables();
        }
      }
    );
    this.userSubscription = this.userProvider
      .getWaiters(this.store.id)
      .subscribe((users) => {
        this.waiters = users;
        if (this.tables) {
          this.checkUnavailabeTables();
        }
      });
  }

  checkUnavailabeTables() {
    for (let waiter of this.waiters) {
      if (waiter.id != this.waiter.id) {
        if (waiter.waiterShiftsDays && waiter.waiterShiftsDays.length) {
          for (let dayOfWeek of waiter.waiterShiftsDays) {
            if (dayOfWeek.day == this.dayToCheck.day) {
              for (let shift of dayOfWeek.shifts) {
                if (
                  shift.tables &&
                  shift.tables.length &&
                  this.commonProvider.isInShiftConflict(shift, this.shift)
                ) {
                  for (let table of shift.tables) {
                    let tableToModify = this.tables.find((t) => {
                      return t.numberId == table.numberId;
                    });
                    if (tableToModify) {
                      tableToModify.unavailabe = true;
                      tableToModify.waiter = waiter.name;
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        if (this.shift.tables && this.shift.tables.length) {
          for (let table of this.shift.tables) {
            let tableToModify = this.tables.find((t) => {
              return t.numberId == table.numberId;
            });
            tableToModify.assignedToMe = true;
          }
        }
      }
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
    if (this.subjectSubscription) this.subjectSubscription.unsubscribe();
    if (this.userSubscription) this.userSubscription.unsubscribe();
  }

  toggleAssigment(table) {
    if (!table.unavailabe) {
      if (table.assignedToMe) {
        table.assignedToMe = null;
      } else {
        table.assignedToMe = true;
      }
    }
  }

  saveChanges() {
    this.loadingProvider.present('guardando...');
    let tablesToWaiter = [];
    for (let table of this.tables) {
      if (table.assignedToMe) {
        tablesToWaiter.push({
          numberId: table.numberId,
          numberToShow: table.numberToShow
            ? table.numberToShow
            : table.numberId,
        });
      }
    }
    this.shift.tables = tablesToWaiter;
    this.userProvider
      .updateAssignedTables(this.waiter, this.waiter.waiterShiftsDays)
      .then((res) => {
        this.dismiss();
        this.loadingProvider.dismiss();
      })
      .catch((err) => {
        this.loadingProvider.dismiss();
      });
  }
}
