import { BookingIntervals } from "./bookingIntervals";


export class BookingsCalendar {
 id?:string;
 storeId?:string;
 guestQty?:number;
 day?:number;
 month?:number;
 intervals?: Array<BookingIntervals>;
}
