export interface BillableQuantity {
  perItem: number;
  total: number;
}

interface BillableQuantityInput {
  addOnQuantity: number;
  includeFirstPosition: boolean;
  baseQuantity: number | string;
}

/**
 * Parses the add-on quantity returned by FastEditor.
 * A valid 0 is kept separate from a missing or invalid value, because only
 * a valid quantity may be increased by the "include first position" option.
 *
 * @param value - Raw addOnQuantity value
 * @returns Non-negative integer, or null when the value is missing or invalid
 */
export function parseAddOnQuantity(value: unknown): number | null {
  const isNumeric = typeof value === "number"
    || (typeof value === "string" && value.trim() !== "");
  const parsed = isNumeric ? Number(value) : NaN;

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return Math.floor(parsed);
}

/**
 * Calculates how many units a pricing rule charges for.
 *
 * @param input - Add-on quantity, rule option and number of ordered items
 * @returns Units charged per ordered item and in total
 */
export function resolveBillableQuantity({
  addOnQuantity,
  includeFirstPosition,
  baseQuantity,
}: BillableQuantityInput): BillableQuantity {
  const perItem = addOnQuantity + (includeFirstPosition ? 1 : 0);
  const parsedBaseQuantity = Number(baseQuantity);
  const itemCount = Number.isFinite(parsedBaseQuantity)
    ? Math.max(Math.floor(parsedBaseQuantity), 1)
    : 1;

  return {
    perItem,
    total: perItem * itemCount,
  };
}
