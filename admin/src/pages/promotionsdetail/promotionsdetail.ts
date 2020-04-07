import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, Events } from 'ionic-angular';
import { CalendarModal, CalendarModalOptions, DayConfig } from "ion2-calendar";
import { Promotions } from '../../models/promotions';
import * as firebase from 'firebase'
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import * as Enums from '../../app/enums';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { PushNotificationProvider } from '../../providers/pushNotifications/pushNotifications';


@Component({
  selector: 'page-promotionsdetail',
  templateUrl: 'promotionsdetail.html',
})
export class PromotionsdetailPage {
  promotion: Promotions;
  _daysConfig: DayConfig[];
  isEditing = false;
  displayedDate: any;
  sendNotification: boolean = false;
  selectedDate: any;
  selectedDate2: any;
  moment: any = moment();
  today: string = moment(moment.now()).format('DD [de] MMM [de] YYYY');
  nextMonth: string;
  defaultPromotion: Promotions = {
    storeId: '',
    active: false,
    title: '',
    status: Enums.promotionStatus.porAprobar,
    description: '',
    platforms: '',
    images: [],
    dateFrom: this.today,
    dateTo: this.today,
    thumbnail: DEFAULT_ITEM_THUMB
  }
  promotionForm: FormGroup;
  promotions: Array<Promotions>;
  store: Store;
  pinMenu: boolean;
  allBadges: any;

  constructor(public navParams: NavParams,
    public nav: NavController, public formBuilder: FormBuilder, public storeProvider: StoreProvider,
    public modalCtrl: ModalController, public events: Events,
    public userProvider: UserProvider, public pushNotificationProvider: PushNotificationProvider) {
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    if (navParams.get('promotion')) {
      this.isEditing = true;
      this.promotion = navParams.get('promotion');
      this.promotions = null;
      let today = moment(moment(), 'YYYY-MM-DD HH:mm');
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1);
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");
    }
    else {
      this.promotions = navParams.get('promotions');
      this.promotion = this.defaultPromotion;
      this.promotion.storeId = this.storeProvider.getCurrent().id;
    }
    this.store = this.storeProvider.getCurrent();
    this.displayedDate = this.today;
    this.selectedDate = null;
    this.promotionForm = formBuilder.group({
      title: new FormControl('', Validators.compose([Validators.required])),
      description: new FormControl('', Validators.compose([Validators.required])),
      platforms: new FormControl(''),
      active: new FormControl(''),
      discount: new FormControl('', Validators.compose([Validators.required])),
      sendNotification: new FormControl(''),
    });
  }

  chooseFile() {
    if (this.promotion.status == 'porAprobar') {
      document.getElementById('promotion-thumb').click();
    }
  }
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('promotion-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Error',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('promotion-thumb')).files[0]]) {
      let path = '/images/'+ new Date().getTime() + '-' + selectedFile.name;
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
      this.promotion.discount = this.promotionForm.controls.discount.value;
      this.promotion.pushSended = this.promotionForm.controls.sendNotification.value;
    }
    else{
    if (!this.promotionForm.controls.title.valid)
      throw 'Ingrese un titulo para la Promocion';
    else if (!this.promotionForm.controls.description.valid)
      throw 'Ingrese una descripcion para la Promocion';
    else if (!this.promotionForm.controls.platforms.valid)
      throw 'Ingrese plataformas para la Promocion';
    else if (!this.promotionForm.controls.discount.valid)
      throw 'Ingrese un descuento para la Promocion';
    }
  }
  submit() {
    try {
      this.validateForm();
    if (this.isEditing) {
      if (this.promotion.thumbnail == 'assets/img/default-thumbnail.jpg') {
        Swal({
          type: 'info',
          title: 'Imágen',
          html: 'Seleccione una imagen' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
      else {
        this.storeProvider.updatePromotion(this.promotion).then(()=>{
          if(this.sendNotification){
            this.promotion.pushSended = true;
            this.storeProvider.updatePromotion(this.promotion);
            this.userProvider.allUsers().subscribe(users =>{
              for(let user of users){
                this.pushNotificationProvider.sendPush('Promocion de ' + this.store.name, this.promotion.description, user.id);
              }
            })
          }
        });
        this.nav.pop()
        this.storeProvider.getPromotions();
      }

    }
    else {
      if (this.promotion.thumbnail == 'assets/img/default-thumbnail.jpg') {
        Swal({
          type: 'info',
          title: 'Imagen',
          html: 'Seleccione una imagen' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
      else {
        this.promotion.status = Enums.promotionStatus.porAprobar;
        if (this.promotion.platforms == "") {
          this.promotion.platforms = "Android, iOS";
        }
        this.storeProvider.addPromotion(this.promotion).then(()=>{
          if(this.sendNotification){
            this.promotion.pushSended = true;
            this.storeProvider.updatePromotion(this.promotion);
            this.userProvider.allUsers().subscribe(users =>{
              for(let user of users){
                this.pushNotificationProvider.sendPush('Promocion de ' + this.store.name, this.promotion.description, user.id);
              }
            })
          }
        });
        this.nav.pop()
        this.storeProvider.getPromotions();
      }
    }
 } catch (error) {
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  discountInput(input) {
    let porcentajes: RegExpExecArray = new RegExp(/[1-9][0-9]?(\.[0-9]{1,2})?/).exec(input);
    if (!porcentajes)
      return "";
    let porcentaje: string = porcentajes.length > 0 && Number(porcentajes[0]) <= 100 && Number(porcentajes[0]) > 0 ? porcentajes[0] + "%" : "";

    if (porcentaje.includes(".00"))
      porcentaje = porcentaje.replace(".00", "");
    return porcentaje;
  }
  openCalendar() {
    this._daysConfig = this.storeProvider.calculateOpenDaysForShowingCalendar(this.store);
    let today = moment();
    let currentYear = today.year();
    let currentMonth = today.month() + 1;
    let nextMonth = currentMonth + 1;
    const options: CalendarModalOptions = {
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      weekStart: 1,
      to: new Date(this.nextMonth),
      pickMode: 'range',
      defaultDate: null,
      daysConfig: this._daysConfig,
      title: "Elige el día",
      closeIcon: true,
      doneLabel: "Reservar"
    };

    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options
    });
    myCalendar.present();

    myCalendar.onDidDismiss((date: any, type: string) => {
      if (date) {
        this.selectedDate = moment(date.from.string).format('DD [de] MMM [de] YYYY');
        this.selectedDate2 = moment(date.to.string).format('DD [de] MMM [de] YYYY');
        let removeMonth = moment(this.selectedDate).subtract(1, 'months');
        this.displayedDate = moment(removeMonth).format('DD [de] MMM [de] YYYY');
        this.promotion.dateFrom = this.selectedDate;
        this.promotion.dateTo = this.selectedDate2;
      } else {
        this.today = moment(moment.now()).format('DD [de] MMM [de] YYYY');
        this.selectedDate = this.today;
        this.promotion.dateFrom = this.today;
        this.displayedDate = this.today;
      }
    });
  }
  eraseDate() {
    this.promotion.dateTo = this.today;
    this.promotion.dateFrom = this.today;
  }
}
