import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import moment from 'moment';
import { BehaviorSubject } from 'rxjs';
import { SoundNotificationType } from '../../app/enums';
import { SoundNotification } from '../../models/soundNotification';
import { User } from '../../models/user';
import { BatchesProvider } from '../batches/batches';
import * as sounds from '../soundsConstants';

@Injectable()

export class SoundsProvider {
  public tableSound;
  public tAsound;
  private tAsoundToSendEveryMinute;
  public bookSound;

  audioToPlay= new Audio();


  private storeId: string;
  private onOff: boolean = true;
  private soundNotificationCollection: Array<SoundNotification>;
  public soundNotificationSubject: BehaviorSubject<Array<SoundNotification>> =
    new BehaviorSubject<Array<SoundNotification>>([]);

  private sentenceBuilder: Array<any>;
  private soundPlaying: boolean;
  private firstListen = true;

  constructor(
    private afs: AngularFirestore,
    private batchesProvider: BatchesProvider
  ) { }

  init(user: User, storeId) {
    this.storeId = storeId;
    this.afs
      .collection<SoundNotification>(
        'soundNotifications/' + this.storeId + '/storeNotifications/'
      )
      .snapshotChanges()
      .map((actions) => {
        return actions.map((a) => {
          const data = a.payload.doc.data() as SoundNotification;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      })
      .subscribe((res: SoundNotification[]) => {
        this.soundNotificationCollection = res;
        this.evaluateNotifications();
      });
    this.onOff = user.activeSound;
  }

  evaluateNotifications() {
    if (this.firstListen) {
      this.firstListen = false;
      this.batchesProvider.deleteSoundNotifications(
        this.storeId,
        this.soundNotificationCollection
      );
    } else {
      setInterval(() => {
        if (
          !this.soundPlaying &&
          !this.firstListen &&
          this.soundNotificationCollection &&
          this.soundNotificationCollection[0]
        ) {
          this.soundPlaying = true;
          this.playNotificationAndDelete(this.soundNotificationCollection[0]);
        }
      }, 1000);
    }
  }

  loadSounds() {
    this.tAsoundToSendEveryMinute = new Audio(
      sounds.CHOSEN_TA_SOUNDTOSENDEVERYMINUTE
    );
    this.tAsound = new Audio(sounds.CHOSEN_TA_SOUND);
    this.tableSound = new Audio(sounds.CHOSEN_TABLE_SOUND);
    this.bookSound = new Audio(sounds.CHOSEN_BOOK_SOUND);
  }

  addSoundNotification(storeId, type, date, tableNumber) {
    this.afs
      .collection<SoundNotification>(
        'soundNotifications/' + storeId + '/storeNotifications/'
      )
      .add({
        type: type,
        tableNumber: tableNumber,
        date: date,
      });
  }

  evaluateSoundType(notification: SoundNotification) {
    switch (notification.type) {
      case SoundNotificationType.CANCELED_BOOKING:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.CANCELED_BOOKING, 1000, () => {
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.NEW_BOOKING:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.LONGER_ALARM, 2100, () => {
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.NEW_ORDER:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.SIMPLE_ALARM, 1700, () => {
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.CANCELED_ORDER:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.AN_ORDER_FROM_TABLE, 1700, () => {
            this.playTableOrderCanceled(notification.tableNumber);
          });
        });
        break;
      case SoundNotificationType.PAYMENT_CONFIRMATION_NEEDED_CASH:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.CONFIRMATION_CASH_SOUND, 1700, () => {
            this.playTableAudio(notification.tableNumber);
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.PAYMENT_CONFIRMATION_NEEDED_POS:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.CONFIRMATION_POS_SOUND, 1700, () => {
            this.playTableAudio(notification.tableNumber);
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.PAYMENT_RECIEVED:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.SIMPLE_ALARM, 1700, () => {
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.TABLE_OPENED:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.SIMPLE_ALARM, 1700, () => {
            this.soundStopped();
          });
        });
        break;
      case SoundNotificationType.WAITER_CALLED:
        this.playSpeechSound(sounds.MENOO_SOUND, 1500, () => {
          this.playSpeechSound(sounds.WAITER_REQUIRED, 1700, () => {
            this.playTableAudio(notification.tableNumber);
            this.soundStopped();
          });
        });
        break;
    }
  }

  deleteNotification(id) {
    return this.afs
      .doc('soundNotifications/' + this.storeId + '/storeNotifications/' + id)
      .delete();
  }

  playPendingTaSound() {
    if (this.onOff) {
      this.tAsoundToSendEveryMinute = new Audio(
        sounds.CHOSEN_TA_SOUNDTOSENDEVERYMINUTE
      );
      this.tAsoundToSendEveryMinute.play();
    }
  }

  getOnOff() {
    return this.onOff;
  }

  playDateAudio(dateStr) {
    let date = moment(dateStr);
    this.sentenceBuilder = [];
    this.switchDayOfWeek(date.day());
    this.evaluateNumber(date.date());
    this.switchMonth(date.month());
    this.sentenceBuilder.push(sounds.AT_TIME);
    if (date.hour() == 0) {
      this.sentenceBuilder.push(sounds.ZERO);
    } else {
      this.evaluateNumber(date.hour());
    }
    if (date.minutes() > 0) this.sentenceBuilder.push(sounds.AND);
    this.evaluateNumber(date.minutes());
    this.sentenceBuilder.push(sounds.HOUR_SOUND);
    this.recursivePlay(this.sentenceBuilder, 0, 600);
  }

  playTableOrderCanceled(number) {
    this.sentenceBuilder = [];
    this.evaluateNumber(number);
    this.sentenceBuilder.push(sounds.HAS_BEEN_CANCELLED);
    this.recursivePlay(this.sentenceBuilder, 0, 600);
  }

  playNotificationAndDelete(notification: SoundNotification) {
    setTimeout(() => {
      if (this.onOff) {
        this.evaluateSoundType(notification);
      }
      this.deleteNotification(notification.id);
    }, 1500);
  }

  playSound(soundUrl) {
    this.audioToPlay.src=soundUrl;
    this.audioToPlay.play();

  }

  playSpeechSound(sound, duration, callback) {
    this.playSound(sound);
    setTimeout(() => {
      callback();
    }, duration);
  }

  playTableAudio(number) {
    this.sentenceBuilder = [];
    this.sentenceBuilder.push(sounds.TABLE_SOUND);
    this.evaluateNumber(number);
    this.recursivePlay(
      this.sentenceBuilder,
      0,
      200 * this.sentenceBuilder.length
    );
  }

  recursivePlay(array, pos, timeOut) {
    if (array.length == pos) {
      this.soundStopped();
      return;
    } else {
      this.playSound(array[pos]);
      setTimeout(() => {
        this.recursivePlay(array, pos + 1, timeOut);
      }, 300 * array.length);
    }
  }

  soundStopped() {
    this.soundPlaying = false;
    this.audioToPlay.remove();
  }

  turnOnOff(value) {
    this.onOff = value;
    this.soundPlaying = false;
  }

  evaluateNumber(number) {
    if (number > 15 && number < 100) {
      if (number % 10 == 0) {
        this.switchTenMultiple(number);
      } else {
        this.switchTwoDigit(Number(number.toString().substring(0, 1)));
        this.switchSingleDigit(Number(number % 10));
      }
    } else if (number <= 15) {
      this.switchSingleDigit(number);
    } else if (number >= 100) {
      if (number == 100) {
        this.sentenceBuilder.push(sounds.HUNDRED);
      } else {
        this.switchThreeDigits(Number(number.toString()[0]));
        let secondDigit = Number(
          number.toString()[1] + '' + number.toString()[2]
        );
        if (secondDigit > 0 && secondDigit % 10 == 0) {
          this.switchTenMultiple(secondDigit);
        } else {
          if (secondDigit > 0)
            this.switchTwoDigit(Number(number.toString()[1]));
          this.switchSingleDigit(Number(number.toString()[2]));
        }
      }
    }
  }

  switchDayOfWeek(number) {
    switch (number) {
      case 0:
        this.sentenceBuilder.push(sounds.SUNDAY);
        break;
      case 1:
        this.sentenceBuilder.push(sounds.MONDAY);
        break;
      case 2:
        this.sentenceBuilder.push(sounds.TUESDAY);
        break;
      case 3:
        this.sentenceBuilder.push(sounds.WEDNESDAY);
        break;
      case 4:
        this.sentenceBuilder.push(sounds.THURSDAY);
        break;
      case 5:
        this.sentenceBuilder.push(sounds.FRIDAY);
        break;
      case 6:
        this.sentenceBuilder.push(sounds.SATURDAY);
        break;
    }
  }

  switchMonth(number) {
    switch (number) {
      case 0:
        this.sentenceBuilder.push(sounds.JANUARY);
        break;
      case 1:
        this.sentenceBuilder.push(sounds.FEBRUARY);
        break;
      case 2:
        this.sentenceBuilder.push(sounds.MARCH);
        break;
      case 3:
        this.sentenceBuilder.push(sounds.APRIL);
        break;
      case 4:
        this.sentenceBuilder.push(sounds.MAY);
        break;
      case 5:
        this.sentenceBuilder.push(sounds.JUNE);
        break;
      case 6:
        this.sentenceBuilder.push(sounds.JULY);
        break;
      case 7:
        this.sentenceBuilder.push(sounds.AUGUST);
        break;
      case 8:
        this.sentenceBuilder.push(sounds.SEPTEMBER);
        break;
      case 9:
        this.sentenceBuilder.push(sounds.OCTOBER);
        break;
      case 10:
        this.sentenceBuilder.push(sounds.NOVEMEBER);
        break;
      case 11:
        this.sentenceBuilder.push(sounds.DECEMBER);
        break;
    }
  }

  switchTenMultiple(number) {
    switch (number) {
      case 20:
        this.sentenceBuilder.push(sounds.TWENTY);
        break;
      case 30:
        this.sentenceBuilder.push(sounds.THIRTY);
        break;
      case 40:
        this.sentenceBuilder.push(sounds.FORTY);
        break;
      case 50:
        this.sentenceBuilder.push(sounds.FIFTY);
        break;
      case 60:
        this.sentenceBuilder.push(sounds.SIXTY);
        break;
      case 70:
        this.sentenceBuilder.push(sounds.SEVENTY);
        break;
      case 80:
        this.sentenceBuilder.push(sounds.EIGHTY);
        break;
      case 90:
        this.sentenceBuilder.push(sounds.NINETY);
        break;
    }
  }

  switchSingleDigit(number) {
    switch (number) {
      case 1:
        this.sentenceBuilder.push(sounds.ONE);
        break;
      case 2:
        this.sentenceBuilder.push(sounds.TWO);
        break;
      case 3:
        this.sentenceBuilder.push(sounds.THREE);
        break;
      case 4:
        this.sentenceBuilder.push(sounds.FOUR);
        break;
      case 5:
        this.sentenceBuilder.push(sounds.FIVE);
        break;
      case 6:
        this.sentenceBuilder.push(sounds.SIX);
        break;
      case 7:
        this.sentenceBuilder.push(sounds.SEVEN);
        break;
      case 8:
        this.sentenceBuilder.push(sounds.EIGHT);
        break;
      case 9:
        this.sentenceBuilder.push(sounds.NINE);
        break;
      case 10:
        this.sentenceBuilder.push(sounds.TEN);
        break;
      case 11:
        this.sentenceBuilder.push(sounds.ELEVEN);
        break;
      case 12:
        this.sentenceBuilder.push(sounds.TWELVE);
        break;
      case 13:
        this.sentenceBuilder.push(sounds.THIRTEEN);
        break;
      case 14:
        this.sentenceBuilder.push(sounds.FOURTEEN);
        break;
      case 15:
        this.sentenceBuilder.push(sounds.FIFTEEN);
        break;
    }
  }

  switchTwoDigit(number) {
    switch (number) {
      case 1:
        this.sentenceBuilder.push(sounds.TEN_SOMETHING);
        break;
      case 2:
        this.sentenceBuilder.push(sounds.TWENTY_SOMETHING);
        break;
      case 3:
        this.sentenceBuilder.push(sounds.THIRTY_SOMETHING);
        break;
      case 4:
        this.sentenceBuilder.push(sounds.FORTY_SOMETHING);
        break;
      case 5:
        this.sentenceBuilder.push(sounds.FIFTY_SOMETHING);
        break;
      case 6:
        this.sentenceBuilder.push(sounds.SIXTY_SOMETHING);
        break;
      case 7:
        this.sentenceBuilder.push(sounds.SEVENTY_SOMETHING);
        break;
      case 8:
        this.sentenceBuilder.push(sounds.EIGHTY_SOMETHING);
        break;
      case 9:
        this.sentenceBuilder.push(sounds.NINETY_SOMETHING);
        break;
    }
  }

  switchThreeDigits(number) {
    switch (number) {
      case 1:
        this.sentenceBuilder.push(sounds.HUNDRED_AND_SOMETHING);
        break;
      case 2:
        this.sentenceBuilder.push(sounds.TWO_HUNDRED);
        break;
      case 3:
        this.sentenceBuilder.push(sounds.THREE_HUNDRED);
        break;
      case 4:
        this.sentenceBuilder.push(sounds.FOUR_HUNDRED);
        break;
      case 5:
        this.sentenceBuilder.push(sounds.FIVE_HUNDRED);
        break;
      case 6:
        this.sentenceBuilder.push(sounds.SIX_HUNDRED);
        break;
      case 7:
        this.sentenceBuilder.push(sounds.SEVEN_HUNDRED);
        break;
      case 8:
        this.sentenceBuilder.push(sounds.EIGHT_HUNDRED);
        break;
      case 9:
        this.sentenceBuilder.push(sounds.NINE_HUNDRED);
        break;
    }
  }
}
