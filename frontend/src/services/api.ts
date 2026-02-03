import axios from 'axios';
import { Category, MenuItem, Order, User, CustomerPageSettings } from '../types';

const API_URL = 'http://localhost:8080/api/v1';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth API
export const login = (username: string, password: string) =>
    api.post('/public/auth/login', { username, password });

export const register = (username: string, password: string, role: string = 'user') =>
    api.post('/public/auth/register', { username, password, role });

export const getCurrentUser = () => api.get<User>('/auth/me');

// Categories API
export const getCategories = () => api.get<Category[]>('/categories');
export const getPublicCategories = () => api.get<Category[]>('/public/categories');
export const createCategory = (data: { name: string; imageUrl: string }) =>{
    console.log(data)
    api.post<Category>('/categories', data);
}
export const updateCategory = (categoryId: string, data: { name: string; imageUrl: string; enabled: boolean }) =>
    api.put<Category>(`/categories/${categoryId}`, data);
export const deleteCategory = (categoryId: string) => api.delete(`/categories/${categoryId}`);

// Menu Items API
export const getMenuItems = async (categoryId: string): Promise<MenuItem[]> => {
    try {
        const response = await api.get<MenuItem[]>(
            categoryId ? `/categories/${categoryId}/items` : '/items'
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching menu items:', error);
        throw error;
    }
};

export const getEnabledMenuItems = async (categoryId: string): Promise<MenuItem[]> => {
    try {
        const response = await api.get<MenuItem[]>(`/public/categories/${categoryId}/items/enabled`);
        return response.data;
    } catch (error) {
        console.error('Error fetching enabled menu items:', error);
        throw error;
    }
};

export const createMenuItem = (data: {
    categoryId: string;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    enabled?: boolean;
}) => api.post<MenuItem>('/items', data);

export const updateMenuItem = (
    itemId: string,
    data: {
        categoryId?: string;
        name?: string;
        description?: string;
        imageUrl?: string;
        price?: number;
        enabled?: boolean;
    }
) => api.put<MenuItem>(`/items/${itemId}`, data);

export const deleteMenuItem = (itemId: string) => api.delete(`/items/${itemId}`);

// Orders API
export const getOrders = () => api.get<Order[]>('/orders');
export const createOrder = (data: { 
    tableNumber: string;
    items: { 
        itemId: string; 
        quantity: number;
        name: string;
        price: number;
    }[] 
}) => api.post<Order>('/public/orders', data);
export const updateOrderStatus = (orderId: string, status: Order['status']) =>
    api.put<Order>(`/orders/${orderId}/status`, { status });
export const getActiveOrders = () => api.get<Order[]>('/orders/active');
export const getOrdersByStatus = (status: Order['status']) => api.get<Order[]>(`/orders/status/${status}`);

// Users API
export const getUsers = () => api.get<User[]>('/admin/users');
export const getPendingUsers = () => api.get<User[]>('/admin/users/pending');
export const approveUser = (userId: string) => api.post(`/admin/users/${userId}/approve`);
export const rejectUser = (userId: string) => api.post(`/admin/users/${userId}/reject`);
export const updateUserRole = (userId: string, role: string) => api.put(`/admin/users/${userId}/role`, { role });
export const updateUserStatus = (userId: string, isEnabled: boolean) => api.put(`/admin/users/${userId}/status`, { isEnabled });

export const getCustomerPageSettings = () => {
    return api.get<CustomerPageSettings>('/public/settings/customer-page');
};

export const updateCustomerPageSettings = (data: CustomerPageSettings) => {
    return api.put<CustomerPageSettings>('/admin/settings/customer-page', data);
};

export default api; 