import { Timestamp } from 'firebase/firestore';

export interface SellerRequest {
    id: string;
    fullName: string;
    shopName: string;
    email: string;
    phone: string;
    cnic: string;
    address: string;
    shopType: string;
    password?: string; // Password from request form (stored temporarily for account creation)
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Timestamp;
    authUserId?: string; // Firebase Auth user ID (set when approved)
}

export interface User {
    id: string;
    fullName: string;
    email: string;
    phone?: string;
    status: 'active' | 'suspended';
    createdAt: any;
    role?: 'user' | 'admin';
}

export interface Seller {
    id: string;
    fullName: string;
    shopName: string;
    email: string;
    phone: string;
    cnic: string;
    address: string;
    shopType: string;
    status: 'active' | 'suspended';
    createdAt: any;
    approvedAt?: any;
    listedBooksCount?: number;
}

export interface Book {
    id: string;
    title: string;
    author: string;
    originalPrice: number;
    sellerPrice: number;
    buyerPrice: number;
    condition: 'New' | 'Like New' | 'Very Good' | 'Good' | 'Fair';
    category: string;
    ownerId: string;
    ownerName: string;
    buyerId?: string;
    status: 'available' | 'sold' | 'archived';
    createdAt: any;
    imageUrl?: string;
    description?: string;
}
