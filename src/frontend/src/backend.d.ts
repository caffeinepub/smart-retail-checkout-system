import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface InvoiceItem {
    productCode: string;
    quantity: bigint;
    price: bigint;
}
export interface Invoice {
    id: bigint;
    total: bigint;
    user: Principal;
    timestamp: bigint;
    items: Array<InvoiceItem>;
}
export interface UserProfile {
    name: string;
}
export interface Product {
    code: string;
    name: string;
    stock: bigint;
    price: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkout(items: Array<InvoiceItem>): Promise<bigint>;
    deleteProduct(code: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getInvoice(id: bigint): Promise<Invoice>;
    getProduct(code: string): Promise<Product>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listInvoices(): Promise<Array<Invoice>>;
    listProducts(): Promise<Array<Product>>;
    listUserInvoices(user: Principal): Promise<Array<Invoice>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateProduct(product: Product): Promise<void>;
}
