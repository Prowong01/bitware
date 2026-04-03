import type { WeekDay } from "./enum";

export interface MenuItemModel {
    name: string;
    link: string;
    isScroll?: boolean;
}

export interface DateDropdownModel {
    day: WeekDay;
    date: Date;
}

export interface TableHeaderModel {
    name: string;
    key: string;
    isSortable?: boolean;
    sortOrder?: 'asc' | 'desc' | null;
    isDate?: boolean;
    isTime?: boolean;
    isDateTime?: boolean;
    isCurrency?: boolean;
    isLink?: boolean;
    link?: string;
    linkKey?: string;
}

export interface TableActionModel {
    color?: 'one' | 'two';
    name: string;
    action: (data: unknown) => void;
}

export interface PaginationModel {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}