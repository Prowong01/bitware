export interface BukkuContactModel {
    legal_name: string;
    email?: string;
    phone_no?: string;
    entity_type: string;
    types: [string];
    reg_no_type: string;
    reg_no: string;
}

export interface BukkuContactResponse {
    contact: BukkuContactData;
}

export interface BukkuContactData {
    id: number;
    legal_name: string;
    reg_no: string;
}

export interface BukkuContactResponseList {
    paging: BukkuPagingResponse;
    contacts: BukkuContactData[];
}

export interface BukkuPagingResponse {
    total: number;
    current_page: number;
    per_page: number;
}

export interface BukkuInvoiceFormItem {
    type?: string | null;
    key?: string;
    line?: number;
    account_id?: number;
    account_name?: string;
    account_code?: string;
    description?: string;
    product_id?: number;
    product_name?: string;
    product_unit_id?: number;
    product_unit_label?: string;
    quantity?: number;
    unit_price?: number;
    amount?: number;
    discount?: number | null;
    discount_amount?: number;
    tax_code_id?: number | null;
    tax_code?: string | null;
    tax_amount?: number;
    net_amount?: number;
    base_quantity?: number;
    base_product_unit_label?: string;
}

export interface BukkuInvoiceTermItem {
    id?: number;
    term_id?: number;
    payment_due?: string | null;
    description?: string | null;
}

export interface BukkuInvoiceModel {
    payment_mode?: string;
    contact_id?: number;
    contact_name?: string;
    show_shipping?: boolean;
    number?: string;
    number2?: string;
    date?: string;
    currency_code?: string;
    currency_symbol?: string;
    exchange_rate?: number;
    tax_mode?: string;
    form_items?: BukkuInvoiceFormItem[];
    term_items?: BukkuInvoiceTermItem[];
    rounding_on?: boolean;
    rounding_amount?: number;
    remarks?: string;
    description?: string | null;
    amount?: number;
    balance?: number;
    status?: string;
    type?: string;
}

export interface BukkuInvoiceResponse {
    transaction: BukkuInvoiceResponseData;
}

export interface BukkuInvoiceResponseData {
    id: number;
    payment_mode: string;
    contact_id: number;
    contact_name: string;
    show_shipping: boolean;
    number: string;
    number2: string;
    date: string;
    currency_code: string;
    currency_symbol: string;
    exchange_rate: number;
    tax_mode: string;
    form_items: BukkuInvoiceFormItem[];
    rounding_on: boolean;
    rounding_amount: number;
    remarks: string;
    description: string | null;
    amount: number;
    balance: number;
    status: string;
    type: string;
    short_link: string;   
}