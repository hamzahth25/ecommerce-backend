export interface OrderItem {
    item_id: number;
    order_id: number | null;
    product_id: number | null;
    quantity: number | null;
}

export interface OrderItemDetails extends OrderItem {
    product_name: string | null;
    price: string | null;
    subtotal: string | null;
}