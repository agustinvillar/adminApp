import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { NativeAudio } from '@ionic-native/native-audio';
import { User } from '../../models/user';


@Injectable()
export class SoundsProvider {
    private chosenSound:string;
    private chosenTableSound:string = '../assets/music/notificacionTable.mp3';
    private chosenBookSound:string = '../assets/music/notificacionBook.mp3';
    private chosenTaSound:string = '../assets/music/notificacionTa.mp3';
    private onOff:boolean = true;

  constructor(public http: HttpClient, public afs: AngularFirestore,private nativeAudio: NativeAudio) {
    
  }

  init(user:User){

    if(user.chosenSound){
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
    }else{
      this.chosenTableSound = '../assets/music/notificationTable.mp3';
      this.chosenBookSound = '../assets/music/notificacionBook.mp3';
      this.chosenTaSound = '../assets/music/notificacionTa.mp3';
      this.loadSounds();
    }
    this.onOff = user.activeSound;
  }

  loadSounds(){
    this.nativeAudio.preloadSimple('notificationTable', this.chosenTableSound).then();
    this.nativeAudio.preloadSimple('notificationBook', this.chosenBookSound).then();
    this.nativeAudio.preloadSimple('notificationTa', this.chosenTaSound).then();
  }

  playTableSound(){
      if(this.onOff){
        this.nativeAudio.play('notificationTable');
      }
  }
  playBookSound(){
    if(this.onOff){
      this.nativeAudio.play('notificationBook');
    }
  }
  playTaSound(){
    if(this.onOff){
      this.nativeAudio.play('notificationTa');
    }
  }

  getOnOff(){
    return this.onOff;
  }

  changeSound(value){
    this.chosenSound = value;
  }

  turnOnOff(value){
    this.onOff = value;
  }

}
