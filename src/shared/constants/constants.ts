type Column = {
  id: string;
  label: string;
};

export const ALL_COLUMNS: readonly Column[] = [
  { id: 'id', label: 'ID' },
  { id: 'name', label: 'Name' },
  { id: 'description', label: 'Description' },
  { id: 'price', label: 'Price' },
  { id: 'category', label: 'Category' },
  { id: 'stock', label: 'Stock' },
  { id: 'sku', label: 'SKU' },
  { id: 'image_url', label: 'Image' },
] as const;

export const API_URL = 'https://api.jsoning.com/mock/public/products';
