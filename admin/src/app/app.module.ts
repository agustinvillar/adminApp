import { InvoicesPage } from './../pages/invoices/invoices';
import { PaymentProvider } from './../providers/payment/payment';
import { RefundsPage } from './../pages/refunds/refunds';
import { SearchPage } from './../pages/search/search';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonicApp, IonicModule } from 'ionic-angular';
import { MyApp } from './app.component';
import { IonicSelectableModule } from 'ionic-selectable';
import { BrowserModule } from '@angular/platform-browser';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { Geolocation } from '@ionic-native/geolocation';
import { NativeGeocoder } from '@ionic-native/native-geocoder';
import { BrMaskerModule } from 'brmasker-ionic-3';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule, MatTableModule, MatMenuModule, MatButtonModule, MatTooltipModule, MatSortModule } from '@angular/material';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { HttpModule } from '@angular/http';
import { HttpClientModule } from '@angular/common/http';
import { AngularCropperjsModule } from 'angular-cropperjs';

// Import the AF2 Module
import { AngularFireModule } from 'angularfire2';
import { AngularFireDatabaseModule } from 'angularfire2/database';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFirestoreModule } from 'angularfire2/firestore';
import { DragulaModule } from 'ng2-dragula';
import { DragulaService } from 'ng2-dragula';

// Import chart module
import { ChartsModule } from 'ng2-charts';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { CalendarModule } from 'ion2-calendar';

// import providers
import { UserProvider } from '../providers/user/user';
import { ItemProvider } from '../providers/item/item';
import { CategoryProvider } from '../providers/category/category';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { CustomCategoryProvider } from '../providers/customCategory/customCategory';
import { TableProvider } from '../providers/table/table';
import { TableMovementsProvider } from '../providers/tableMovements/tableMovements';
import { BookingProvider } from '../providers/booking/booking';
import { NotificationProvider } from '../providers/notification/notification';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../providers/order/order';
import { ReportProvider } from '../providers/report/report';
import { SettingProvider } from '../providers/setting/setting';
import { TaxProvider } from '../providers/tax/tax';
import { StoreProvider } from '../providers/store/store';
import { LoadingProvider } from '../providers/loading/loading';
import { ToastProvider } from '../providers/toast/toast';
import { ExtraProvider } from '../providers/extra/extra';
import { SoundsProvider } from '../providers/sounds/sounds';
import { GeneralProvider } from '../providers/API/general/general';
import { CustomerNotificationProvider } from '../providers/customerNotification/customerNotification';
import { MessagesProvider } from '../providers/messages/messages';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { ApiStoreProvider } from '../providers/API/apiStoreProvider';
import { AdminCustomersProvider } from '../providers/adminOrders/adminCustomers';

import { NgxPaginationModule } from 'ngx-pagination';
import { TooltipsModule } from 'ionic-tooltips';

// import pages ModalBookingPage
import { ItemDetailPage } from '../pages/item-detail/item-detail';
import { CategoriesPage } from '../pages/categories/categories';
import { CategoriesAdminPage } from '../pages/categoriesAdmin/categoriesAdmin';
import { CategoryAdminPage } from '../pages/categoryAdmin/categoryAdmin';
import { ModalBookingPage } from '../pages/modalBooking/modalBooking';
import { TablesPage } from '../pages/tables/tables';
import { TablesDetailPage } from '../pages/tablesDetail/tablesDetail';
import { OrderPage } from '../pages/order/order';
import { BookingPage } from '../pages/booking/booking';
import { HomePage } from '../pages/home/home';
import { CategoryDetailPage } from '../pages/category-detail/category-detail';
import { ModalOrderPage } from '../pages/modal-order/modal-order';
import { ModalRestoActivityPage } from '../pages/modalRestoActivity/modalRestoActivity';
import { LoginPage } from '../pages/login/login';
import { SuperLoginPage } from '../pages/superLogin/superLogin';
import { RegisterPage } from '../pages/register/register';
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
import { SettingPage } from '../pages/setting/setting';
import { ExtraPage } from '../pages/extra/extra';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import { ModalmanualbookingPage } from '../pages/modalmanualbooking/modalmanualbooking';
import { PreviewRestoModalPage } from './../pages/previewRestoModal/previewRestoModal';
import { FormsModule } from '@angular/forms';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { WaitersPage } from './../pages/waiters/waiters';
import { PendingTablesPage } from './../pages/pendingTables/pendingTables';
import { PromotionsProvider } from '../providers/promotions/promotions';
import { PromotionsPage } from '../pages/promotions/promotions';
import { PromotionsdetailPage } from '../pages/promotionsdetail/promotionsdetail';
import { Calendar } from '@ionic-native/calendar/ngx';
import { ModalLogPage } from './../pages/modalLog/modalLog';
import { ModalreasonsPage } from '../pages/modalreasons/modalreasons';
import { TablepopoverPage } from '../pages/tablepopover/tablepopover';
import { CustomCategoryPopOverPage } from '../pages/customCategoryPopOver/customCategoryPopOver';
import { LogProvider } from '../providers/log/log';
import { ModalTimePage } from '../pages/modalTime/modalTime';
import { BlacklistModal } from '../pages/blacklistModal/blacklistModal';
import { MultiFileUploadComponent } from '../components/multi-file-upload/multi-file-upload';
import { FileUploadModule } from 'ng2-file-upload';
import { BatchesProvider } from '../providers/batches/batches';
import { PushNotificationProvider } from '../providers/pushNotifications/pushNotifications';
import { IonicStorageModule } from '@ionic/storage';
import { ModalFamilyConfirmationPage } from '../pages/modal-family-confirmation/modal-family-confirmation';
import { ModalforgotpasswordPage } from '../pages/modalforgotpassword/modalforgotpassword';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';
import { CategoryPopOverPage } from '../pages/category-pop-over/category-pop-over';
import { ItemPopOverPage } from '../pages/item-pop-over/item-pop-over';
import { ModalPaymentsinfoPage } from '../pages/modal-paymentsinfo/modal-paymentsinfo';
import { ModaltakeawaytimePage } from '../pages/modaltakeawaytime/modaltakeawaytime';
import { ConnectionLostPage } from '../pages/connection-lost/connection-lost';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { PrintProvider } from '../providers/print/print';
import { PromotionPopOverPage } from '../pages/promotion-pop-over/promotionPopOver';
import { ModalViewQRPage } from '../pages/modalViewQR/modalViewQR';
import { ModalmessagesPage } from '../pages/modalmessages/modalmessages';
import { PaymentsInvoicePage } from '../pages/payments-invoice/payments-invoice';
import { HeaderComponent } from '../components/header/header';
import { AdminCustomerFormComponent } from '../components/adminCustomerForm/adminCustomerForm';
import { MatInputHourComponent } from '../components/mat-input-hour/mat-input-hour';
import { PipesModule } from '../pipes/pipes.module';
import { ResizableImageComponent } from '../components/resizableImage/resizableImage';
import { DiscountsPage } from '../pages/discounts/discounts';
import { CouponsPage } from '../pages/coupons/coupons';
import { MenuCreationPage } from '../pages/menu-creation/menu-creation';
import { ModalMenuMappingPage } from '../pages/modal-menu-mapping/modal-menu-mapping';
import { ModalCalendarPage } from '../pages/modal-calendar/modal-calendar';
import { SectorsPage } from '../pages/sectors/sectors';
import { SectorsDetailPage } from '../pages/sectorsDetail/sectorsDetail';
import { ModalusertypePage } from '../pages/modalusertype/modalusertype';
import { FinancialPage } from '../pages/financial/financial';
import { AdminOrderPage } from '../pages/adminOrder/adminOrder';
import { AdminOrderAddPage } from '../pages/adminOrderAdd/adminOrderAdd';
import { AdminOrderPayPage } from '../pages/adminOrderPay/adminOrderPay';
import { AdminOrderDetailPage } from '../pages/adminOrderDetail/AdminOrderDetail';
import { ModalCategoryPhotoPickerPage } from '../pages/modal-category-photo-picker/modal-category-photo-picker';
import { ModalAdministrateTablePage } from '../pages/modal-administrate-table/modal-administrate-table';
import { PayMethodsPage } from '../pages/pay-methods/pay-methods';
import { AdminInvoiceFormComponent } from '../components/adminInvoiceForm/adminInvoiceForm';
import { ModalPayAdminOrderPage } from '../pages/modal-pay-admin-order/modal-pay-admin-order';
import { AdminPaymentsProvider } from '../providers/adminOrders/adminPayments';
import { CartComponent } from '../components/cart/cart';
import { ModalAddOrderPage } from '../pages/modal-add-order/modal-add-order';
import { ModalAddItemPage } from '../pages/modal-add-item/modal-add-item';
import { ModalAddAdminCustomerPage } from '../pages/modal-add-admin-customer/modal-add-admin-customer';
import { ReviewsModalPage } from '../pages/modal-reviews/modalreviews';
import { ModalSelectItemsToPayPage } from '../pages/modal-select-items-to-pay/modal-select-items-to-pay';
import { ModalDiscountsPage } from '../pages/modal-discounts/modal-discounts';
import { ModalManualDetailsPage } from '../pages/modal-manual-details/modal-manual-details';
import { ModalManualTablePage } from '../pages/modal-manual-table/modal-manual-table';
import { AuditProvider } from '../providers/audit/audit';
import { ImgCropperPage } from '../pages/img-cropper/img-cropper';
import { PhotoRestoUploadPage } from '../pages/photo-resto-upload/photo-resto-upload';
import { MarketDetailsPage } from '../pages/market-details/market-details';
import { MarketFinancesPage } from '../pages/market-finances/market-finances';
import { MarketProvider } from '../providers/market/market';
import { FinancialComponent } from '../components/financial/financial';
import { ReportsPage } from '../pages/reports/reports';
import { ModalAssignWaiterPage } from '../pages/modal-assign-waiter/modal-assign-waiter';
import { GiftsPage } from '../pages/gifts/gifts';
import { ModalQuarterInfoPage } from '../pages/modal-quarter-info/modal-quarter-info';
import { GiftedProductsProvider } from '../providers/giftedProducts/giftedProducts';
import { ModalWaiterAddShiftPage } from '../pages/modal-waiter-add-shift/modal-waiter-add-shift';
import { InvoiceProvider } from '../providers/API/invoice/invoice';
import { ModalEmittedInvoicePage } from '../pages/modal-emitted-invoice/modal-emitted-invoice';
import { AdminOrdersProvider } from '../providers/adminOrders/adminOrders';
import { AdminPaymentFormComponent } from '../components/adminPaymentForm/adminPaymentForm';
import { ModalSeeCategoriesPage } from '../pages/modal-see-categories/modal-see-categories';
import { AddDiscountsComponent } from '../components/add-discounts/add-discounts';
import { ModalAdminConfirmPaymentPage } from '../pages/modal-admin-confirm-payment/modal-admin-confirm-payment';
import { ModalSearchAdminClientPage } from '../pages/modal-search-admin-client/modal-search-admin-client';
import { UserAddressComponent } from '../components/userData/userAddress';
import { AdminOrderBillPage } from '../pages/admin-order-bill/admin-order-bill';
import { CashRegisterProvider } from '../providers/cashRegister/cashRegister';
import { CashRegisterPage } from '../pages/cash-register/cash-register';
import { ModalOpenCashRegisterPage } from '../pages/modal-open-cash-register/modal-open-cash-register';
import { CloseCashRegisterPage } from '../pages/close-cash-register/close-cash-register';
import { CashReportsComponent } from '../components/cashReports/cashReports';
import { OnlineSettingsComponent } from '../components/onlineSettings/onlineSettings';
import { AdminSettingsComponent } from '../components/adminSettings/adminSettings';
import { ParserProvider } from '../providers/parser/parser';
import { ModalCashActionPage } from '../pages/modal-cash-action/modal-cash-action';
import { ModalDeliveryBikesPage } from '../pages/modal-delivery-bikes/modal-delivery-bikes';
import { ModalDeliveryBikeAddPage } from '../pages/modal-delivery-bike-add/modal-delivery-bike-add';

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
    ItemDetailPage,
    CategoriesPage,
    CategoriesAdminPage,
    CategoryAdminPage,
    ModalreasonsPage,
    ModalBookingPage,
    BookingPage,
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
    BlacklistModal,
    ModalFamilyConfirmationPage,
    CategoryPopOverPage,
    ItemPopOverPage,
    ModalPaymentsinfoPage,
    ReportsPage,
    ConnectionLostPage,
    InvoicesPage,
    PaymentsInvoicePage,
    ModalViewQRPage,
    HeaderComponent,
    AdminCustomerFormComponent,
    MatInputHourComponent,
    ResizableImageComponent,
    DiscountsPage,
    CouponsPage,
    ModalSeeCategoriesPage,
    ModalAddOrderPage,
    PhotoRestoUploadPage,
    ModalAddItemPage,
    SectorsPage,
    SectorsDetailPage,
    MenuCreationPage,
    ModalMenuMappingPage,
    ModalCalendarPage,
    FinancialPage,
    AdminOrderPage,
    AdminOrderAddPage,
    AdminOrderPayPage,
    AdminOrderDetailPage,
    ModalCategoryPhotoPickerPage,
    ModalAdministrateTablePage,
    ModalManualTablePage,
    PayMethodsPage,
    AdminInvoiceFormComponent,
    AdminPaymentFormComponent,
    ModalPayAdminOrderPage,
    CartComponent,
    ModalAddOrderPage,
    ModalAddAdminCustomerPage,
    AddDiscountsComponent,
    ReviewsModalPage,
    ModalSelectItemsToPayPage,
    ModalDiscountsPage,
    ModalManualDetailsPage,
    ReviewsModalPage,
    UserAddressComponent,
    MarketDetailsPage,
    MarketFinancesPage,
    FinancialComponent,
    ModalAssignWaiterPage,
    GiftsPage,
    ModalQuarterInfoPage,
    ModalWaiterAddShiftPage,
    ModalEmittedInvoicePage,
    ModalAdminConfirmPaymentPage,
    ModalSearchAdminClientPage,
    AdminOrderBillPage,
    CashRegisterPage,
    ModalOpenCashRegisterPage,
    CloseCashRegisterPage,
    CashReportsComponent,
    OnlineSettingsComponent,
    AdminSettingsComponent,
    ModalCashActionPage,
    ModalDeliveryBikesPage,
    ModalDeliveryBikeAddPage,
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
    MatSortModule,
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
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    MyApp,
    ItemDetailPage,
    CategoriesPage,
    CategoriesAdminPage,
    CategoryAdminPage,
    TablesDetailPage,
    TablesPage,
    ResetpasswordPage,
    ModalBookingPage,
    ModalforgotpasswordPage,
    BookingPage,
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
    BlacklistModal,
    ModalFamilyConfirmationPage,
    CategoryPopOverPage,
    ItemPopOverPage,
    ModalPaymentsinfoPage,
    ReportsPage,
    ConnectionLostPage,
    InvoicesPage,
    PaymentsInvoicePage,
    ModalViewQRPage,
    HeaderComponent,
    AdminCustomerFormComponent,
    MatInputHourComponent,
    ResizableImageComponent,
    DiscountsPage,
    CouponsPage,
    ModalSeeCategoriesPage,
    ModalAddItemPage,
    SectorsPage,
    SectorsDetailPage,
    MenuCreationPage,
    ModalMenuMappingPage,
    ModalCalendarPage,
    FinancialPage,
    AdminOrderPage,
    AdminOrderAddPage,
    AdminOrderPayPage,
    AdminOrderDetailPage,
    ModalCategoryPhotoPickerPage,
    ModalAdministrateTablePage,
    ModalManualTablePage,
    PayMethodsPage,
    AdminInvoiceFormComponent,
    AdminPaymentFormComponent,
    ModalPayAdminOrderPage,
    CartComponent,
    ModalAddOrderPage,
    ModalAddAdminCustomerPage,
    AddDiscountsComponent,
    ReviewsModalPage,
    ModalSelectItemsToPayPage,
    ModalDiscountsPage,
    ModalManualDetailsPage,
    ReviewsModalPage,
    UserAddressComponent,
    MarketDetailsPage,
    MarketFinancesPage,
    FinancialComponent,
    ModalAssignWaiterPage,
    GiftsPage,
    ModalQuarterInfoPage,
    ModalWaiterAddShiftPage,
    ModalEmittedInvoicePage,
    ModalAdminConfirmPaymentPage,
    ModalSearchAdminClientPage,
    AdminOrderBillPage,
    CashRegisterPage,
    ModalOpenCashRegisterPage,
    CloseCashRegisterPage,
    CashReportsComponent,
    OnlineSettingsComponent,
    AdminSettingsComponent,
    ModalCashActionPage,
    ModalDeliveryBikesPage,
    ModalDeliveryBikeAddPage,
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
    AdminOrdersProvider,
    AdminCustomersProvider,
    AdminPaymentsProvider,
    AuditProvider,
    MarketProvider,
    GiftedProductsProvider,
    InvoiceProvider,
    CashRegisterProvider,
    ParserProvider,
    /* import services */
  ],
})
export class AppModule {}
