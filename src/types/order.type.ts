
export interface Order {
    order_id: number;
    customer_id: number | null;
}

export interface OrderWithCustomer extends Order {
    customer_name: string | null;
}
