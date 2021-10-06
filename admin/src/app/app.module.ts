import { HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Geolocation } from '@ionic-native/geolocation';
import { NativeGeocoder } from '@ionic-native/native-geocoder';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { IonicStorageModule } from '@ionic/storage';
// Import the AF2 Module
import { AngularFireModule } from 'angularfire2';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFireDatabaseModule } from 'angularfire2/database';
import { AngularFirestoreModule } from 'angularfire2/firestore';
import { BrMaskerModule } from 'brmasker-ionic-3';
import { CalendarModule } from 'ion2-calendar';
import { IonicApp, IonicModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
// import providers
import { ApiStoreProvider } from '../providers/API/apiStoreProvider';
import { GeneralProvider } from '../providers/API/general/general';
import { AuditProvider } from '../providers/audit/audit';
import { BatchesProvider } from '../providers/batches/batches';
import { BookingProvider } from '../providers/booking/booking';
import { CategoryProvider } from '../providers/category/category';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import { firebaseConfig } from '../providers/constants';
import { CustomCategoryProvider } from '../providers/customCategory/customCategory';
import { CustomerNotificationProvider } from '../providers/customerNotification/customerNotification';
import { ExtraProvider } from '../providers/extra/extra';
import { GiftedProductsProvider } from '../providers/giftedProducts/giftedProducts';
import { ICGProvider } from '../providers/icg/icg';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { ItemProvider } from '../providers/item/item';
import { LoadingProvider } from '../providers/loading/loading';
import { LogProvider } from '../providers/log/log';
import { MarketProvider } from '../providers/market/market';
import { MessagesProvider } from '../providers/messages/messages';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { NotificationProvider } from '../providers/notification/notification';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../providers/order/order';
import { ParserProvider } from '../providers/parser/parser';
import { PaymentProvider } from '../providers/payment/payment';
import { PricesProvider } from '../providers/prices/prices';
import { PrintProvider } from '../providers/print/print';
import { PrintEventProvider } from '../providers/printEvent/printEvent';
import { PromotionsProvider } from '../providers/promotions/promotions';
import { ReportProvider } from '../providers/report/report';
import { SettingProvider } from '../providers/setting/setting';
import { SoundsProvider } from '../providers/sounds/sounds';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../providers/store/store';
import { SwalProvider } from '../providers/swall/swall';
import { TableProvider } from '../providers/table/table';
import { TableMovementsProvider } from '../providers/tableMovements/tableMovements';
import { TaxProvider } from '../providers/tax/tax';
import { ToastProvider } from '../providers/toast/toast';
import { UserProvider } from '../providers/user/user';
import { FormsService } from '../service/forms/forms.service';
import { IngredientsService } from '../service/ingredients/ingredients.service';
import { LoadDetailService } from '../service/loadDetail/loaddetail.service';
import { ItemsCondimentosService } from '../service/item-condimentos/item-condimento.service';
import { LoadIngredientsService } from '../service/LoadIngredients/loadingredients.service';
import { MeasurementsService } from '../service/measurements/measurements.service';
import { MyApp } from './app.component';


@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [MyApp],
  imports: [
    AngularFireAuthModule,
    AngularFireDatabaseModule,
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFirestoreModule, // imports firebase/firestore, only needed for database features
    BrMaskerModule,
    BrowserAnimationsModule,
    BrowserModule,
    CalendarModule,
    FormsModule,
    HttpClientModule,
    HttpClientModule,
    HttpModule,
    IonicModule.forRoot(MyApp),
    IonicSelectableModule,
    IonicStorageModule.forRoot({
      name: '__menoo',
      driverOrder: ['sqlite', 'indexeddb', 'websql', 'localstorage'],
    }),
    MatNativeDateModule,
  ],
  bootstrap: [IonicApp],
  entryComponents: [MyApp],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-uy' },
    ApiStoreProvider,
    AuditProvider,
    BatchesProvider,
    BookingProvider,
    CategoryProvider,
    CommonCodeProvider,
    CustomCategoryProvider,
    CustomerNotificationProvider,
    ExtraProvider,
    GeneralProvider,
    Geolocation,
    GiftedProductsProvider,
    IntervalsProvider,
    ItemProvider,
    LoadingProvider,
    LogProvider,
    MarketProvider,
    MessagesProvider,
    NativeGeocoder,
    NewCategoryProvider,
    NotificationBadgesProvider,
    NotificationProvider,
    OrderProvider,
    ParserProvider,
    PaymentProvider,
    PrintProvider,
    PromotionsProvider,
    ReportProvider,
    SettingProvider,
    SoundsProvider,
    SplashScreen,
    SRIntegrationProvider,
    StatusBar,
    StoreProvider,
    TableMovementsProvider,
    TableProvider,
    TaxProvider,
    ToastProvider,
    UserProvider,
    PricesProvider,
    SwalProvider,
    ICGProvider,
    PrintEventProvider
    IngredientsService,
    MeasurementsService,
    FormsService,
    LoadIngredientsService,
    LoadDetailService,
    ItemsCondimentosService
  ],
})
export class AppModule {}
