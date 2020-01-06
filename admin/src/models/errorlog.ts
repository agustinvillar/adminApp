export class ErrorLog {
    error?:string;
    userId?:string;
    page?:string;
    function?:string;
    object?:string;
    date? : long
    module: 'adminApp' | 'mobileApp';
     constructor() {
     }
   }