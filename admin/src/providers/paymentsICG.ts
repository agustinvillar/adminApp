import { CardType } from "../app/enums";

export const getPaymentsICG = () => [
    {
        code: 'MASTER_CARD_CREDIT',
        label: 'Master Card',
        type: CardType.CREDIT,
    },
    {
        code: 'MASTER_CARD_DEBIT',
        label: 'Master Card',
        type: CardType.DEBIT,
    },
    {
        code: 'VISA_CREDIT',
        label: 'Visa',
        type: CardType.CREDIT,
    },
    {
        code: 'VISA_DEBIT',
        label: 'Visa',
        type: CardType.DEBIT,
    },
    {
        code: 'DINNERS',
        label: 'Dinners',
        type: CardType.CREDIT,
    },
    {
        code: 'OCA_CREDIT',
        label: 'OCA',
        type: CardType.CREDIT,
    },
    {
        code: 'OCA_DEBIT',
        label: 'OCA',
        type: CardType.DEBIT,
    },
    {
        code: 'AMERICAN',
        label: 'American',
        type: CardType.DEBIT,
    },
    {
        code: 'CABAL',
        label: 'Cabal',
        type: CardType.CREDIT,
    },
    {
        code: 'CASH',
        label: 'Efectivo/POS',
        type: '',
    }
];