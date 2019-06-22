import { Component, ɵConsole } from '@angular/core';
import { NavController, ToastController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import * as firebase from 'firebase';
declare var google: any;
import moment from 'moment';


/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  restaurant: Store;
  isSuper:boolean;
  notificationChange:boolean;
  currentClosedDays: string;
  formerClosedDaysArray: number[];
  closedDaysArray: number[];

  constructor(public nav: NavController, public toastCtrl: ToastController,private geolocation: Geolocation,
              public storeProvider: StoreProvider, public userProvider: UserProvider,public events: Events) {
    this.restaurant = storeProvider.getCurrent();
    this.isSuper =false;
    this.currentClosedDays = this.restaurant.closedDay;
    this.checkClosedDaysAndGeneratArray();
    this.formerClosedDaysArray = this.closedDaysArray;
    userProvider.authenticated.subscribe(user => {
      this.isSuper = user.isSuperUser;
    });
    if(!this.restaurant.allowNotifications){
      this.restaurant.allowNotifications = false;
    }
    this.notificationChange = this.restaurant.allowNotifications;
  }

  showResult(result) {
    this.restaurant.lat = result.geometry.location.lat();
    this.restaurant.long = result.geometry.location.lng();
}

  generateNewClosedDays(){
    let today = moment();
    let daysLength =moment().daysInMonth();
    let currentYear = today.year();
    let currentMonth = today.month()+1;
    let nextMonth = currentMonth+1;
    let firstDayNextmonth = moment(currentYear+"-"+nextMonth+"-"+1);
    let daysLengthNextMonth= firstDayNextmonth.daysInMonth();

    this.createDaysAndAddToDateMulti(daysLength, currentYear,currentMonth);
    this.createDaysAndAddToDateMulti(daysLengthNextMonth, currentYear,nextMonth);

  }

  cleanGeneratedClosedDays(){
    if(this.restaurant.closedDays){
      this.restaurant.closedDays=  this.restaurant.closedDays.filter(e => e.generated == false);
    }
  }




  createDaysAndAddToDateMulti(daysLength, currentYear,currentMonth){
    let currentDay;
    let flag = false;

    let toDelete = this.formerClosedDaysArray.filter(o => this.closedDaysArray.indexOf(o) < 0);
    let toAdd = this.closedDaysArray.filter(o => this.formerClosedDaysArray.indexOf(o) < 0);

    for(var i = 0; i<=daysLength; i++){
      currentDay = moment(currentYear+"-"+currentMonth+"-"+i); 

      for(let addDay of toAdd){
          flag = true;
          if(currentDay.weekday() == addDay){
            this.restaurant.closedDays.push({
              day:currentDay,
              generated:true,
            })
          }

     }
     for(let deleteDay of toDelete){
      if(currentDay.weekday() == deleteDay){
        this.restaurant.closedDays = this.restaurant.closedDays.filter(e => moment(e.day).format("YYYY-MM-DD") != moment(currentDay).format("YYYY-MM-DD") || !e.generated );
      }
    }
    }
  }


  checkClosedDaysAndGeneratArray(){
    this.closedDaysArray = [];
    if(this.restaurant.closedDay){
      let string = this.restaurant.closedDay.replace(/\s/g, "");
      let array = string.split(',');
      for(let day of array){
        switch(day) { 
          case "Lunes": { 
            this.closedDaysArray.push(1);
            break;
          }
          case "Martes": { 
            this.closedDaysArray.push(2);
            break;
          } 
          case "Miercoles": { 
            this.closedDaysArray.push(3);
            break;
          } 
          case "Jueves": { 
            this.closedDaysArray.push(4);
            break;
          } 
          case "Viernes": { 
            this.closedDaysArray.push(5);
            break;
          } 
          case "Sabado": { 
            this.closedDaysArray.push(6);
            break;
          } 
          case "Domingo": { 
            this.closedDaysArray.push(0);
            break;
          } 
      }
    }
  }
}




  // save form
  save() {

  let geocoder = new google.maps.Geocoder();
  console.log('va a crear el coder');
  let dirToQuery = this.restaurant.address + ','+ this.restaurant.city;
  if(this.currentClosedDays != this.restaurant.closedDay){
    this.checkClosedDaysAndGeneratArray();
    this.generateNewClosedDays();

    this.currentClosedDays = this.restaurant.closedDay;
  }
  if (geocoder) {
      geocoder.geocode({'address': dirToQuery}, (result, status) => {
        this.restaurant.lat = result[0].geometry.location.lat();
        this.restaurant.long = result[0].geometry.location.lng();

        this.storeProvider.update(this.restaurant);
        if(this.notificationChange != this.restaurant.allowNotifications){
          this.events.publish('notiAllowChange');
        }
        let toast = this.toastCtrl.create({
          message: 'Cambios Guardados!',
          duration: 3000,
          position: 'middle'
        });
        toast.present();
      });


  }


  }

  // choose file for upload
  chooseFile() {
    document.getElementById('file').click();
  }

  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();

    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.restaurant.photo = snapshot.downloadURL;
      });
    }
  }

  setMax(number){
    if(number){
    this.restaurant.openTableMargin = parseInt(number);
    if(this.restaurant.openTableMargin > 120){
      this.restaurant.openTableMargin = 120;
      }
    }
  }

}
