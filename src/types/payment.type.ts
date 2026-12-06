export interface Payment {
    payment_id: number;
    order_id: number | null;
    amount: string | null;
    payment_method: string | null;
    date: string | null;
}

export interface PaymentDetails extends Payment {
    customer_id: number | null;
    customer_name: string | null;
}