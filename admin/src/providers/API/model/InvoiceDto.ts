export class InvoiceDto {
    Voucher:VoucherDto;
    Reciever:RecieverDto;
    Totals:TotalsDto;
    Emisor:EmisorDto;
    Detail:Array<DetailsDto>;
}

export class VoucherDto {
    IssuedDate?: string;
    PaymentForm: PaymentForm;
    DueDate?: string;
}

export class RecieverDto {
    DocumentType: DocType;
    BusinessName: string;
    DocumentNumber: string;
    Address: string;
    Department: string;
    City: string;
}

export class TotalsDto {
    Curreny: Currency;
    TotalAmount: number;
}
export class EmisorDto {
    storeId: string;
}

export class DetailsDto {
    Quantity: number;
    ItemName: string;
    UnitPrice: number;
}

export enum PaymentForm {
    Cash = 0,
    Credit = 1
}
export enum DocType {
    Ruc = 0,
    CI = 1,
    Other = 2,
    Passport = 3,
    DNI = 4,
}
export enum Currency {
    USD = 150,
    UYU = 153
}
