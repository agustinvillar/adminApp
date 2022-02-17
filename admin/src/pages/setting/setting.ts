import { HttpClient } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import {
    AbstractControl,
    FormBuilder,
    FormControl,
    FormGroup,
    ValidatorFn,
    Validators
} from '@angular/forms';
import * as firebase from 'firebase';
import {
    Events,
    IonicPage,
    ModalController,
    NavController
} from 'ionic-angular';
import moment from 'moment';
import { FileUploader } from 'ng2-file-upload';
import Swal from 'sweetalert2';
import { MultiFileUploadComponent } from '../../components/multi-file-upload/multi-file-upload';
import { ErrorLog } from '../../models/errorlog';
import { Locality } from '../../models/locality';
import { Market } from '../../models/market';
import { Neighbourhoods } from '../../models/neighbourhoods';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { AuditProvider } from '../../providers/audit/audit';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
    CANCEL_ERROR_TYPE,
    DEFAULT_ITEM_THUMB, DS1_APP_KEY, DS1_APP_NAME, MIN_COST_PER_PERSON, SWAL_TIMER
} from '../../providers/constants';
import {
    CANT_CREATE_MARKET, ERROR_AMOUNT_PERSON, ERROR_ARTISTIC_CUTLERY, ERROR_CANCEL, ERROR_CODE_GEOPAY, ERROR_CUTLERY, ERROR_DATABASE, ERROR_ENTER_ICG, ERROR_ENTER_ID_DELISOFT, ERROR_ENTER_ID_SOFTRESTAURANT, ERROR_IMAGES, ERROR_INVAID_NEIGHBORHOOD, ERROR_INVALID_CITY, ERROR_INVALID_LOCALITY, ERROR_INVALID_PHONE, ERROR_INVALID_SERVICES, ERROR_INVALID_SPECIALITY, ERROR_MARGIN_OPEN_TABLE, ERROR_MIN_TIME_TA, ERROR_NUMBER_CUTLERY, ERROR_OPEN_DAY, ERROR_PAYMENT_SUPPLIER, ERROR_PERMISSION_CANCEL_PREORDER,
    ERROR_PRICE_ARTISTIC_CUTLERY,
    ERROR_PRICE_CUTLERY,
    ERROR_PRICE_PERSON,
    ERROR_PRINTING_NUMBER,
    ERROR_PUBLIC,
    ERROR_QUANTITY_DAY_CUTLERY,
    ERROR_QUANTITY_PERSON_CUTLERY,
    ERROR_SPECIFY_PAYMENT_SUPPLIER,
    ERROR_UPDATE_RESTO,
    ERROR_USER_LEES_TO_ZERO,
    ERROR_USER_TABLE_OPENING,
    ERROR_ZERO_DAY_CUTLERY,
    INVALID_ADDRESS,
    INVALID_DESCRIPTION,
    INVALID_INPUT,
    INVALID_NAME
} from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { BUTTON_ACCEPT, BUTTON_CANCEL, BUTTON_CHANGE, CHANGE_RESTO_TABLE, DATA_BASE_TITLE, ENTER_PASSWORD, GENERATING, NONE, QUESTION_CHANGE_RESTO, RESTO_HOURS, SOLUTION_DAY_CUTLERY, SOLUTION_ZERO_DAY_CUTLERY, SUCCESS_CHANGES, TITLE_ALERT, TITLE_ERROR, UPDATE_RESTO } from '../../providers/message';
import { OrderProvider } from '../../providers/order/order';
import { ADMIN_PAGES } from '../../providers/pages';
import { ParserProvider } from '../../providers/parser/parser';
import { SettingProvider } from '../../providers/setting/setting';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { paymentType, StoreIntegration } from './../../app/enums';
declare var google: any;

@IonicPage()
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  @ViewChild(MultiFileUploadComponent) fileField: MultiFileUploadComponent;
  get storeIntegration() {
      return StoreIntegration;
  }
  readonly DEFAULT_ITEM_THUMB = DEFAULT_ITEM_THUMB;
  jsonData: any;
  restaurant: Store;
  isSuper: boolean;
  notificationChange: boolean;
  settingsForm: FormGroup;
  comPer: any;
  disableBookings: boolean;
  textMood: string = '';
  textServices: string = '';
  uploadForm: FormGroup;
  store: Store;
  localLogo: string;
  localPhoto: string;
  servicesProvided: string[];
  moodInPlace: string[];
  publicInPlace: string[];
  public uploader: FileUploader = new FileUploader({
      isHTML5: true,
  });
  cities: any;
  neighborhood: Neighbourhoods;
  neighborhoods: Neighbourhoods[];
  citiesArray = [];
  intervalsArray: any;
  sundayArrayPosition: number = 6;
  markets: Array<Market>;
  customYearValues: Array<number>;
  credentials: any;
  localitiesArray: Locality[];
  prevStore: Store;
  disabledButton: boolean = false;
  constructor(
      public nav: NavController,
      public storeProvider: StoreProvider,
      public userProvider: UserProvider,
      public formBuilder: FormBuilder,
      public modalController: ModalController,
      public http: HttpClient,
      public settingProvider: SettingProvider,
      public bookingProvider: BookingProvider,
      public settingsProvider: SettingProvider,
      public commonCodeProvider: CommonCodeProvider,
      public loadingProvider: LoadingProvider,
      public logProvider: LogProvider,
      public events: Events,
      public modalCtrl: ModalController,
      public generalProvider: GeneralProvider,
      public orderProvider: OrderProvider,
      public auditProider: AuditProvider,
      public itemProvider: ItemProvider,
      public parserProvider: ParserProvider
  ) {
      this.settingProvider.getServicesProvided().subscribe((ser) => {
          this.servicesProvided = ser.Options;
      });
      this.settingProvider.getMoodInPlace().subscribe((mood) => {
          this.moodInPlace = mood.Options;
      });
      this.settingProvider.getPublicInPlace().subscribe((publ) => {
          this.publicInPlace = publ.Options;
      });
      userProvider.authenticated.subscribe((user) => {
          this.isSuper = user.isSuperUser;
      });
      events.subscribe('restostatus', (restostatus) => {
          if (restostatus == false) {
              this.userProvider.logout();
              Swal({
                  type: 'info',
                  title: DATA_BASE_TITLE,
                  html: `${ERROR_DATABASE}
              <br>
              <br>
              <div class="swalButtonContainer">
              <button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed"> 
              ${BUTTON_ACCEPT}
              </button>`,
                  showCancelButton: false,
                  showConfirmButton: false,
              });
              let btn3 = document.getElementById('btnGiveOptionsAccept');
              btn3.addEventListener('click', () => {
                  Swal.close();
              });
          }
      });
      this.restaurant = storeProvider.getCurrent();
      if (this.restaurant.moodInPlace) {
          this.textMood = this.restaurant.moodInPlace.toString();
      }
      if (this.restaurant.services) {
          this.textServices = this.restaurant.services.toString();
      }
      events.subscribe('StoreUpdated', (store) => {
          this.restaurant = store;
          if (this.localLogo == undefined) {
              this.localLogo = this.restaurant.logoImage;
          } else {
              this.restaurant.logoImage = this.localLogo;
          }
          if (this.localPhoto == undefined) {
              this.localPhoto = this.restaurant.photo;
          } else {
              this.restaurant.photo = this.localPhoto;
          }
      });
      if (this.restaurant.allowPrinting == false) {
          this.restaurant.printHostNumber = 0;
      }
      if (!this.restaurant.allowNotifications) {
          this.restaurant.allowNotifications = false;
      }
      if (this.restaurant.stay == null || this.restaurant.stay == undefined) {
          this.restaurant.stay = this.settingProvider.getConstantDefaultStay();
      }
      this.notificationChange = this.restaurant.allowNotifications;
      this.settingsForm = formBuilder.group({
          city: new FormControl(
              this.restaurant.city,
              Validators.compose([Validators.required])
          ),
          name: new FormControl(
              this.restaurant.name,
              Validators.compose([Validators.required, this.emptyValidator()])
          ),
          address: new FormControl(
              this.restaurant.address,
              Validators.compose([Validators.required, this.emptyValidator()])
          ),
          speciality: new FormControl(
              this.restaurant.speciality,
              Validators.compose([Validators.required, this.emptyValidator()])
          ),
          description: new FormControl(
              this.restaurant.description,
              Validators.compose([Validators.required, this.emptyValidator()])
          ),
          neighborhood: new FormControl(
              this.restaurant.neighborhood,
              Validators.compose([Validators.required, this.emptyValidator()])
          ),
          phone: new FormControl(
              this.restaurant.phone,
              Validators.compose([Validators.required, this.numberValidator()])
          ),
          moodInPlace: new FormControl(this.moodInPlace),
          costPerPerson: new FormControl(
              this.restaurant.costPerPerson,
              Validators.compose([
                  this.numberValidator(),
                  Validators.min(MIN_COST_PER_PERSON),
              ])
          ),
          openTableMargin: new FormControl(
              this.restaurant.openTableMargin,
              Validators.compose([this.numberValidator()])
          ),
          bookingGuestQty: new FormControl(
              this.restaurant.bookingGuestQty,
              Validators.compose([this.numberValidator()])
          ),
          takeAwayMargin: new FormControl(this.restaurant.takeAwayMargin),
          takeAwayBeforeClose: new FormControl(this.restaurant.takeAwayBeforeClose),
          cutlery: new FormControl(this.restaurant.cutlery),
          artisticCutleryFlag: new FormControl(this.restaurant.artisticCutleryFlag),
          softwareIntegration: new FormControl(this.restaurant.softName),
          softId: new FormControl(this.restaurant.softId),
          softCutleryId: new FormControl(this.restaurant.softCutleryId),
          softFeeId: new FormControl(this.restaurant.softFeeId),
          paymentProvider: new FormControl(this.restaurant.paymentProvider),
          merchantId: new FormControl(this.restaurant.merchantId),
          priceBooking: new FormControl(this.restaurant.notShowPriceBooking),
          availableCredits: new FormControl(this.restaurant.availableCredits),
          isResto: new FormControl(this.restaurant.isResto),
          acceptsTips: new FormControl(this.restaurant.acceptsTips),
          isMarket: new FormControl(this.restaurant.isMarket),
          marketTableNum: new FormControl(
              this.restaurant.marketAskTableNumber ? true : false
          ),
          isCeliac: new FormControl(this.restaurant.isCeliac),
          isTakeAway: new FormControl(this.restaurant.isTakeAway),
          autoTakeAway: new FormControl(this.restaurant.autoTakeAway),
          services: new FormControl(this.servicesProvided),
          isDiabetic: new FormControl(this.restaurant.isDiabetic),
          isHyperTense: new FormControl(this.restaurant.isHyperTense),
          publicInPlace: new FormControl(
              this.publicInPlace,
              Validators.compose([Validators.required])
          ),
          allowNotifications: new FormControl(this.restaurant.allowNotifications),
          allowBookings: new FormControl(
              this.restaurant.disableBookings == false ? true : false
          ),
          allowPrinting: new FormControl(this.restaurant.allowPrinting),
          collapseCategories: new FormControl(
              this.restaurant.collapseCategories != null &&
              this.restaurant.collapseCategories != undefined ?
              this.restaurant.collapseCategories :
              true
          ),
          printHostNumber: new FormControl(
              this.restaurant.printHostNumber,
              Validators.compose([Validators.pattern('^[0-9]*$')])
          ),
          maxUsQty: new FormControl(this.restaurant.maxUsQty),
          IMMAuthorizationDate: new FormControl(
              moment(this.restaurant.IMMAuthorization).format('YYYY/MM/DD')
          ),
          class: new FormControl(this.restaurant.class),
          locality: new FormControl(
              this.restaurant.locality,
              Validators.compose([Validators.required])
          ),
          //Delisoft1 Credentials
          ds1_idComercio: new FormControl(
              this.restaurant.credentials ?
              this.restaurant.credentials.idComercio :
              ''
          ),
          ds1_claveComercio: new FormControl(
              this.restaurant.credentials ?
              this.restaurant.credentials.claveComercio :
              ''
          ),
          ds1_idApp: new FormControl(
              this.restaurant.credentials ? this.restaurant.credentials.idApp : ''
          ),
          ds1_claveApp: new FormControl(
              this.restaurant.credentials ? this.restaurant.credentials.claveApp : ''
          ),
      });
      this.storeProvider.marketSubject.subscribe((res) => {
          this.markets = res;
      });
      this.prevStore = this.commonCodeProvider.cloneObject(this.restaurant);
      this.toggleCutlery();
      this.toggleArtisticCutlery();
      this.initializeYears();
      this.getLocalities();
      this.getCities();
      this.getNeighbourhoods();
  }
  ionViewWillEnter() {
      if (this.restaurant.stay == null || this.restaurant.stay == undefined) {
          this.restaurant.stay = 15;
      }
  }
  cutleryPriceValidator(): ValidatorFn {
      let pattern: RegExp = /^[0-9]+$/;
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          return pattern.test(control.value) && parseFloat(control.value)>0 ?
              null : {
                  invalid: INVALID_INPUT
              };
      };
  }
  toggleCutlery() {
      let cutlery: boolean = this.settingsForm.controls.cutlery.value;
      if (cutlery) {
          this.settingsForm.removeControl('cutleryPrice');
          this.settingsForm.addControl(
              'cutleryPrice',
              new FormControl(
                  this.restaurant.culteryPrice,
                  Validators.compose([
                      Validators.required,
                      this.numberValidator(),
                      this.cutleryPriceValidator(),
                  ])
              )
          );
      } else {
          this.settingsForm.removeControl('cutleryPrice');
          this.settingsForm.addControl(
              'cutleryPrice',
              new FormControl(this.restaurant.culteryPrice)
          );
      }
  }
  toggleArtisticCutlery() {
      let artisticCutlery: boolean =
          this.settingsForm.controls.artisticCutleryFlag.value;
      if (artisticCutlery) {
          this.settingsForm.removeControl('artisticCutlery');
          this.settingsForm.addControl(
              'artisticCutlery',
              new FormControl(
                  this.restaurant.artisticCutlery,
                  Validators.compose([
                      Validators.required,
                      this.numberValidator(),
                      this.cutleryPriceValidator(),
                  ])
              )
          );
      } else {
          this.settingsForm.removeControl('artisticCutlery');
          this.settingsForm.addControl(
              'artisticCutlery',
              new FormControl(this.restaurant.artisticCutlery)
          );
      }
  }
  resetPassword() {
      this.nav.push(ADMIN_PAGES.RESET_PASSWORD_PAGE);
  }
  onlyLetters(): ValidatorFn {
      //Validates input has letters
      let pattern: RegExp = /^[a-zA-Z]+$/;
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          return pattern.test(control.value) ? null : {
              invalid: INVALID_INPUT
          };
      };
  }
  getNeighbourhoods() {
      if (this.restaurant.locality) {
          this.neighborhoods = this.restaurant.locality.cities[0].neighborhoods;
          this.neighborhoods.sort(function(a, b) {
              if (a.name>b.name) {
                  return 1;
              }
              if (a.name<b.name) {
                  return -1;
              }
              return 0;
          });
      }
  }
  getLocalities() {
      this.storeProvider.getLocalities().then((localities: any) => {
          this.localitiesArray = localities;
      });
  }
  getCities() {
      if (this.restaurant.locality)
          this.citiesArray = this.restaurant.locality.cities;
  }
  emptyValidator(): ValidatorFn {
      //Validates input has letters
      let pattern: RegExp = /[a-zA-Z]+/;
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          return pattern.test(control.value) ? null : {
              invalid: INVALID_INPUT
          };
      };
  }
  numberValidator(): ValidatorFn {
      //Validates input is only numbers
      let pattern: RegExp = /^[0-9]+$/;
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          return !control.value || pattern.test(control.value) ?
              null : {
                  invalid: INVALID_INPUT
              };
      };
  }
  timeValidator() {
      //Validates time format hh:mm
      // if(this.restaurant.open || this.restaurant.closes){
      let pattern: RegExp = /^(0[0-9]|1[0-9]|2[0-3]|[0-9]):[0-5][0-9]$/;
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          return pattern.test(control.value) ? null : {
              invalid: INVALID_INPUT
          };
      };
      // }
  }
  localityChange() {
      this.getCities();
  }
  cityChange() {
      this.getNeighbourhoods();
  }
  validateForm() {
      let controls = this.settingsForm.controls;
      if (this.restaurant.softName == this.storeIntegration.DELISOFT_1) {
          if (
              !controls.ds1_idComercio.value ||
              !this.restaurant.ds1_idComercio ||
              this.restaurant.ds1_idComercio == ''
          )
              throw ERROR_ENTER_ID_DELISOFT;
      } else if (this.restaurant.softName == this.storeIntegration.SOFTRESTORAN) {
          if (!this.restaurant.softId || this.restaurant.softId == '')
              throw ERROR_ENTER_ID_SOFTRESTAURANT;
      }
      else if (this.restaurant.softName == this.storeIntegration.ICG) {
        if (!this.restaurant.softId || this.restaurant.softId == '')
          throw ERROR_ENTER_ICG;
      }
      if (controls.isTakeAway.value && !controls.takeAwayMargin.value)
          throw ERROR_MIN_TIME_TA;
      if (
          controls.isResto.value &&
          (!controls.openTableMargin.value || controls.openTableMargin.value == 0)
      )
      if (controls.isResto.value && !controls.costPerPerson.value)
          throw ERROR_AMOUNT_PERSON;
      if (
          controls.isResto.value &&
          controls.cutlery.value &&
          !controls.cutleryPrice.value
      )
          throw ERROR_PRICE_CUTLERY;
      if (
          controls.isResto.value &&
          controls.artisticCutleryFlag.value &&
          !controls.artisticCutlery.value
      )
          throw ERROR_PRICE_ARTISTIC_CUTLERY;
      if (controls.isResto.value && controls.allowBookings.value) {
          if (!controls.maxUsQty.value)
              throw ERROR_USER_TABLE_OPENING;
          else if (controls.maxUsQty.value<1)
              throw ERROR_USER_LEES_TO_ZERO;
          else if (
              controls.bookingGuestQty.valid &&
              controls.bookingGuestQty.value != 0 &&
              Number(controls.bookingGuestQty.value)<controls.maxUsQty.value
          )
              throw ERROR_QUANTITY_PERSON_CUTLERY;
      }
      if (!controls.paymentProvider.value) {
          if (this.isSuper) throw ERROR_SPECIFY_PAYMENT_SUPPLIER;
          else
              throw ERROR_PAYMENT_SUPPLIER;
      } else if (
          controls.paymentProvider.value == paymentType.GEO_PAY &&
          !controls.merchantId.value
      ) {
          throw ERROR_CODE_GEOPAY;
      }
      if (this.settingsForm.valid) {
          this.restaurant.name = controls.name.value;
          this.restaurant.phone = controls.phone.value;
          if (controls.paymentProvider.value) {
              this.restaurant.paymentProvider = controls.paymentProvider.value;
          }
          if (controls.merchantId.value) {
              this.restaurant.merchantId = controls.merchantId.value;
          }
          if (controls.softwareIntegration.value != '') {
              this.restaurant.softName = controls.softwareIntegration.value;
              if (controls.softwareIntegration.value == NONE) {
                  this.restaurant.softIntegrated = false;
              } else {
                  this.restaurant.softIntegrated = true;
              }
          } else {
              this.restaurant.softName = NONE;
              this.restaurant.softIntegrated = false;
          }
          this.restaurant.isResto = controls.isResto.value;
          this.restaurant.marketAskTableNumber = controls.marketTableNum.value;
          this.restaurant.disableBookings = !controls.allowBookings.value;
          if (!this.restaurant.disableBookings) {
              this.restaurant.bookingGuestQty = controls.bookingGuestQty.value;
              this.restaurant.maxUsQty = controls.maxUsQty.value;
          } else {
              this.restaurant.bookingGuestQty = null;
          }
          if (this.restaurant.isResto) {
              this.restaurant.cutlery = controls.cutlery.value;
              this.restaurant.culteryPrice = controls.cutleryPrice.value;
              this.restaurant.artisticCutleryFlag =
                  controls.artisticCutleryFlag.value;
              this.restaurant.artisticCutlery = controls.artisticCutlery.value;
              this.restaurant.costPerPerson = controls.costPerPerson.value;
              this.restaurant.openTableMargin = controls.openTableMargin.value;
              this.restaurant.notShowPriceBooking = controls.priceBooking.value;
          } else {
              this.restaurant.cutlery = null;
              this.restaurant.culteryPrice = null;
              this.restaurant.costPerPerson = null;
              this.restaurant.openTableMargin = null;
              this.restaurant.bookingGuestQty = null;
          }
          this.restaurant.isTakeAway = controls.isTakeAway.value;
          if (this.restaurant.isTakeAway) {
              this.restaurant.takeAwayMargin = controls.takeAwayMargin.value;
              this.restaurant.takeAwayBeforeClose =
                  controls.takeAwayBeforeClose.value;
              this.restaurant.costPerPerson = controls.costPerPerson.value;
          } else {
              this.restaurant.takeAwayMargin = null;
              this.restaurant.takeAwayBeforeClose = null;
          }
          this.restaurant.collapseCategories = controls.collapseCategories.value;
          this.restaurant.address = controls.address.value;
          this.restaurant.isCeliac = controls.isCeliac.value;
          this.restaurant.isDiabetic = controls.isDiabetic.value;
          this.restaurant.speciality = controls.speciality.value;
          this.restaurant.description = controls.description.value;
          this.restaurant.moodInPlace = controls.moodInPlace.value;
          this.restaurant.isHyperTense = controls.isHyperTense.value;
          this.restaurant.neighborhood = controls.neighborhood.value;
          this.restaurant.city = controls.city.value;
          this.restaurant.locality = controls.locality.value;
          this.restaurant.publicInPlace = controls.publicInPlace.value;
          this.restaurant.allowNotifications = controls.allowNotifications.value;
          this.restaurant.allowPrinting = controls.allowPrinting.value;
          this.restaurant.services = controls.services.value;
          this.restaurant.printHostNumber = controls.printHostNumber.value;
          this.restaurant.softId = controls.softId.value;
          this.restaurant.softCutleryId = controls.softCutleryId.value;
          this.restaurant.softFeeId = controls.softFeeId.value;
          this.restaurant.autoTakeAway = controls.autoTakeAway.value;
      } else if (!controls.name.valid) throw INVALID_NAME;
      else if (!controls.address.valid) throw INVALID_ADDRESS;
      else if (!controls.neighborhood.valid) throw ERROR_INVAID_NEIGHBORHOOD;
      else if (!controls.city.valid) throw ERROR_INVALID_CITY;
      else if (!controls.locality.valid) throw ERROR_INVALID_LOCALITY;
      else if (!controls.phone.valid) throw ERROR_INVALID_PHONE;
      else if (!controls.speciality.valid) throw ERROR_INVALID_SPECIALITY;
      else if (!controls.costPerPerson.valid)
          throw (ERROR_PRICE_PERSON + MIN_COST_PER_PERSON);
      else if (!controls.bookingGuestQty.valid)
          throw ERROR_NUMBER_CUTLERY;
      else if (!controls.description.valid) throw INVALID_DESCRIPTION;
      else if (!controls.cutleryPrice.valid)
          throw ERROR_CUTLERY;
      else if (!controls.artisticCutlery.valid)
          throw ERROR_ARTISTIC_CUTLERY;
      else if (!controls.publicInPlace.valid)
          throw ERROR_PUBLIC;
      else if (!controls.openTableMargin.valid)
          throw ERROR_MARGIN_OPEN_TABLE;
      else if (!controls.services.valid) throw ERROR_INVALID_SERVICES;
      else if (!controls.printHostNumber.valid)
          throw ERROR_PRINTING_NUMBER;
      this.checkDays();
  }
  preview() {
      let resto = this.restaurant;
      let controls = this.settingsForm.controls;
      resto.isTakeAway = controls.isTakeAway.value;
      resto.disableBookings = !controls.allowBookings.value;
      resto.speciality = controls.speciality.value;
      resto.name = controls.name.value;
      resto.address = controls.address.value;
      resto.city = controls.city.value;
      const modal = this.modalController.create(
          ADMIN_PAGES.PREVIEW_RESTO_MODAL_PAGE, {
              resto: resto,
          }
      );
      return modal.present();
  }
  showResult(result) {
      this.restaurant.lat = result.geometry.location.lat();
      this.restaurant.long = result.geometry.location.lng();
  }
  save() {
      this.checkForUndefinedValues();
      try {
          this.validateForm();
          this.checkDays();
      } catch (error) {
          this.errorSwal(error);
          return;
      }
      try {
          let geocoder = new google.maps.Geocoder();
          let dirToQuery = this.restaurant.address.toLowerCase();
          if (this.restaurant.city) dirToQuery += ', ' + this.restaurant.city.name;
          else dirToQuery += ', ' + this.restaurant.city;
          if (geocoder) {
              let auxThis = this;
              geocoder.geocode({
                      address: dirToQuery,
                      componentRestrictions: {
                          country: 'UY',
                      },
                  },
                  function(result, status) {
                      if (status == 'OK') {
                          auxThis.restaurant.lat = result[0].geometry.location.lat();
                          auxThis.restaurant.long = result[0].geometry.location.lng();
                      }
                  }
              );
          }
      } catch (e) {
          const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.restaurant.id,
              page: 'SettingPage',
              function: 'save L466',
              module: 'adminApp',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.errorSwal(INVALID_ADDRESS);
          return;
      }
      let impactTimeTable = this.bookingProvider.checkChangesInSchedules(
          this.prevStore,
          this.restaurant
      );
      if (impactTimeTable) {
          Swal({
              type: 'info',
              title: TITLE_ALERT,
              html: `${CHANGE_RESTO_TABLE} 
                <br><br>
                <div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">
                ${BUTTON_CANCEL}
                </button>
                <button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton"> 
                ${BUTTON_CHANGE} 
                </button><br></div>`,
              showCancelButton: false,
              showConfirmButton: false,
          });
          let btn = document.getElementById('btnGiveOptionsOk');
          btn.addEventListener('click', () => {
              Swal.close();
              this.updateIntervalsAndCheckBookings();
          });
          let btn2 = document.getElementById('btnGiveOptionsCancel');
          btn2.addEventListener('click', () => {
              Swal.close();
          });
      } else {
          this.checkForUndefinedValues();
          this.loadingProvider.present(UPDATE_RESTO);
          this.setCredentials(this.restaurant);
          this.userProvider.updateAdminName(
              this.restaurant.id,
              this.restaurant.name
          );
          this.checkForUndefinedValues();
          this.disabledButton=true;

          if (this.restaurant.tables) {
            delete this.restaurant['tables'];
          }
          if (this.restaurant.storeFeedbacks) {
            delete this.restaurant['storeFeedbacks'];
          }
          if(this.restaurant.offerCupons){
            delete this.restaurant['offerCupons'];
          }

          this.storeProvider.update(this.restaurant).then(() => {
              this.storeProvider.setStoreEditing(this.restaurant.id, false);
              this.prevStore = this.commonCodeProvider.cloneObject(this.restaurant);
              Swal({
                  title: SUCCESS_CHANGES,
                  type: 'success',
                  timer: SWAL_TIMER,
                  showCloseButton: false,
                  showCancelButton: false,
                  showConfirmButton: false,
              });
              this.loadingProvider.dismiss();
              this.disabledButton=false;
              if (this.notificationChange != this.restaurant.allowNotifications) {
                  this.events.publish('notiAllowChange');
              }
          }).catch(()=>{
            this.storeProvider.setStoreEditing(this.restaurant.id, false);
            this.loadingProvider.dismiss();
              this.disabledButton=false;
            
          });
      }
  }
  updateIntervalsAndCheckBookings() {
      this.checkForUndefinedValues();
      this.loadingProvider.present(UPDATE_RESTO);
      let day;
      let tomorrowPos;
      this.intervalsArray = [];
      for (let i = 0; i<this.restaurant.daysSchedule.length; i++) {
          day = this.restaurant.daysSchedule[i];
          if (!this.intervalsArray[i] || !this.intervalsArray[i].day) {
              this.intervalsArray[i] = {
                  day: []
              };
          }
          let res: any = [];
          if (
              !this.restaurant.disableBookings &&
              day.open &&
              ((day.disableBookings != undefined &&
                      day.disableBookings != null &&
                      !day.disableBookings) ||
                  day.disableBookings == null ||
                  day.disableBookings == undefined)
          ) {
              res = this.bookingProvider.calculateIntervals(
                  this.restaurant,
                  day,
                  this.intervalsArray[i].day
              );
          }
          if (typeof res != 'string' && res.today) {
              tomorrowPos = this.commonCodeProvider.getTomorrow(i);
              if (res.tomorrow && res.tomorrow.length>0) {
                  if (
                      tomorrowPos == 0 &&
                      this.intervalsArray[tomorrowPos] &&
                      this.intervalsArray[tomorrowPos].day.length>0
                  ) {
                      this.intervalsArray[tomorrowPos] = {
                          day: this.commonCodeProvider.concatArray(
                              res.tomorrow,
                              this.intervalsArray[tomorrowPos].day
                          ),
                      };
                  } else {
                      this.intervalsArray[tomorrowPos] = {
                          day: res.tomorrow
                      };
                  }
              }
              this.intervalsArray[i] = {
                  day: Object.assign([], res.today)
              };
          }
      }
      try {
          this.userProvider.updateAdminName(this.restaurant.id, this.restaurant.name);
          this.disabledButton=true;

          if (this.restaurant.tables) {
            delete this.restaurant['tables'];
          }
          if (this.restaurant.storeFeedbacks) {
            delete this.restaurant['storeFeedbacks'];
          }
          if(this.restaurant.offerCupons){
            delete this.restaurant['offerCupons'];
          }

          this.storeProvider.update(this.restaurant).then(() => {
              let user = this.userProvider.getCurrentUser();
              this.auditProider.saveStoreRecord(this.prevStore, this.restaurant, user);
              this.bookingProvider
                  .updateIntervals(this.restaurant.id, this.intervalsArray)
                  .then(() => {
                      this.storeProvider.setStoreEditing(this.restaurant.id, false);
                      this.prevStore = this.commonCodeProvider.cloneObject(this.restaurant);
                      this.bookingProvider
                          .checkIfBookingsAreStillValid(
                              this.restaurant, {
                                  reason: RESTO_HOURS
                              },
                              this.userProvider.getCurrentUser()
                          )
                          .then(() => {
                              Swal({
                                  title: SUCCESS_CHANGES,
                                  type: 'success',
                                  timer: SWAL_TIMER,
                                  showCloseButton: false,
                                  showCancelButton: false,
                                  showConfirmButton: false,
                              });
                              this.loadingProvider.dismiss();
                              this.disabledButton=false;
                          })
                          .catch((err) => {
                              if (err.status == 500)
                                  this.commonCodeProvider.showErrorMsg(
                                      ERROR_PERMISSION_CANCEL_PREORDER
                                  );
                              this.loadingProvider.dismiss();
                          });
                  }).catch(()=>{
                    this.storeProvider.setStoreEditing(this.restaurant.id, false);
                  });
          }).catch(()=>{
            this.loadingProvider.dismiss();
            this.disabledButton=false;
            this.storeProvider.setStoreEditing(this.restaurant.id, false);
          });
      } catch (e) {
          const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.restaurant.id,
              page: 'SettingPage',
              function: 'save L466',
              module: 'adminApp',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.errorSwal(ERROR_UPDATE_RESTO + e + '  \n ' + JSON.stringify(this.restaurant));
          return;
      }
  }
  errorSwal(error) {
      Swal({
          type: 'error',
          title: TITLE_ERROR,
          html: `${error}
            <br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">
            ${BUTTON_ACCEPT}
            </button>`,
          showCancelButton: false,
          showConfirmButton: false,
      });
      let btn3 = document.getElementById('btnGiveOptionsAccept');
      btn3.addEventListener('click', () => {
          Swal.close();
      });
      return;
  }
  checkDays() {
      let controls = this.settingsForm.controls;
      if (!this.restaurant.daysSchedule) {
          throw ERROR_OPEN_DAY;
      }
      if (controls.isResto.value && controls.allowBookings.value) {
          for (let day of this.restaurant.daysSchedule) {
              if (
                  day.open &&
                  !controls.bookingGuestQty.value &&
                  !day.bookingGuestQty &&
                  !day.disableBookings
              ) {
                  throw (
                      ERROR_QUANTITY_DAY_CUTLERY +
                      day.name +
                      SOLUTION_DAY_CUTLERY
                  );
              }
              if (
                  day.open &&
                  day.bookingGuestQty &&
                  day.bookingGuestQty == 0 &&
                  !day.disableBookings
              ) {
                  throw (ERROR_ZERO_DAY_CUTLERY +
                      day.name + SOLUTION_ZERO_DAY_CUTLERY
                  );
              }
          }
          this.commonCodeProvider.validateBookingHours(this.restaurant);
      }
      this.commonCodeProvider.validateForm(this.restaurant);
  }
  // choose file for upload
  chooseFile() {
      document.getElementById('file').click();
  }
  chooseLogo() {
      document.getElementById('logoFile').click();
  }
  rest(prop: string) {
      return this.settingsForm.get(prop).value;
  }
  uploadLogo() {
      // Create a root reference
      let storageRef = firebase.storage().ref();
      //Validates extension
      let file: File = (<HTMLInputElement>document.getElementById('logoFile'))
          .files[0];
      let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!supported.some((t) => t == file.type.trim().toLowerCase())) {
          Swal({
              type: 'error',
              title: TITLE_ERROR,
              html: `${ERROR_IMAGES} <br>
          <br>
          <div class="swalButtonContainer">
          <button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">
          ${BUTTON_ACCEPT} 
          </button>`,
              showCancelButton: false,
              showConfirmButton: false,
          });
          let btn3 = document.getElementById('btnGiveOptionsAccept');
          btn3.addEventListener('click', () => {
              Swal.close();
          });
          return;
      }
      // This currently only grabs category 0, TODO refactor it to grab them all
      for (let selectedFile of [
              (<HTMLInputElement>document.getElementById('logoFile')).files[0],
          ]) {
          const filename = this.commonCodeProvider.cleanFileName(selectedFile.name);
          let path = '/images/' + new Date().getTime() + '-' + filename;
          let iRef = storageRef.child(path);
          iRef.put(selectedFile).then((snapshot) => {
              this.localLogo = snapshot.downloadURL;
              this.restaurant.logoImage = snapshot.downloadURL;
          });
      }
  }
  // upload thumb for category
  upload() {
      // Create a root reference
      let storageRef = firebase.storage().ref();
      //Validates extension
      let file: File = (<HTMLInputElement>document.getElementById('file'))
          .files[0];
      let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!supported.some((t) => t == file.type.trim().toLowerCase())) {
          Swal({
              type: 'error',
              title: TITLE_ERROR,
              html: `${ERROR_IMAGES} 
              <br>
              <br>
              <div class="swalButtonContainer">
              <button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">
              ${BUTTON_ACCEPT} 
              </button>`,
              showCancelButton: false,
              showConfirmButton: false,
          });
          let btn3 = document.getElementById('btnGiveOptionsAccept');
          btn3.addEventListener('click', () => {
              Swal.close();
          });
          return;
      }
      // This currently only grabs category 0, TODO refactor it to grab them all
      for (let selectedFile of [
              (<HTMLInputElement>document.getElementById('file')).files[0],
          ]) {
          const filename = this.commonCodeProvider.cleanFileName(selectedFile.name);
          let path = '/images/' + new Date().getTime() + '-' + filename;
          let iRef = storageRef.child(path);
          iRef.put(selectedFile).then((snapshot) => {
              this.localPhoto = snapshot.downloadURL;
              this.restaurant.photo = snapshot.downloadURL;
          });
      }
  }
  goto() {
      this.nav.push(ADMIN_PAGES.PHOTO_RESTO_UPLOAD_PAGE);
  }
  setMax(number) {
      if (number) {
          this.restaurant.openTableMargin = parseInt(number);
          if (this.restaurant.openTableMargin>120) {
              this.restaurant.openTableMargin = 120;
          }
      }
  }
  setMaxTa(number) {
      if (number) {
          this.restaurant.takeAwayMargin = parseInt(number);
          if (this.restaurant.takeAwayMargin>60) {
              this.restaurant.takeAwayMargin = 60;
          }
      }
  }
  setMaxTaBef(number) {
      if (number) {
          this.restaurant.takeAwayBeforeClose = parseInt(number);
          if (this.restaurant.takeAwayBeforeClose>60) {
              this.restaurant.takeAwayBeforeClose = 60;
          }
      }
  }
  decrement() {
      if (this.restaurant.stay>15) {
          this.restaurant.stay -= 15;
      }
  }
  increment() {
      if (this.restaurant.stay<180) {
          this.restaurant.stay += 15;
      }
  }
  informationBtn(title: string, info: string) {
      Swal({
          type: 'info',
          title: title,
          html: `${info}<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">
            ${BUTTON_ACCEPT}
            </button>`,
          showCancelButton: false,
          showConfirmButton: false,
      });
      let btn3 = document.getElementById('btnGiveOptionsAccept');
      btn3.addEventListener('click', () => {
          Swal.close();
      });
  }
  openBlacklistModal() {
      let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_BLACKLIST_PAGE);
      modal.present();
  }
  adjustTime(type) {
      try {
          const modal = this.modalController.create(ADMIN_PAGES.MODAL_TIME_PAGE, {
              resto: this.restaurant,
              type: Number(type),
          });
          modal.onDidDismiss((data) => {
              if (data) {
                  this.restaurant = data.resto;
              }
          });
          modal.present();
      } catch (err) {}
  }
  getMood() {
      this.restaurant.moodInPlace ?
          (this.textMood = this.restaurant.moodInPlace.toString()) :
          (this.textMood = '');
      return this.textMood;
  }
  getServices() {
      this.restaurant.services ?
          (this.textServices = this.restaurant.services.toString()) :
          (this.textServices = '');
      return this.textServices;
  }
  createDishes() {
      this.nav.push(ADMIN_PAGES.CATEGORIES_PAGE);
  }
  showQr() {
      if (this.restaurant.takeAwayQR) {
          this.modalController
              .create(ADMIN_PAGES.MODAL_VIEW_QR_PAGE, {
                  qr: this.restaurant.takeAwayQR,
              })
              .present();
      } else {
          this.storeProvider.generateTakeAwayQR().then(
              () => {
                  this.modalController
                      .create(ADMIN_PAGES.MODAL_VIEW_QR_PAGE, {
                          qr: this.storeProvider.getCurrent().takeAwayQR,
                      })
                      .present();
              },
              () => {
                  this.errorSwal(CANT_CREATE_MARKET);
              }
          );
      }
  }
  showMarketQr() {
      if (this.restaurant.isMarket) {
          let market = (this.restaurant.market = this.markets.find((mark) => {
              return this.restaurant.market.id == mark.id;
          }));
          this.modalController
              .create(ADMIN_PAGES.MODAL_VIEW_QR_PAGE, {
                  qr: market.marketQRCode,
                  market: true,
              })
              .present();
      }
  }
  openCloseResto() {
      this.checkForUndefinedValues();
      this.restaurant.availability = !this.restaurant.availability;
      let impactTimeTable = this.bookingProvider.checkChangesInSchedules(
          this.prevStore,
          this.restaurant
      );
      let closeResto = this.bookingProvider.isRestoClosed(
          this.prevStore,
          this.restaurant
      );
      if (
          !this.settingsForm.controls.locality.value ||
          this.settingsForm.controls.locality.value == ''
      )
          this.restaurant.locality = null;
      if (closeResto) {
          let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_REASONS_PAGE, {
              source: 'calendar',
          });
          modal.onDidDismiss(async (reasons) => {
              if (reasons && reasons != '') {
                  if (impactTimeTable) {
                      this.updateIntervalsAndCheckBookings();
                  } else {
                      this.checkForUndefinedValues();
                      this.loadingProvider.present(UPDATE_RESTO);
                      try {
                          if (this.userProvider.getCurrentUser().isSuperUser)
                              await this.checkPassword();
                          this.userProvider.updateAdminName(
                              this.restaurant.id,
                              this.restaurant.name
                          );
                          this.disabledButton=true;

                          if (this.restaurant.tables) {
                            delete this.restaurant['tables'];
                          }
                          if (this.restaurant.storeFeedbacks) {
                            delete this.restaurant['storeFeedbacks'];
                          }
                          if(this.restaurant.offerCupons){
                            delete this.restaurant['offerCupons'];
                          }
                          
                          this.storeProvider.update(this.restaurant).then(
                              () => {
                                  let user = this.userProvider.getCurrentUser();
                                  this.auditProider.saveStoreRecord(
                                      this.prevStore,
                                      this.restaurant,
                                      user
                                  );
                                  this.storeProvider.setStoreEditing(this.restaurant.id, false);
                                  this.prevStore = this.commonCodeProvider.deepCopy(
                                      this.restaurant
                                  );
                                  this.bookingProvider
                                      .checkIfBookingsAreStillValid(
                                          this.restaurant,
                                          reasons,
                                          this.userProvider.getCurrentUser()
                                      )
                                      .then(() => {
                                          Swal({
                                              title: SUCCESS_CHANGES,
                                              type: 'success',
                                              timer: SWAL_TIMER,
                                              showCloseButton: false,
                                              showCancelButton: false,
                                              showConfirmButton: false,
                                          });
                                          this.loadingProvider.dismiss();
                                          this.disabledButton=false;
                                      })
                                      .catch((err) => {
                                          if (err.status == 500)
                                              this.errorSwal(ERROR_PERMISSION_CANCEL_PREORDER);
                                          this.loadingProvider.dismiss();
                                      });
                              },
                              (err) => {
                                this.storeProvider.setStoreEditing(this.restaurant.id, false);
                                this.loadingProvider.dismiss();
                                this.disabledButton=false;
                              }
                          );
                      } catch (error) {

                        this.storeProvider.setStoreEditing(this.restaurant.id, false);
                        
                          if (error != CANCEL_ERROR_TYPE) {
                              this.loadingProvider.dismiss();
                              this.restaurant.availability = !this.restaurant.availability;
                              this.commonCodeProvider.showErrorMsg(error);
                          } else {
                              this.restaurant.availability = !this.restaurant.availability;
                              this.loadingProvider.dismiss();
                          }
                      }
                  }
                  Swal.close();
              } else {
                  this.restaurant.availability = !this.restaurant.availability;
              }
          });
          modal.present();
      } else {
          this.updateIntervalsAndCheckBookings();
      }
  }
  async checkPassword() {
      const res = await Swal({
          title: ENTER_PASSWORD,
          input: 'password',
          showCancelButton: true,
          cancelButtonText: BUTTON_CANCEL,
          heightAuto: false,
      });
      if (!res.dismiss) {
          if (!res.value) throw ENTER_PASSWORD;
          return await this.settingsProvider.checkPassword(
              res.value,
              'discountCreation'
          );
      } else throw ERROR_CANCEL;
  }
  private initializeYears() {
      this.customYearValues = new Array<number>();
      for (let i = 0; i<30; i++) {
          this.customYearValues.push(moment().add(i, 'years').year());
      }
  }
  verifyChanges() {
      return (
          this.restaurant.IMMAuthorization == this.prevStore.IMMAuthorization &&
          this.restaurant.address == this.prevStore.address &&
          this.restaurant.allowNotifications == this.prevStore.allowNotifications &&
          this.restaurant.allowPrinting == this.prevStore.allowPrinting &&
          this.restaurant.bookingGuestQty == this.prevStore.bookingGuestQty &&
          this.restaurant.class == this.prevStore.class &&
          this.arraysAreEqual(
              this.restaurant.speciality,
              this.prevStore.speciality
          ) &&
          this.restaurant.description == this.prevStore.description &&
          this.arraysAreEqual(
              this.restaurant.neighborhood,
              this.prevStore.neighborhood
          ) &&
          this.restaurant.phone == this.prevStore.phone &&
          this.restaurant.costPerPerson == this.prevStore.costPerPerson &&
          this.restaurant.openTableMargin == this.prevStore.openTableMargin &&
          this.restaurant.takeAwayMargin == this.prevStore.takeAwayMargin &&
          this.restaurant.takeAwayBeforeClose ==
          this.prevStore.takeAwayBeforeClose &&
          this.restaurant.cutlery == this.prevStore.cutlery &&
          this.restaurant.softName == this.prevStore.softName &&
          this.restaurant.softId == this.prevStore.softId &&
          this.restaurant.softCutleryId == this.prevStore.softCutleryId &&
          this.restaurant.softFeeId == this.prevStore.softFeeId &&
          this.restaurant.paymentProvider == this.prevStore.paymentProvider &&
          this.restaurant.merchantId == this.prevStore.merchantId &&
          this.restaurant.isResto == this.prevStore.isResto &&
          this.restaurant.marketAskTableNumber ==
          this.prevStore.marketAskTableNumber &&
          this.restaurant.isCeliac == this.prevStore.isCeliac &&
          this.restaurant.isTakeAway == this.prevStore.isTakeAway &&
          this.restaurant.isDiabetic == this.prevStore.isDiabetic &&
          this.restaurant.isHyperTense == this.prevStore.isHyperTense &&
          !this.settingsForm.controls.allowBookings.value ==
          this.prevStore.disableBookings &&
          this.restaurant.printHostNumber == this.prevStore.printHostNumber &&
          this.restaurant.maxUsQty == this.prevStore.maxUsQty &&
          this.restaurant.name == this.prevStore.name &&
          this.restaurant.cutlery == this.prevStore.cutlery &&
          this.restaurant.culteryPrice == this.prevStore.culteryPrice &&
          this.restaurant.artisticCutleryFlag ==
          this.prevStore.artisticCutleryFlag &&
          this.restaurant.collapseCategories == this.prevStore.collapseCategories &&
          this.prevStore.artisticCutlery &&
          this.restaurant.artisticCutlery == this.prevStore.artisticCutlery &&
          ((!this.prevStore.locality && !this.restaurant.locality) ||
              (this.prevStore.locality &&
                  this.restaurant.locality &&
                  this.prevStore.locality.id == this.restaurant.locality.id)) &&
          ((!this.prevStore.city && !this.restaurant.city) ||
              (this.prevStore.city &&
                  this.restaurant.city &&
                  this.prevStore.city.id == this.restaurant.city.id)) &&
          ((!this.prevStore.neighborhood && !this.restaurant.neighborhood) ||
              (this.prevStore.neighborhood &&
                  this.restaurant.neighborhood &&
                  this.prevStore.neighborhood.id == this.restaurant.neighborhood.id)) &&
          this.restaurant.notShowPriceBooking ==
          this.prevStore.notShowPriceBooking &&
          this.prevStore.stay == this.restaurant.stay &&
          this.prevStore.publicInPlace == this.restaurant.publicInPlace &&
          this.arraysAreEqual(
              this.prevStore.moodInPlace,
              this.restaurant.moodInPlace
          ) &&
          this.arraysAreEqual(this.prevStore.services, this.restaurant.services) &&
          JSON.stringify(this.prevStore.daysSchedule) ==
          JSON.stringify(this.restaurant.daysSchedule) &&
          this.restaurant.autoTakeAway == this.prevStore.autoTakeAway
      );
  }
  arraysAreEqual(a, b) {
      if (a === b) return true;
      if (a == null || b == null) return false;
      if (a.length !== b.length) return false;
      for (var i = 0; i<a.length; ++i) {
          if (a[i] !== b[i]) return false;
      }
      return true;
  }
  async ionViewCanLeave() {
      let leave = true;
      if (!this.verifyChanges()) {
          leave = await this.pageLeaveSwal();
      }
      return leave;
  }
  pageLeaveSwal(): Promise<boolean>{
      return new Promise((resolve) => {
          Swal({
              title: TITLE_ALERT,
              html: `${QUESTION_CHANGE_RESTO}
                <br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">
               ${BUTTON_ACCEPT} 
                </button>
                <br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">
                ${BUTTON_CANCEL}
                </button>`,
              showConfirmButton: false,
              allowOutsideClick: false,
              allowEnterKey: false,
              allowEscapeKey: false,
          });
          let btn = document.getElementById('btnGiveOptionsAccept');
          btn.addEventListener('click', () => {
              Swal.close();
              resolve(true);
          });
          let btn2 = document.getElementById('btnGiveOptionsCancel');
          btn2.addEventListener('click', () => {
              Swal.close();
              resolve(false);
          });

          this.storeProvider.setStoreEditing(this.restaurant.id, false);
      });
  }
  openCalendar() {
      let modal = this.modalController.create(ADMIN_PAGES.MODAL_CALENDAR_PAGE);
      modal.present();
      modal.onDidDismiss(() => {});
  }
  setCredentials(store: Store): void {
      if (
          this.settingsForm.controls.softwareIntegration.value ==
          StoreIntegration.DELISOFT_1
      ) {
          return this.setDelisoftCredentials(store);
      }
  }
  checkForUndefinedValues() {
      if (this.restaurant.maxUsQty == undefined) this.restaurant.maxUsQty = 0;
      if (this.restaurant.notShowPriceBooking == undefined) this.restaurant.notShowPriceBooking = false;
      if (this.restaurant.isHyperTense == undefined) this.restaurant.isHyperTense = false;
      if (this.restaurant.isCeliac == undefined) this.restaurant.isCeliac = false;
      if (this.restaurant.isMarket == undefined) this.restaurant.isMarket = false;
      if (this.restaurant.isDiabetic == undefined) this.restaurant.isDiabetic = false;
      if (this.restaurant.culteryPrice == undefined) this.restaurant.culteryPrice = 0;
      if (this.restaurant.class == undefined) this.restaurant.class = "A";
      if (this.restaurant.allowNotifications == undefined) this.restaurant.allowNotifications = false;
      if (this.restaurant.autoTakeAway == undefined) this.restaurant.autoTakeAway = false;
      if (this.restaurant.softName == undefined) this.restaurant.softName = NONE;
      if (this.restaurant.artisticCutlery == undefined) this.restaurant.artisticCutlery = 0;
      if (this.restaurant.cutlery == undefined) this.restaurant.cutlery = false;
      if (this.restaurant.marketAskTableNumber == undefined) this.restaurant.marketAskTableNumber = false;
      if (this.restaurant.artisticCutleryFlag == undefined) this.restaurant.artisticCutleryFlag = false;
      if (this.restaurant.availableCredits == undefined) this.restaurant.availableCredits = false;
      if (this.restaurant.open24Hours == undefined) this.restaurant.open24Hours = false;
      if (this.restaurant.ds1_claveApp == undefined) this.restaurant.ds1_claveApp = DS1_APP_KEY;
      if (this.restaurant.ds1_idApp == undefined) this.restaurant.ds1_idApp = DS1_APP_NAME;
      if (this.restaurant.ds1_claveComercio == undefined) this.restaurant.ds1_claveComercio = "";
      if (this.restaurant.ds1_idComercio == undefined) this.restaurant.ds1_idComercio = "";
      if (this.restaurant.automaticTableAssignment == undefined) this.restaurant.automaticTableAssignment = false;
      if (this.restaurant.collapseCategories == undefined) this.restaurant.collapseCategories = true;
      if (this.restaurant.locality == undefined) this.restaurant.locality = null;
      if (this.restaurant.credentials == undefined) this.restaurant.credentials = false;
      if (this.restaurant.notShowPriceBooking == undefined) this.restaurant.notShowPriceBooking = false;
      if (this.restaurant.class == undefined) this.restaurant.class = "D";
      if (this.restaurant.IMMAuthorization == undefined) this.restaurant.IMMAuthorization = "";
      if (this.restaurant.takeAwayCode == undefined) this.restaurant.takeAwayCode = "";
      if (this.restaurant.takeAwayQR == undefined) this.restaurant.takeAwayQR = "";
      if (this.restaurant.acceptsTips == undefined) this.restaurant.acceptsTips = false;
      if (this.restaurant.stay == undefined) this.restaurant.stay = 60;
      if (this.restaurant.merchantId == undefined) this.restaurant.merchantId = "";
      if (this.restaurant.speciality == undefined) this.restaurant.speciality = "";
      if (this.restaurant.takeAwayBeforeClose == undefined) this.restaurant.takeAwayBeforeClose = 15;
      if (this.restaurant.takeAwayMargin == undefined) this.restaurant.takeAwayMargin = 30;
      if (this.restaurant.cutlery == undefined) this.restaurant.cutlery = false;
      if (this.restaurant.culteryPrice == undefined) this.restaurant.culteryPrice = 100;
      if (this.restaurant.softIntegrated == undefined) this.restaurant.softIntegrated = false;
      if (this.restaurant.publicInPlace == undefined) this.restaurant.publicInPlace = "";
      if (this.restaurant.price == undefined) this.restaurant.price = 500;
      if (this.restaurant.description == undefined) this.restaurant.description = "";
      if (this.restaurant.credentials == undefined) this.restaurant.credentials = false;
  }
  setDelisoftCredentials(store: Store): void {
      const idComercio = this.settingsForm.controls.ds1_idComercio.value;
      const claveComercio = this.settingsForm.controls.ds1_claveComercio.value;
      const idApp = this.settingsForm.controls.ds1_idApp.value;
      const claveApp = this.settingsForm.controls.ds1_claveApp.value;
      if (idComercio && claveComercio && idApp && claveApp) {
          const credentials = {
              idComercio: Number(idComercio),
              claveComercio: claveComercio,
              idApp: idApp,
              claveApp: claveApp,
          };
          store.credentials = credentials;
      }
  }
  storeIntegrationIterable(): string[] {
      return Object.keys(StoreIntegration).map((key) => StoreIntegration[key]);   
  }
  async generateItemsCSV() {
      try {
          this.loadingProvider.present(GENERATING);
          let items = await this.itemProvider.getItemsByStore(this.restaurant.id);
          let fileName = 'Items ' + this.restaurant.name + '.csv';
          let csvContent = await this.parserProvider.exportToCSV(items);
          setTimeout(() => {
              let encodedUri = encodeURI(csvContent);
              let link = document.createElement('a');
              link.setAttribute('href', encodedUri);
              link.setAttribute('download', fileName);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              this.loadingProvider.dismiss();
          }, 500);
      } catch (err) {
          Swal({
              title: TITLE_ERROR,
              type: 'error',
              heightAuto: false,
              text: err
          });
          this.loadingProvider.dismiss();
      }
  }
  /**
   * Go to mapping Payment method
   */
  mappingPaymentMethod() {
    this.nav.push(ADMIN_PAGES.MAPPING_PAYMENT_METHOD, {
        storeId: this.restaurant.id
    });
  }
}