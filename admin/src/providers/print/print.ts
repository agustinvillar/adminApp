import { Injectable } from '@angular/core';
import { Bookings } from '../../models/bookings';
import { AngularFirestore } from 'angularfire2/firestore';
import { User } from '../../models/user';
import { TableOpening } from '../../models/tableOpening';
import { OrderFamily } from '../../models/orderFamily';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { CDK_CONNECTED_OVERLAY_SCROLL_STRATEGY_PROVIDER } from '@angular/cdk/overlay/typings/overlay-directives';
import { QuerySnapshot } from '@firebase/firestore-types';
declare var JSPM: any;
declare var html2canvas: any;

@Injectable()
export class PrintProvider {
    private title: string;
    private text: string;
    private booking: Bookings;
    private user: User;


    constructor(public afs: AngularFirestore) { }

    startListen(storeId) {
        this.bookingsListen(storeId);
        this.tableOpeningFamilyListen(storeId);
        this.orderFamilyListen(storeId);
        this.tableOpeningListen(storeId);
    }


    tableOpeningFamilyListen(storeId) {
        this.afs.collection<TableOpeningFamily>('tableOpeningFamily', ref => ref.where('storeId', '==', storeId))
        .snapshotChanges().subscribe(doc=>{
            doc[0].payload.doc.data();
        });
    }

    bookingsListen(storeId) {
        //When a booking is created
        this.afs.collection<Bookings>('bookings').snapshotChanges()
        .subscribe(docs=>{
            console.log('1111', docs);
            docs.forEach(element => {
                console.log('elements of docs', element);
            });
            // docs.forEach(element => {
            //     console.log(element.payload.doc.data());
            // });querySnapshot
        });
    
        this.afs.collection<Bookings>('bookings', ref => ref.where('storeId', '==', storeId)).snapshotChanges().subscribe(
            docs => {
                console.log(docs);
                docs.forEach(element => {
                    console.log(element.payload.doc.data());    
                });
            }
        )    
    }

    orderFamilyListen(storeId) {
        return this.afs.collection<OrderFamily>('orderFamily', ref => ref.where('storeId', '==', storeId)).snapshotChanges();
    }

    tableOpeningListen(storeId) {
        return this.afs.collection<TableOpening>('tableOpenings', ref => ref.where('storeId', '==', storeId)).snapshotChanges();
    }

    jspmWSStatus() {
        JSPM.JSPrintManager.auto_reconnect = true;
        JSPM.JSPrintManager.start();
        if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Open)
            return true;
        else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed) {
            alert('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
            return false;
        }
        else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked) {
            alert('JSPM has blocked this website!');
            return false;
        }
    }

    print() {
        if (this.jspmWSStatus()) {
            var cpj = new JSPM.ClientPrintJob();
            cpj.clientPrinter = new JSPM.DefaultPrinter();
            //Set content to print... 
            var image = "assets/img/Menoo_Logo-Final_5.png";
            var myImageFile = new JSPM.PrintFile(image, JSPM.FileSourceType.URL, 'myFileToPrint.png', 1);
            //var text = "texto";
            //var myTextFile = new JSPM.PrintFile(text, JSPM.FileSourceType.Text, 'myFileToPrint.txt', 1);
            //add file to print job
            cpj.files.push(myImageFile/*, myTextFile*/);

            //Send print job to printer!
            cpj.sendToClient();
        }
    }

    


}

    // printBooking(thisBooking: Bookings){
    //     if(thisBooking.bookingState == "cancelada"){
    //         this.title = "Reserva cancelada";
    //         this.text = "Nro: " + thisBooking.bookingNumber + "\n" +
    //         "Fecha: " + thisBooking.bookingDate + "\n" +
    //         "Cliente: " + thisBooking.userName;
    //     }
    //     else {
    //         this.title = "Nueva reserva";
    //         this.text = "Nro: " + thisBooking.bookingNumber + "\n" +
    //         "Cantidad de personas: " + thisBooking.guestQuantity + "\n" +
    //         "Fecha: " + thisBooking.bookingDate + "\n" +
    //         "Cliente: " + thisBooking.userName + "\n" +
    //         "Comentarios: " + thisBooking.bookingObservations;
    //     }
    // }
