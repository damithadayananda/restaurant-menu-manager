export interface User {
    id: string;
    username: string;
    role: 'admin' | 'user';
    isApproved: boolean;
    isEnabled: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Category {
    id: string;
    name: string;
    imageUrl: string;
    enabled: boolean;
    createdAt: string;
}

export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    categoryId: string;
    enabled: boolean;
    createdAt: string;
}

export interface Order {
    id: string;
    tableNumber: string;
    items: {
        itemId: string;
        quantity: number;
        name: string;
        price: number;
    }[];
    total: number;
    status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    createdAt: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface CartItem {
    item: MenuItem;
    quantity: number;
}

export interface OpeningHour {
    day: string;
    openTime: string;
    closeTime: string;
    isClosed: boolean;
}

export interface ContactInfo {
    phone: string;
    email: string;
    address: string;
    location: string;
}

export interface SocialLinks {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
}

export interface CustomerPageSettings {
    heroText: string;
    logoUrl: string;
    restaurantName: string;
    openingHours: OpeningHour[];
    contactInfo: ContactInfo;
    socialLinks: SocialLinks;
    updatedAt: string;
} 