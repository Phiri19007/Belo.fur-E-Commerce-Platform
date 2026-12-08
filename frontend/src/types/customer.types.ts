export interface CustomerRecord {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    location: string;
    orders_count: number;
    total_spent: number;
    created_at: string;
}

export interface CustomerPagination {
    data: CustomerRecord[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}