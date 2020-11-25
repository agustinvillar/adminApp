export class Sector {  
  id: string;
  name: string;
  allowPrinting: boolean;
  printer: string;
  printEvents: Array<string>;
  copies: number;
  updatedAt?: string;

  constructor() {}
}
