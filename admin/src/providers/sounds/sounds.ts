import { Injectable } from '@angular/core';
import { User } from '../../models/user';


@Injectable()
export class SoundsProvider {
  private tableSound;
  private tAsound;
  private tAsoundToSendEveryMinute;
  private bookSound;
  private chosenSound: string;
  private chosenTableSound: string = '../assets/music/notificacionTable.mp3';
  private chosenBookSound: string = '../assets/music/notificacionBook.mp3';
  private chosenTaSound: string = '../assets/music/notificacionTa.mp3';

  private onOff: boolean = true;

  constructor() {

  }

  init(user: User) {

    if (user.chosenSound) {
      switch (user.chosenSound) {
        case "notification": {
          this.chosenTableSound = '../assets/music/notificationTable.mp3';
          this.chosenBookSound = '../assets/music/notificacionBook.mp3';
          this.chosenTaSound = '../assets/music/notificacionTa.mp3';
          this.loadSounds();
          break;
        }
        default: {
          this.chosenTableSound = '../assets/music/notificationTable.mp3';
          this.chosenBookSound = '../assets/music/notificacionBook.mp3';
          this.chosenTaSound = '../assets/music/notificacionTa.mp3';
          this.loadSounds();
          break;
        }
      }
    } else {
      this.chosenTableSound = '../assets/music/notificationTable.mp3';
      this.chosenBookSound = '../assets/music/notificacionBook.mp3';
      this.chosenTaSound = '../assets/music/notificacionTa.mp3';
      this.loadSounds();
    }
    this.onOff = user.activeSound;
  }

  loadSounds() {
    this.tAsoundToSendEveryMinute = new Audio('../assets/music/notificacionTaSendEveryMinute.mp3');
    this.tAsound = new Audio(this.chosenTaSound);
    this.tableSound = new Audio(this.chosenTableSound);
    this.bookSound = new Audio(this.chosenBookSound);
  }

  playTableSound() {
    if (this.onOff) {
      this.tableSound.play();
    }
  }
  playBookSound() {
    if (this.onOff) {
      this.bookSound.play();
    }
  }
  playTaSound() {
    if (this.onOff) {
      this.tAsound.play();
    }
  }

  playPendingTaSound() {
    if (this.onOff) {
      this.tAsoundToSendEveryMinute.play();
    }
  }

  getOnOff() {
    return this.onOff;
  }

  changeSound(value) {
    this.chosenSound = value;
  }

  turnOnOff(value) {
    this.onOff = value;
  }

}
