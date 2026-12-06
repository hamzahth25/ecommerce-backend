
export interface Product {
    product_id: number;
    category_id: number | null;
    name: string;
    price: string | null;
    stock: number | null;
}
