import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { WaiterDayOfWeek } from '../../models/waiterDayOfWeek';
import { WaiterShift } from '../../models/waiterShift';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DAY_OF_WEEK_ARRAY } from '../../providers/constants';
import * as error from '../../providers/errors';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

/**
 * Generated class for the ModalWaiterAddShiftPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-waiter-add-shift',
  templateUrl: 'modal-waiter-add-shift.html',
})
export class ModalWaiterAddShiftPage {
  timeArray: any[];
  waiterDayOfWeek: WaiterDayOfWeek;
  shift: WaiterShift;
  isAdding: boolean;
  isEditing: boolean;
  selectedDay: any;
  daysOfWeek: any;
  waiter: User;
  waiters: Array<User>;
  store: Store;
  userSubscription: Subscription;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private commonProvider: CommonCodeProvider, private viewCtrl: ViewController,
    private userProvider: UserProvider, private storeProvider: StoreProvider) {
    this.isAdding = this.navParams.get('isAdding');
    this.isEditing = this.navParams.get('isEditing');
    this.shift = this.navParams.get('shift');
    this.waiter = this.navParams.get('waiter');
    this.store = this.storeProvider.getCurrent();
    this.waiterDayOfWeek = this.navParams.get('waiterDayOfWeek');
    if (!this.shift) {
      this.shift = {
        timeStart: null,
        timeEnd: null,
        tables: [],
      }
    }
    this.daysOfWeek = this.commonProvider.cloneArray(DAY_OF_WEEK_ARRAY);
    if (this.isAdding && this.waiter && this.waiter.waiterShiftsDays) {
      for (let day of this.waiter.waiterShiftsDays) {
        this.daysOfWeek = this.daysOfWeek.filter(d => {
          return day.day != d.number
        })
      }
    }
    if (this.isEditing) {
      this.userSubscription = this.userProvider.getWaiters(this.store.id).subscribe((users) => {
        this.waiters = users;
      });
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
    if (this.userSubscription) this.userSubscription.unsubscribe();
  }

  ionViewWillLoad() {
    this.timeArray = this.commonProvider.generateTimeArray("00:00", "23:45", false);
  }

  async saveChanges() {
    try {
      this.validateShiftTimes();
      if (!this.isEditing) {
        if (this.isAdding) {
          if (!this.waiterDayOfWeek) {
            this.waiterDayOfWeek = {
              day: this.selectedDay.number,
              dayName: this.selectedDay.name,
              shifts: [],
            }
          }
          if (this.waiter && !this.waiter.waiterShiftsDays) this.waiter.waiterShiftsDays = [];
          this.waiter.waiterShiftsDays.push(this.waiterDayOfWeek);
        }
        this.shift.id = Date.now();
        this.waiterDayOfWeek.shifts.push(this.shift);
      } else if (this.shift.tables) this.validateNewTime();

      this.commonProvider.sortWaiterDays(this.waiter);
      await this.userProvider.updateAssignedTables(this.waiter, this.waiter.waiterShiftsDays);
      this.viewCtrl.dismiss();
    } catch (err) {
      if (err.systemError) {
        this.commonProvider.showErrorMsg(err.msg);
      } else {
        this.commonProvider.showErrorMsg(error.UNSECIFIED_SYSTEM_ERROR);
      }
    }
  }

  validateShiftTimes() {
    if (this.isAdding && !this.selectedDay) this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_DAY);
    if (!this.shift.timeStart) this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_TIME_START);
    if (!this.shift.timeEnd) this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_TIME_END);
    if (this.shift.timeEnd <= this.shift.timeStart) this.commonProvider.throwSystemError(error.ERROR_WRONG_TIME_ORDER);
    if (this.waiterDayOfWeek && this.waiterDayOfWeek.shifts.length) {
      for (let shift of this.waiterDayOfWeek.shifts) {
        if (shift.id != this.shift.id && ((shift.timeEnd <= this.shift.timeEnd && shift.timeEnd >= this.shift.timeStart) ||
          (shift.timeStart <= this.shift.timeEnd && shift.timeStart >= this.shift.timeStart))) {
          this.commonProvider.throwSystemError(error.ERROR_SHIFT_CONFLICT + shift.timeStart + ' - ' + shift.timeEnd);
        }
      }
    }
  }


  validateNewTime() {
    for (let waiter of this.waiters) {
      if (waiter.id != this.waiter.id && waiter.waiterShiftsDays && waiter.waiterShiftsDays.length) {
        for (let dayOfWeek of waiter.waiterShiftsDays) {
          if (dayOfWeek.day == this.waiterDayOfWeek.day && dayOfWeek.shifts) {
            for (let shift of dayOfWeek.shifts) {
              if (shift.tables && shift.tables.length &&
                ((shift.timeStart <= this.shift.timeEnd && shift.timeEnd >= this.shift.timeEnd) ||
                  (this.shift.timeStart <= shift.timeEnd && this.shift.timeEnd >= shift.timeEnd))) {
                for (let table of shift.tables) {
                  if (this.shift.tables.find(t => {
                    return t.numberId == table.numberId
                  })) this.commonProvider.throwSystemError(error.ERROR_SHIFT_TABLE_CONFLICT +
                    waiter.name + ' para su turno de ' + shift.timeStart + ' - ' + shift.timeEnd + ' del ' + dayOfWeek.dayName);
                }
              }
            }
          }
        }
      }
    }
  }
  
}


