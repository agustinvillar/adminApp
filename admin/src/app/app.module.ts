import { HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import {
  MatButtonModule,
  MatInputModule,
  MatMenuModule,
  MatTableModule,
  MatTooltipModule,
} from '@angular/material';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Calendar } from '@ionic-native/calendar/ngx';
import { Geolocation } from '@ionic-native/geolocation';
import { NativeGeocoder } from '@ionic-native/native-geocoder';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { IonicStorageModule } from '@ionic/storage';
import { AngularCropperjsModule } from 'angular-cropperjs';
// Import the AF2 Module
import { AngularFireModule } from 'angularfire2';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFireDatabaseModule } from 'angularfire2/database';
import { AngularFirestoreModule } from 'angularfire2/firestore';
import { BrMaskerModule } from 'brmasker-ionic-3';
import { CalendarModule } from 'ion2-calendar';
import { IonicApp, IonicModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { TooltipsModule } from 'ionic-tooltips';
// Import chart module
import { ChartsModule } from 'ng2-charts';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { FileUploadModule } from 'ng2-file-upload';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { FinancialComponent } from '../components/financial/financial';
import { MultiFileUploadComponent } from '../components/multi-file-upload/multi-file-upload';
import { ResizableImageComponent } from '../components/resizableImage/resizableImage';
import { SharedComponentsModule } from '../components/shared-components.module';
//pages
import { CategoriesPage } from '../pages/categories/categories';
import { CategoriesAdminPage } from '../pages/categoriesAdmin/categoriesAdmin';
import { CategoryDetailPage } from '../pages/category-detail/category-detail';
import { CategoryPopOverPage } from '../pages/category-pop-over/category-pop-over';
import { CategoryAdminPage } from '../pages/categoryAdmin/categoryAdmin';
import { ConnectionLostPage } from '../pages/connection-lost/connection-lost';
import { CouponsPage } from '../pages/coupons/coupons';
import { CustomCategoryPopOverPage } from '../pages/customCategoryPopOver/customCategoryPopOver';
import { DiscountsPage } from '../pages/discounts/discounts';
import { ExtraPage } from '../pages/extra/extra';
import { FinancialPage } from '../pages/financial/financial';
import { GiftsPage } from '../pages/gifts/gifts';
import { HomePage } from '../pages/home/home';
import { ImgCropperPage } from '../pages/img-cropper/img-cropper';
import { InvoicesPage } from '../pages/invoices/invoices';
import { ItemPopOverPage } from '../pages/item-pop-over/item-pop-over';
import { LoginPage } from '../pages/login/login';
import { MarketDetailsPage } from '../pages/market-details/market-details';
import { MarketFinancesPage } from '../pages/market-finances/market-finances';
import { MenuCreationPage } from '../pages/menu-creation/menu-creation';
import { ModalAddItemPage } from '../pages/modal-add-item/modal-add-item';
import { ModalAddOrderPage } from '../pages/modal-add-order/modal-add-order';
import { ModalAssignWaiterPage } from '../pages/modal-assign-waiter/modal-assign-waiter';
import { ModalCalendarPage } from '../pages/modal-calendar/modal-calendar';
import { ModalCategoryPhotoPickerPage } from '../pages/modal-category-photo-picker/modal-category-photo-picker';
import { ModalFamilyConfirmationPage } from '../pages/modal-family-confirmation/modal-family-confirmation';
import { ModalMenuMappingPage } from '../pages/modal-menu-mapping/modal-menu-mapping';
import { ModalOrderPage } from '../pages/modal-order/modal-order';
import { ModalPaymentsinfoPage } from '../pages/modal-paymentsinfo/modal-paymentsinfo';
import { ModalQuarterInfoPage } from '../pages/modal-quarter-info/modal-quarter-info';
import { ReviewsModalPage } from '../pages/modal-reviews/modalreviews';
import { ModalWaiterAddShiftPage } from '../pages/modal-waiter-add-shift/modal-waiter-add-shift';
import { ModalBookingPage } from '../pages/modalBooking/modalBooking';
import { ModalforgotpasswordPage } from '../pages/modalforgotpassword/modalforgotpassword';
import { ModalLogPage } from '../pages/modalLog/modalLog';
import { ModalmanualbookingPage } from '../pages/modalmanualbooking/modalmanualbooking';
import { ModalmessagesPage } from '../pages/modalmessages/modalmessages';
import { ModalreasonsPage } from '../pages/modalreasons/modalreasons';
import { ModalRestoActivityPage } from '../pages/modalRestoActivity/modalRestoActivity';
import { ModaltakeawaytimePage } from '../pages/modaltakeawaytime/modaltakeawaytime';
import { ModalTimePage } from '../pages/modalTime/modalTime';
import { ModalusertypePage } from '../pages/modalusertype/modalusertype';
import { ModalViewQRPage } from '../pages/modalViewQR/modalViewQR';
import { OrderPage } from '../pages/order/order';
import { PaymentsInvoicePage } from '../pages/payments-invoice/payments-invoice';
import { PendingTablesPage } from '../pages/pendingTables/pendingTables';
import { PhotoRestoUploadPage } from '../pages/photo-resto-upload/photo-resto-upload';
import { PreviewRestoModalPage } from '../pages/previewRestoModal/previewRestoModal';
import { PromotionPopOverPage } from '../pages/promotion-pop-over/promotionPopOver';
import { PromotionsPage } from '../pages/promotions/promotions';
import { PromotionsdetailPage } from '../pages/promotionsdetail/promotionsdetail';
import { RefundsPage } from '../pages/refunds/refunds';
import { RegisterPage } from '../pages/register/register';
import { ReportsPage } from '../pages/reports/reports';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
import { SearchPage } from '../pages/search/search';
import { SectorsPage } from '../pages/sectors/sectors';
import { SectorsDetailPage } from '../pages/sectorsDetail/sectorsDetail';
import { SettingPage } from '../pages/setting/setting';
import { SuperLoginPage } from '../pages/superLogin/superLogin';
import { TablepopoverPage } from '../pages/tablepopover/tablepopover';
import { TablesPage } from '../pages/tables/tables';
import { TablesDetailPage } from '../pages/tablesDetail/tablesDetail';
import { WaitersPage } from '../pages/waiters/waiters';
// import providers
import { ApiStoreProvider } from '../providers/API/apiStoreProvider';
import { GeneralProvider } from '../providers/API/general/general';
import { AuditProvider } from '../providers/audit/audit';
import { BatchesProvider } from '../providers/batches/batches';
import { BookingProvider } from '../providers/booking/booking';
import { CategoryProvider } from '../providers/category/category';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import { CustomCategoryProvider } from '../providers/customCategory/customCategory';
import { CustomerNotificationProvider } from '../providers/customerNotification/customerNotification';
import { ExtraProvider } from '../providers/extra/extra';
import { GiftedProductsProvider } from '../providers/giftedProducts/giftedProducts';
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
import { PrintProvider } from '../providers/print/print';
import { PromotionsProvider } from '../providers/promotions/promotions';
import { PushNotificationProvider } from '../providers/pushNotifications/pushNotifications';
import { ReportProvider } from '../providers/report/report';
import { SettingProvider } from '../providers/setting/setting';
import { SoundsProvider } from '../providers/sounds/sounds';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../providers/store/store';
import { TableProvider } from '../providers/table/table';
import { TableMovementsProvider } from '../providers/tableMovements/tableMovements';
import { TaxProvider } from '../providers/tax/tax';
import { ToastProvider } from '../providers/toast/toast';
import { UserProvider } from '../providers/user/user';
import { PipesModule } from './../pipes/pipes.module';
import { MyApp } from './app.component';

// export const firebaseConfig = {
//  apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
//  authDomain: "comemosya.firebaseapp.com",
//  databaseURL: "https://comemosya.firebaseio.com",
//  projectId: "comemosya",
//  storageBucket: "comemosya.appspot.com",
//  messagingSenderId: "713407117701"
// };

export const firebaseConfig = {
  apiKey: 'AIzaSyCr5efpQ1cIpJmFw1Yjx6j2Wrm61q85h-M',
  authDomain: 'menootest-9fa5a.firebaseapp.com',
  databaseURL: 'https://menootest-9fa5a.firebaseio.com',
  projectId: 'menootest-9fa5a',
  storageBucket: 'menootest-9fa5a.appspot.com',
  messagingSenderId: '152369353977',
};

@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    MyApp,
    CategoriesPage,
    CategoriesAdminPage,
    CategoryAdminPage,
    ModalreasonsPage,
    ModalBookingPage,
    ModalforgotpasswordPage,
    TablesDetailPage,
    TablesPage,
    OrderPage,
    HomePage,
    CategoryDetailPage,
    ModalmessagesPage,
    ModalOrderPage,
    TablepopoverPage,
    CustomCategoryPopOverPage,
    ModalRestoActivityPage,
    MultiFileUploadComponent,
    LoginPage,
    SuperLoginPage,
    RegisterPage,
    RestoActivityPage,
    ModalusertypePage,
    SettingPage,
    ExtraPage,
    ImgCropperPage,
    PromotionsPage,
    PromotionPopOverPage,
    ModalmanualbookingPage,
    PreviewRestoModalPage,
    ModaltakeawaytimePage,
    WaitersPage,
    PromotionsPage,
    PromotionsdetailPage,
    ModalLogPage,
    SearchPage,
    ResetpasswordPage,
    WaitersPage,
    PendingTablesPage,
    RefundsPage,
    ModalTimePage,
    ModalFamilyConfirmationPage,
    CategoryPopOverPage,
    ItemPopOverPage,
    ModalPaymentsinfoPage,
    ReportsPage,
    ConnectionLostPage,
    InvoicesPage,
    PaymentsInvoicePage,
    ModalViewQRPage,
    ResizableImageComponent,
    DiscountsPage,
    CouponsPage,
    ModalAddOrderPage,
    PhotoRestoUploadPage,
    ModalAddItemPage,
    SectorsPage,
    SectorsDetailPage,
    MenuCreationPage,
    ModalMenuMappingPage,
    ModalCalendarPage,
    FinancialPage,
    ModalCategoryPhotoPickerPage,
    ReviewsModalPage,
    MarketDetailsPage,
    MarketFinancesPage,
    FinancialComponent,
    ModalAssignWaiterPage,
    GiftsPage,
    ModalQuarterInfoPage,
    ModalWaiterAddShiftPage,
    /* import pages */
  ],
  imports: [
    BrowserModule,
    IonicSelectableModule,
    HttpModule,
    HttpClientModule,
    FileUploadModule,
    AngularCropperjsModule,
    IonicModule.forRoot(MyApp),
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFirestoreModule, // imports firebase/firestore, only needed for database features
    AngularFireDatabaseModule,
    AngularFireAuthModule,
    ChartsModule,
    DragulaModule,
    NgxQRCodeModule,
    CalendarModule,
    BrMaskerModule,
    FormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    BrowserAnimationsModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatRadioModule,
    MatProgressBarModule,
    MatSnackBarModule,
    HttpClientModule,
    MatCardModule,
    NgxPaginationModule,
    MatTableModule,
    MatMenuModule,
    MatButtonModule,
    MatTooltipModule,
    TooltipsModule.forRoot(),
    IonicStorageModule.forRoot({
      name: '__menoo',
      driverOrder: ['sqlite', 'indexeddb', 'websql', 'localstorage'],
    }),
    PipesModule,
    SharedComponentsModule,
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    MyApp,
    CategoriesPage,
    CategoriesAdminPage,
    CategoryAdminPage,
    TablesDetailPage,
    TablesPage,
    ResetpasswordPage,
    ModalBookingPage,
    ModalforgotpasswordPage,
    OrderPage,
    ModalreasonsPage,
    PromotionsPage,
    MultiFileUploadComponent,
    PhotoRestoUploadPage,
    ModalmessagesPage,
    ModalusertypePage,
    TablepopoverPage,
    CustomCategoryPopOverPage,
    HomePage,
    CategoryDetailPage,
    ModalOrderPage,
    ModalRestoActivityPage,
    LoginPage,
    SuperLoginPage,
    RegisterPage,
    RestoActivityPage,
    ImgCropperPage,
    SettingPage,
    ExtraPage,
    ModalmanualbookingPage,
    ModaltakeawaytimePage,
    PreviewRestoModalPage,
    WaitersPage,
    PromotionsPage,
    PromotionsdetailPage,
    PromotionPopOverPage,
    ModalLogPage,
    SearchPage,
    WaitersPage,
    PendingTablesPage,
    RefundsPage,
    ModalTimePage,
    ModalFamilyConfirmationPage,
    CategoryPopOverPage,
    ItemPopOverPage,
    ModalPaymentsinfoPage,
    ReportsPage,
    ConnectionLostPage,
    InvoicesPage,
    PaymentsInvoicePage,
    ModalViewQRPage,
    ResizableImageComponent,
    DiscountsPage,
    CouponsPage,
    ModalAddOrderPage,
    ModalAddItemPage,
    SectorsPage,
    SectorsDetailPage,
    MenuCreationPage,
    ModalMenuMappingPage,
    ModalCalendarPage,
    FinancialPage,
    ModalCategoryPhotoPickerPage,
    ReviewsModalPage,
    MarketDetailsPage,
    MarketFinancesPage,
    FinancialComponent,
    ModalAssignWaiterPage,
    GiftsPage,
    ModalQuarterInfoPage,
    ModalWaiterAddShiftPage,
    /* import pages */
  ],
  providers: [
    StatusBar,
    SplashScreen,
    UserProvider,
    Calendar,
    ItemProvider,
    CategoryProvider,
    NewCategoryProvider,
    CustomCategoryProvider,
    TableProvider,
    TableMovementsProvider,
    NotificationProvider,
    BookingProvider,
    OrderProvider,
    ReportProvider,
    SettingProvider,
    TaxProvider,
    StoreProvider,
    Geolocation,
    LoadingProvider,
    ToastProvider,
    ExtraProvider,
    NativeGeocoder,
    DragulaService,
    CommonCodeProvider,
    NotificationBadgesProvider,
    PromotionsProvider,
    SoundsProvider,
    GeneralProvider,
    CustomerNotificationProvider,
    PaymentProvider,
    { provide: MAT_DATE_LOCALE, useValue: 'es-uy' },
    LogProvider,
    BatchesProvider,
    PushNotificationProvider,
    IntervalsProvider,
    PrintProvider,
    MessagesProvider,
    ApiStoreProvider,
    SRIntegrationProvider,
    AuditProvider,
    MarketProvider,
    GiftedProductsProvider,
    ParserProvider,
    /* import services */
  ],
})
export class AppModule {}
