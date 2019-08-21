import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, AlertController, ModalController } from 'ionic-angular';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import { Promotions } from '../../models/promotions';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import * as firebase from 'firebase'
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
/**
 * Generated class for the PromotionsdetailPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotionsdetail',
  templateUrl: 'promotionsdetail.html',
})
export class PromotionsdetailPage {
  promotion: Promotions;
  isEditing = false;
  displayedDate : any;
  selectedDate : any;
  nextMonth:string;
  defaultPromotion: Promotions ={
    storeId: '',
    title: '',
    description: '',
    platforms: '',
    images: [],
    date: '',
    thumbnail: DEFAULT_ITEM_THUMB
  }
  promotionForm: FormGroup;
  promotions: Array<Promotions>
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public alertCtrl: AlertController, public nav: NavController, public formBuilder: FormBuilder, public storeProvider: StoreProvider,
    public modalCtrl: ModalController) {
      if(navParams.get('promotion')){
        this.isEditing = true;
        this.promotion = navParams.get('promotion');
        this.promotions = null;
        let today = moment();;
        let currentYear = today.year();
        let currentMonth = today.month()+1;
        let nextMonth = currentMonth+1;
        let firstDayNextmonth = moment(currentYear+"-"+nextMonth+"-"+1);
        this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");
      }
      else{
        this.promotions = navParams.get('promotions');
        this.promotion = this.defaultPromotion;
        this.promotion.storeId = this.storeProvider.getCurrent().id;
      }
      this.store = this.storeProvider.getCurrent();
      this.displayedDate = "";
      this.selectedDate = null;
      this.promotionForm = formBuilder.group({
        title: new FormControl('', Validators.compose([Validators.required])),
        description: new FormControl('', Validators.compose([Validators.required])),
        platforms: new FormControl('', Validators.compose([Validators.required])),
        active: new FormControl('')
      });
  }

  chooseFile() {
    document.getElementById('promotion-thumb').click();
  }
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('promotion-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      let alert = this.alertCtrl.create({
        message: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG',
        buttons: ['OK']
      });
      return alert.present();
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('promotion-thumb')).files[0]]) {
      let path = "/images/${selectedFile.name}";
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.promotion.thumbnail = snapshot.downloadURL;
      });
    }
  }
  validateForm() {
    if (this.promotionForm.valid) {
      this.promotion.title = this.promotionForm.controls.title.value;
      this.promotion.description = this.promotionForm.controls.description.value;
      this.promotion.platforms = this.promotionForm.controls.platforms.value;
      this.promotion.active = this.promotionForm.controls.active.value;
    } 
    else if (!this.promotionForm.controls.title.valid)
      throw 'Ingrese un titulo para la Promocion';
    else if(!this.promotionForm.controls.description.valid)
      throw 'Ingrese una descripcion para la Promocion';
    else if(!this.promotionForm.controls.platforms.valid)
      throw 'Ingrese plataformas para la Promocion';  
  }

  submit(){
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if(this.isEditing){
      this.storeProvider.updatePromotion(this.promotion);
    }
    else{
      this.storeProvider.addPromotion(this.promotion); 
    }
    this.nav.pop()
    this.storeProvider.getPromotions();
  }
  openCalendar() {

      const options: CalendarModalOptions = {
        monthFormat: 'MMM YYYY',
        weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
        weekStart: 1,
        to: new Date(this.nextMonth),
        defaultDate: null,
        title: "Elige el día",
        closeIcon:true,
        doneLabel:"Aceptar",
      };
      
      let myCalendar =  this.modalCtrl.create(CalendarModal, {
        options: options
      });
      myCalendar.present();

      myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
        if(date){
          this.selectedDate = date;
          let removeMonth = moment(this.selectedDate).subtract(1, 'months');
          this.displayedDate = moment(removeMonth).format("DD [de] MMM");
          this.promotion.date = this.displayedDate;

        }else{
          this.selectedDate = null;
          this.displayedDate = "";
        }
      });
  }
  eraseDate(){
    this.promotion.date = "";
  }
}
