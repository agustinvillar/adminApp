import { Injectable } from '@angular/core';
import { MenooMessages } from '../../models/menooMessages';
import { BehaviorSubject, Subscription } from 'rxjs';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import swal from 'sweetalert2';

@Injectable()
export class MessagesProvider {
  private newMessagesSub: Subscription;
  public newMessagesSubject: BehaviorSubject<Array<MenooMessages>> = new BehaviorSubject<Array<MenooMessages>>([]);
  private subscriptionsArray: Array<Subscription>;
  newMessages: Array<MenooMessages>;
  storeId: string;

  constructor(public afs: AngularFirestore) { }

  init(storeId: string) {
    this.subscriptionsArray = [];
    this.storeId = storeId;
    this.getNewMessages();
  }

  getNewMessages(){
    if (!this.newMessagesSub) {
      this.newMessagesSub = this.getStoreNewMessages().subscribe(messages => {
        this.newMessagesSubject.next(messages);
        this.newMessages = messages;
        if (messages.length > 0) swal({ type: 'info', title: '¡Tienes mensajes sin leer!' });
      });
      this.subscriptionsArray.push(this.newMessagesSub);
    }
    return this.newMessagesSubject;
  }

  readAll() {
    this.newMessages.forEach(message => {
      this.updateMessageRead(message);
    });    
  }
  
  getStoreNewMessages(){
    return this.afs.collection<MenooMessages>('MenooMessages', ref=>
     ref.where('storeId', '==', this.storeId).where('read', '==', false))
    .snapshotChanges().map(actions =>{
      return actions.map(a =>{
        const data = a.payload.doc.data() as MenooMessages
        const id = a.payload.doc.id;
        return { id, ...data };
      })
    })
  }

  updateMessageRead(message){
    return this.afs.doc<MenooMessages>('MenooMessages/' + message.id).update({
      read: true
    })
  }
  
  getStoreAllMessages(){
    let mes;
    let messages = [];
    const db = firebase.firestore();
    const collection = db.collection('MenooMessages');
    let query = collection.where('storeId', '==', this.storeId);
    return new Promise((resolve, reject)=>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc=>{
          mes = doc.data()
          mes.id = doc.id;
          messages.push(mes);
        });
        resolve(messages);
      });
    });
  }

  ionViewWillLeave() {
    this.subscriptionsArray.forEach(sub => { if (sub) sub.unsubscribe() });
  }
}
