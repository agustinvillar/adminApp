import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { WaiterDayOfWeek } from '../../models/waiterDayOfWeek';
import { WaiterShift } from '../../models/waiterShift';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DAY_OF_WEEK_ARRAY, HOURS, MINUTES } from '../../providers/constants';
import * as error from '../../providers/errors';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-modal-waiter-add-shift',
  templateUrl: 'modal-waiter-add-shift.html',
})
export class ModalWaiterAddShiftPage {
  timeArray: any[];
  waiterDayOfWeek: WaiterDayOfWeek;
  shift: WaiterShift;
  shiftInMemory: WaiterShift;
  isAdding: boolean;
  isEditing: boolean;
  selectedDays: any;
  daysOfWeek: any;
  waiter: User;
  waiters: Array<User>;
  store: Store;
  userSubscription: Subscription;
  hours: Array<string>;
  minutes: Array<string>;
  selectedStartHour: string;
  selectedStartMinutes: string;
  selectedEndHour: string;
  selectedEndMinutes: string;
  hourSelectOptions: any;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private commonProvider: CommonCodeProvider,
    private viewCtrl: ViewController,
    private userProvider: UserProvider,
    private storeProvider: StoreProvider
  ) {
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
      };
    } else if (this.isEditing) {
      this.resetTimes();
    }
    this.shiftInMemory = this.commonProvider.cloneObject(this.shift);
    this.daysOfWeek = this.commonProvider.cloneArray(DAY_OF_WEEK_ARRAY);
    this.hours = this.commonProvider.cloneArray(HOURS);
    this.minutes = this.commonProvider.cloneArray(MINUTES);
    if (this.isEditing) {
      this.userSubscription = this.userProvider
        .getWaiters(this.store.id)
        .subscribe((users) => {
          this.waiters = users;
        });
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
    if (this.userSubscription) this.userSubscription.unsubscribe();
  }

  ionViewWillLoad() {
    this.timeArray = this.commonProvider.generateTimeArray(
      '00:00',
      '23:45',
      false
    );
  }

  async saveChanges() {
    try {
      this.validateShiftTimes();
      if (this.isAdding) {
        this.loadShiftTimes();
        this.validateAndCreateShiftsForSelectedDays();
      } else {
        this.validateShiftForDay();
        if (!this.isEditing) this.waiterDayOfWeek.shifts.push(this.shift);
        else if (this.isEditing && this.shift.tables) {
          this.validateNewTime();
        }
        this.loadShiftTimes();
      }
      this.commonProvider.sortWaiterDays(this.waiter);
      await this.userProvider.updateAssignedTables(
        this.waiter,
        this.waiter.waiterShiftsDays
      );
      this.viewCtrl.dismiss();
    } catch (err) {
      this.resetTimes();
      if (err.systemError) {
        this.commonProvider.showErrorMsg(err.msg);
      } else {
        this.commonProvider.showErrorMsg(error.UNSECIFIED_SYSTEM_ERROR);
      }
    }
  }

  validateShiftForDay() {
    if (this.waiterDayOfWeek && this.waiterDayOfWeek.shifts.length) {
      for (let shift of this.waiterDayOfWeek.shifts) {
        if (
          shift.id != this.shiftInMemory.id &&
          this.commonProvider.isInShiftConflict(shift, this.shiftInMemory)
        ) {
          this.commonProvider.throwSystemError(
            error.ERROR_SHIFT_CONFLICT + shift.timeStart + ' - ' + shift.timeEnd
          );
        }
      }
    }
  }

  validateAndCreateShiftsForSelectedDays() {
    this.shift.id = Date.now();
    let weekDay;
    if (this.waiter && !this.waiter.waiterShiftsDays)
      this.waiter.waiterShiftsDays = [];
    for (let day of this.selectedDays) {
      weekDay = null;
      if (this.waiter.waiterShiftsDays.length) {
        weekDay = this.waiter.waiterShiftsDays.find((wDay) => {
          return wDay.day == day.number;
        });
      }
      if (weekDay) {
        if (weekDay && weekDay.shifts.length) {
          for (let shift of weekDay.shifts) {
            if (
              shift.id != this.shiftInMemory.id &&
              this.commonProvider.isInShiftConflict(shift, this.shiftInMemory)
            ) {
              this.commonProvider.throwSystemError(
                error.ERROR_SHIFT_CONFLICT +
                  day.name +
                  ' ' +
                  shift.timeStart +
                  ' - ' +
                  shift.timeEnd
              );
            }
          }
        }
      } else {
        weekDay = {
          day: day.number,
          dayName: day.name,
          shifts: [],
        };
        this.waiter.waiterShiftsDays.push(weekDay);
      }
      weekDay.shifts.push(this.commonProvider.cloneObject(this.shift));
    }
  }

  validateShiftTimes() {
    if (this.isAdding && !this.selectedDays)
      this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_DAY);
    if (!this.selectedStartHour)
      this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_HOUR_START);
    if (!this.selectedStartMinutes)
      this.commonProvider.throwSystemError(
        error.ERROR_UNSPECIFIED_MINUTES_START
      );
    if (!this.selectedEndHour)
      this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_HOUR_END);
    if (!this.selectedEndMinutes)
      this.commonProvider.throwSystemError(error.ERROR_UNSPECIFIED_MINUTES_END);
    let start = this.selectedStartHour + ':' + this.selectedStartMinutes;
    let end = this.selectedEndHour + ':' + this.selectedEndMinutes;
    if (end <= start)
      this.commonProvider.throwSystemError(error.ERROR_WRONG_TIME_ORDER);
    this.shiftInMemory.timeStart = start;
    this.shiftInMemory.timeEnd = end;
  }

  validateNewTime() {
    for (let waiter of this.waiters) {
      if (
        waiter.id != this.waiter.id &&
        waiter.waiterShiftsDays &&
        waiter.waiterShiftsDays.length
      ) {
        for (let dayOfWeek of waiter.waiterShiftsDays) {
          if (dayOfWeek.day == this.waiterDayOfWeek.day && dayOfWeek.shifts) {
            for (let shift of dayOfWeek.shifts) {
              if (
                shift.tables &&
                shift.tables.length &&
                this.commonProvider.isInShiftConflict(shift, this.shiftInMemory)
              ) {
                for (let table of shift.tables) {
                  if (
                    this.shift.tables.find((t) => {
                      return t.numberId == table.numberId;
                    })
                  )
                    this.commonProvider.throwSystemError(
                      error.ERROR_SHIFT_TABLE_CONFLICT +
                        waiter.name +
                        ' para su turno de ' +
                        shift.timeStart +
                        ' - ' +
                        shift.timeEnd +
                        ' del ' +
                        dayOfWeek.dayName
                    );
                }
              }
            }
          }
        }
      }
    }
  }

  loadShiftTimes() {
    this.shift.timeStart = this.shiftInMemory.timeStart;
    this.shift.timeEnd = this.shiftInMemory.timeEnd;
  }

  resetTimes() {
    if (this.shift.timeStart) {
      this.selectedStartHour = moment(this.shift.timeStart, 'HH:mm').format(
        'HH'
      );
      this.selectedStartMinutes = moment(this.shift.timeStart, 'HH:mm').format(
        'mm'
      );
    }
    if (this.shift.timeEnd) {
      this.selectedEndHour = moment(this.shift.timeEnd, 'HH:mm').format('HH');
      this.selectedEndMinutes = moment(this.shift.timeEnd, 'HH:mm').format(
        'mm'
      );
    }
  }
}
