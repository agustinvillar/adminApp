export class PaymentDto {
    PaymentId: number
    PaymentExternalId: string;
    TransactionAmount: number;
    StoreId: string;
    CustomerEmail: string;
    CardBrand: string;
    TypeName: string;
    EntityFirebaseId: string;
    StatusName: string;
    MethodName: string;
    DateCreated: string;
    ProviderName: string;
    ExpirationMonth: string;
    ExpirationYear: string;
    FirstSixDigits: string;
    CardType?: string;
    LastFourDigits: string;
    FeeAmount?: number;
    FeeInternalAmount?:number;
    IVA?:number;
    Lines: Lines[];
    Status: StatusEnum;
    Method: MethodEnum;
    Type: TypeEnum;
    Provider: ProviderEnum;
    Service: number;
    Discount: Discount;
    User: UserModel;
    TotalBilled: number;
    Discounts?: number;
    FullPrice:number = 0;
    RestoPercent?: number;
    TotalPayedByClient: number;
    TotalCommission?: number;
    TotalDiscount?: number;
    TotalResto?: number;
    MenooAmount?: number;
    MenooPercent?: number
}

export enum GroupByField {
    Status = 'Status',
    CardBrand = 'CardBrand'
}

export class UserModel {
    Email: string;
    Phone: string;
    Name: string;
}

export class Discount {
    Name: string;
    Amount: number;
}

export enum StatusEnum {
    PENDING = 0,
    APPROVED = 1,
    AUTHORIZED = 2,
    IN_PROCESS = 3,
    IN_MEDIATION = 4,
    REJECTED = 5,
    CANCELLED = 6,
    REFUNDED = 7,
    CHARGED_BACK = 8
}

export enum MethodEnum {
    ACCOUNT_MONEY = 0,
    TICKET = 1,
    BANK_TRANSFER = 2,
    ATM = 3,
    CREDIT_CARD = 4,
    DEBIT_CARD = 5,
    PREPAID_CARD = 6,
    CASH = 7,
    NONE = 8,
    POS = 9
}

export enum TypeEnum {
    TAKE_AWAY = 0,
    TABLE_OPENING = 1,
    DEUDA = 2,
    BOOKING = 3
}
export enum ProviderEnum {
    NONE = 0,
    MERCADO_PAGO = 1,
    GEOPAY = 2
}

export class Lines {
    Description: string;
    Amount: number;
    Type: number;
}

export enum TypeDiscount {
    CREDIT_CARD = 1,
    COUPON = 4
}