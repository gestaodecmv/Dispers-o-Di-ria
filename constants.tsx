
import { Store } from './types';

export const STORES: Store[] = [
  Store.ATIBAIA_44,
  Store.CAMBUI,
  Store.DOM_66,
  Store.ESPELHO_66,
  Store.FERNAO_29
].sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const COLORS = {
  primary: 'bg-orange-500',
  primaryHover: 'hover:bg-orange-600',
  secondary: 'bg-red-600',
  secondaryHover: 'hover:bg-red-700',
  inputBg: 'bg-gray-100',
  accent: 'orange'
};
