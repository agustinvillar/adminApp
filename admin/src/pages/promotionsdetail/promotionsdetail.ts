import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ModalController, Events } from 'ionic-angular';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import { Promotions } from '../../models/promotions';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import * as firebase from 'firebase'
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import { IfObservable } from 'rxjs/observable/IfObservable';
import * as Enums from '../../app/enums';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { ClosedDay } from '../../models/closedDay';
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
  _daysConfig: DayConfig[];
  isEditing = false;
  displayedDate: any;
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
  promotions: Array<Promotions>
  store: Store;
  pinMenu: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public nav: NavController, public formBuilder: FormBuilder, public storeProvider: StoreProvider,
    public modalCtrl: ModalController, private generalProvider: GeneralProvider,public events:Events, 
    public userProvider:UserProvider, public logProvider: LogProvider) {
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
    });
  }

  chooseFile() {
    if(this.promotion.status == 'porAprobar'){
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
      this.promotion.discount = this.promotionForm.controls.discount.value;
    }
    else if (!this.promotionForm.controls.title.valid)
      throw 'Ingrese un titulo para la Promocion';
    else if (!this.promotionForm.controls.description.valid)
      throw 'Ingrese una descripcion para la Promocion';
    else if (!this.promotionForm.controls.platforms.valid)
      throw 'Ingrese plataformas para la Promocion';
    else if (!this.promotionForm.controls.discount.valid)
      throw 'Ingrese un descuento para la Promocion';
  }
  submit() {
    try {
      this.validateForm();
    } catch (error) {
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"promotionsdetail",
        function:"submit L148",
        object:null,
      });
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
        this.storeProvider.updatePromotion(this.promotion);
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
        this.storeProvider.addPromotion(this.promotion);
        this.nav.pop()
        this.storeProvider.getPromotions();
      }
    }
  }
  calculateOpenDays(store: Store) {
      this.generalProvider.getServerTime().then(time => {
        let today = moment(time, 'YYYY-MM-DD HH:mm');
        let todayNum = today.date();
        let daysLength = today.daysInMonth();
        if (!store.softIntegration) {
          todayNum++;
        }
        let currentYear = today.year();
        let currentMonth = today.month() + 1;
        let nextMonth = currentMonth + 1;
        this._daysConfig = [];
        let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
        let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
        if (todayNum <= daysLength) {
          this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, store.closedDays, todayNum);
        }
        if (currentMonth == 12) {
          nextMonth = 1;
          currentYear++;
        }
        this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, store.closedDays, 1);
      });
  }
  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, closedDays: Array<ClosedDay>, startDay) {
    let flag = true;

    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + '08:00', 'YYYY-MM-DD HH:mm').toDate();
      if (closedDays && closedDays.length > 0) {
        for (let day of closedDays) {
          if (moment(date).format("YYYY-MM-DD") == moment(day.day).format("YYYY-MM-DD")) {
            flag = false;
            this._daysConfig.push({
              date: date,
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date,
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date,
          disable: false
        })
      }
    }
    if (!this.store.availability) {
      this.generalProvider.getServerTime().then(time => {
        this._daysConfig.push({
          date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
          disable: true
        })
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
    this.calculateOpenDays(this.store);
    let today = new Date();
    today.setDate(today.getDate() + 3);
    const options: CalendarModalOptions = {
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      weekStart: 1,
      defaultDate: null,
      daysConfig: this._daysConfig,
      title: "Elige el día",
      closeIcon: true,
      doneLabel: "Aceptar",
      pickMode: 'range',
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
        this.getHoursFromDataBase();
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
  getHoursFromDataBase() {
    let date = moment(this.selectedDate);
    let day = date.date();
    let month = date.month();
    let today = moment(moment(), 'YYYY-MM-DD HH:mm');
    let now = moment(today, "HH:mm");
    let closeHour;
    if (this.store.open24Hours) {
      closeHour = false;
    } else {
      if (this.store.secondShift) {
        closeHour = moment(this.store.secondCloses);
      } else {
        closeHour = moment(this.store.closes);
      }
    }
    let todayDay = today.date();
    let todayMonth = today.month() + 1;
    let flag = todayDay == day && todayMonth == month;
  }
  eraseDate() {
    this.promotion.dateTo = this.today;
    this.promotion.dateFrom = this.today;
  }
}
