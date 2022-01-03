export class Sector {
  id: string;
  name: string;
  allowPrinting: boolean;
  printer: string;
  printEvents: Array<string>;
  copies: number;
  printQR: boolean;
  updatedAt?: string;
  isHTML: boolean = true;
  allowLogo: boolean = true;
  constructor() {}
}
