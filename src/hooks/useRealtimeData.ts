import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import type { User, Seller, Book, SellerRequest } from '../types';

// Helper to convert Firestore timestamp or date string to milliseconds
const parseDate = (val: any) => {
  if (!val) return 0;
  if (typeof val.toMillis === 'function') return val.toMillis();
  if (typeof val.toDate === 'function') return val.toDate().getTime();
  if (val.seconds) return val.seconds * 1000;
  const d = new Date(val);
  return isNaN(d.getTime()) ? 0 : d.getTime();
};

export function useRealtimeData() {
  const [users, setUsers] = useState<User[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [sellerRequests, setSellerRequests] = useState<SellerRequest[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);

    // Listen to users collection
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as User[];
        // Sort users by registration date (latest first)
        list.sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt));
        setUsers(list);
      },
      (err) => {
        console.error('Error fetching users: ', err);
        setError(err);
      }
    );

    // Listen to sellers collection
    const unsubSellers = onSnapshot(
      collection(db, 'sellers'),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Seller[];
        // Sort sellers by creation date (latest first)
        list.sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt));
        setSellers(list);
      },
      (err) => {
        console.error('Error fetching sellers: ', err);
        setError(err);
      }
    );

    // Listen to books collection
    const unsubBooks = onSnapshot(
      collection(db, 'books'),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Book[];
        // Sort books by creation date (latest first)
        list.sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt));
        setBooks(list);
      },
      (err) => {
        console.error('Error fetching books: ', err);
        setError(err);
      }
    );

    // Listen to seller requests collection
    const unsubRequests = onSnapshot(
      collection(db, 'seller_requests'),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as SellerRequest[];
        // Sort seller requests by creation date (latest first)
        list.sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt));
        setSellerRequests(list);
      },
      (err) => {
        console.error('Error fetching seller requests: ', err);
        setError(err);
      }
    );

    // Listen to orders collection
    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        list.sort((a: any, b: any) => parseDate(b.createdAt) - parseDate(a.createdAt));
        setOrders(list);
      },
      (err) => {
        console.error('Error fetching orders: ', err);
        setError(err);
      }
    );

    // Set loading false once listeners resolve initial snapshots
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);

    return () => {
      unsubUsers();
      unsubSellers();
      unsubBooks();
      unsubRequests();
      unsubOrders();
      clearTimeout(timer);
    };
  }, []);

  return {
    users,
    sellers,
    books,
    orders,
    sellerRequests,
    loading: loading && users.length === 0 && sellers.length === 0 && books.length === 0 && sellerRequests.length === 0,
    error,
  };
}
