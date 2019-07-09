import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, LoadingController, ModalController } from 'ionic-angular';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import moment from 'moment';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import Swal from 'sweetalert2';
declare let swal: any;
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
/**
 * Generated class for the ModalmanualbookingPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalmanualbooking',
  templateUrl: 'modalmanualbooking.html',
})
export class ModalmanualbookingPage {

  bookingHours: any;
  tableNumber : any;
  customerNumber : number = 2;
  bookingNumber: any;
  myDate: any;
  nextMonth:string;
  store: Store;
  isOpen : boolean = true;
  userId: string = '';
  selectedDate : any;
  displayedDate : any;
  selectedTime : any;
  selectedCustomers: any;
  bookingObservations: string = "";
  openedHours : number[];
  selectedHour : string = '22:00';
  selectedHourColor : string = '#ffffff';
  selectedHourText : string = '#ff8000';
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  date: string;
  openText: string;

  constructor(public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController, 
    public bookingProvider: BookingProvider, public loadingCtrl: LoadingController, public modalCtrl: ModalController,
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider) {
      this.store = storeProvider.getCurrent();
      let now = moment();
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      let canIopen = this.commonCodeProvider.checkifCurrentTimeIsBeforeRestaurantMarginTime(this.store);
      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes) && canIopen;
      if(this.store.secondShift){
        this.isOpen =  (this.isOpen || this.storeIsOpen(this.store.secondOpen, this.store.secondCloses)) && canIopen;
      }
      // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
      this.displayedDate = "";
      this.selectedDate = null;
  /*     this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
      this.displayedDate = moment(this.selectedDate).format("DD [de] MMM"); */
      this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];
  
  
      let _daysConfig: DayConfig[] = [];
      let today = moment();;
      let currentYear = today.year();
      let currentMonth = today.month()+1;
      let nextMonth = currentMonth+1;
      let firstDayNextmonth = moment(currentYear+"-"+nextMonth+"-"+1);
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");
  }
  
  storeIsOpen(open, close) {
    if(this.store.open24Hours){
      this.isOpen = true;
      this.openText = "24 horas";
      return true;
    }

    if(this.store.secondShift){
      this.openText = this.store.open +"h a "+ this.store.closes+"h y de "+this.store.secondOpen +"h a "+ this.store.secondCloses+"h";
    }else{
      this.openText = this.store.open +"h a "+ this.store.closes+"h";
    }
    return this.commonCodeProvider.storeIsOpen(open, close, this.store);
  }

  openCalendar() {

    if(this.store.closedDays){
      let _daysConfig: DayConfig[] = [];
       for(let day of this.store.closedDays){
            _daysConfig.push({
              date: new Date(day.day),
              disable: true
            })
         }
         if(!this.store.availability){
          _daysConfig.push({
            date: new Date(moment().format()),
            disable: true
          })
         }
        const options: CalendarModalOptions = {
          monthFormat: 'MMM YYYY',
          weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
          weekStart: 1,
          to: new Date(this.nextMonth),
          defaultDate: null,
          daysConfig: _daysConfig,
          title: "Elige el dia",
          closeIcon:true,
          doneLabel:"Reservar"
        };
        
        let myCalendar =  this.modalCtrl.create(CalendarModal, {
          options: options
        });
        myCalendar.present();
 
        myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
          if(date){
            this.selectedDate = date;
            this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
          }else{
            this.selectedDate = null;
            this.displayedDate = "";
          }
        
        })
     }
  }
  decrement(){
    if(this.customerNumber > 1)
    {
    this.customerNumber--;
    this.recalculateAvailableBookings();
    }
  }

  increment(){
    this.customerNumber++;
    this.recalculateAvailableBookings();
  }
  checkBeforeSaveBooking(){
    if(this.selectedDate == null){
      let alert = this.alertCtrl.create({
      title: 'Día',
        message: 'Elija un día por favor',
        buttons: ['OK']
      });
      return alert.present();
    }
    if (!this.bookingHourisValid(this.store.open, this.store.closes, this.selectedHour))
    {
      let alert = this.alertCtrl.create({
        title: 'Horario',
        message: 'Ajuste el horario seleccionado con el horario del restaurante',
        buttons: ['OK']
      });
      return alert.present();
    }

    Swal.fire({
      title: 'Confirmar Reserva?',
    //  html: "",
      html: "<div style = 'display: block;padding-left: 5.5em;'> <p ><div  class='pull-left'><img src='assets/icon/icons8-restaurant-table-50.png'></div>"+
          "<div class='pull-rigth'>"+
          "<img src='assets/icon/icons8-schedule-50.png'></div></p>"+
          "<p><div  class='pull-left'>" + this.customerNumber + " Personas</div>"+
          "<div  class='pull-rigth'>" + this.displayedDate + ", " +this.selectedHour + " hrs</div></p></div>"+
          '<br><br><div class="swalButtonContainer"><button id="btnCreateBookingCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnCreateBookingOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear Reserva' + '</button><br></div>',

      //text: 'Mesa Para '+ this.customerNumber +' personas, '+ this.displayedDate +', '+ this.selectedHour + 'hrs.',
      type: 'question',
      showCancelButton: false,
      showConfirmButton: false,
    });

    let btn = document.getElementById("btnCreateBookingOk");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
      this.bookingProvider.add(this.store,this.selectedDate,this.selectedHour,this.customerNumber,
        '', this.userId).then((x)=> {
        Swal.fire({
          type: 'success',
          title: 'Tu reserva fue creada exitosamente.',
          showConfirmButton: false,
          timer: 1200
        });
      } , (x) => {
        Swal.fire({
          type: 'error',
          title: 'Ocurrio un problema con tu reserva',
          showConfirmButton: false,
          timer:1200
        });
      });
    });
    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", (e:Event) => {
      Swal.close();
    });
  }

  setOpenHours(open,close)
  {
    let auxArray = [];
    for (let i= open; i<= close; i++)
    {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
    console.log(this.openedHours);
  }

  setDisplayedDate(){
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  bookingHourisValid(open, close, selected)
  {
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(selected,"HH:mm");

    let splittedCurrentTime = selected.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6 ){
      if (Number(splittedCurrentTime)>6)
      {
        return (beginningTime.isBefore(currentTime));
      }
      else
      {
        return currentTime.isBefore(endTime);
      }
    }
    else
    {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }

  selectHour(hour){
    if( this.selectedHour==hour){
      this.selectedHour = null;
    }else{
      this.selectedHour = hour;
    }
   
  }

  recalculateAvailableBookings(){
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    loading.present();


    loading.dismiss();
  }

}
