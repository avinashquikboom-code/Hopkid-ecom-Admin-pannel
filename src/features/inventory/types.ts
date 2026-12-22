export interface InventoryRow {
  id: string;
  warehouseId: string;
  variantId: string;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
  incomingQuantity?: number;
  lowStockThreshold: number;
  reorderQuantity?: number;
  stockStatus: string;
  primaryBarcode?: string | null;
  warehouse?: { id: string; code: string; name: string; type?: string };
  variant?: {
    id: string;
    sku: string;
    title: string;
    size?: string | null;
    color?: string | null;
    barcodes?: Array<{ code: string; isPrimary?: boolean }>;
    product?: {
      id: string;
      name: string;
      images?: string[];
      category?: { id: string; name: string } | null;
      brand?: { id: string; name: string } | null;
    };
  };
}

export interface WarehouseRow {
  id: string;
  code: string;
  name: string;
  type: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  managerName?: string | null;
  isActive: boolean;
  totalInventoryItems?: number;
  totalOnHandQuantity?: number;
  totalReservedQuantity?: number;
  availableQuantity?: number;
  lowStockCount?: number;
}

export interface VariantOption {
  id: string;
  sku: string;
  title: string;
  productName: string;
}
