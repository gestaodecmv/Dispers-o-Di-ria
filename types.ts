
export enum Unit {
  UN = 'UN',
  KG = 'KG',
  L = 'L'
}

export enum Store {
  ATIBAIA_44 = 'ATIBAIA 44',
  CAMBUI = 'CAMBUÍ',
  DOM_66 = 'DOM 66',
  ESPELHO_66 = 'ESPELHO 66',
  FERNAO_29 = 'FERNÃO 29'
}

export interface Product {
  code: string;
  name: string;
  category?: string;
  defaultUnit: Unit;
  factorBox: number;
  factorPacket: number;
  factorUnit: number;
  active: boolean;
}

export interface InventoryItem {
  productCode: string;
  productName: string;
  unit: Unit;
  boxes: number;
  packets: number;
  units: number;
  totalConsolidated: number;
}

export interface Inventory {
  id: string;
  date: string;
  responsible: string;
  store: Store;
  items: InventoryItem[];
  createdAt: string;
  updatedAt?: string;
}
