
import { Product } from '../types';

/**
 * Calculates consolidated total based on factors
 * Total = (Boxes * factorBox) + (Packets * factorPacket) + (Units * factorUnit)
 */
export const calculateTotal = (
  product: Product,
  boxes: number,
  packets: number,
  units: number
): number => {
  const total = 
    (boxes * product.factorBox) + 
    (packets * product.factorPacket) + 
    (units * product.factorUnit);
  
  return Number(total.toFixed(3));
};
