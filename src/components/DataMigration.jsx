import { useState, useEffect } from 'react';
import { supabase } from '../supabase';

const DataMigration = ({ onClose }) => {
    const [status, setStatus] = useState('idle'); // idle, migrating, completed, error
    const [progress, setProgress] = useState({ bookings: 0, orders: 0 });
    const [log, setLog] = useState([]);

    const addLog = (msg) => setLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);

    const migrateData = async () => {
        setStatus('migrating');
        addLog('Starting migration...');

        try {
            // Migrate Bookings
            const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            if (localBookings.length > 0) {
                addLog(`Found ${localBookings.length} bookings in localStorage. Migrating...`);

                const bookingsToInsert = localBookings.map(b => ({
                    customer_id: b.customerId,
                    customer_name: b.customerName,
                    customer_phone: b.customerPhone,
                    worker_id: b.workerId,
                    worker_name: b.workerName,
                    profession: b.profession,
                    service_date: b.serviceDate,
                    service_time: b.serviceTime,
                    address: b.address,
                    description: b.description,
                    status: b.status,
                    payment_id: b.paymentId,
                    created_at: b.createdAt
                }));

                const { error: bError } = await supabase.from('bookings').upsert(bookingsToInsert, { onConflict: 'id' });
                if (bError) throw bError;

                setProgress(prev => ({ ...prev, bookings: localBookings.length }));
                addLog('Bookings migrated successfully.');
            } else {
                addLog('No bookings found in localStorage.');
            }

            // Migrate Orders
            const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
            if (localOrders.length > 0) {
                addLog(`Found ${localOrders.length} orders in localStorage. Migrating...`);

                const ordersToInsert = localOrders.map(o => ({
                    customer_id: o.customerId === 'guest' ? null : o.customerId,
                    customer_name: o.customerName,
                    items: o.items,
                    shipping_info: o.shippingInfo,
                    total: o.total,
                    payment_method: o.paymentMethod,
                    razorpay_payment_id: o.razorpay_payment_id || o.paymentId,
                    status: o.status,
                    created_at: o.createdAt
                }));

                const { error: oError } = await supabase.from('orders').upsert(ordersToInsert, { onConflict: 'id' });
                if (oError) throw oError;

                setProgress(prev => ({ ...prev, orders: localOrders.length }));
                addLog('Orders migrated successfully.');
            } else {
                addLog('No orders found in localStorage.');
            }

            setStatus('completed');
            addLog('Migration finished successfully! You can now remove this component.');

            // Optional: Clear localStorage after successful migration
            // localStorage.removeItem('bookings');
            // localStorage.removeItem('orders');

        } catch (error) {
            console.error('Migration error:', error);
            setStatus('error');

            let userFriendlyMsg = error.message;
            if (error.message.includes('relation') || error.message.includes('not found')) {
                userFriendlyMsg = "Missing Database Tables. Please run the SQL queries in 'supabase_schema.sql' first in your Supabase SQL Editor.";
            }

            addLog(`Error: ${userFriendlyMsg}`);
        }
    };

    return (
        <div className="migration-container">
            <h2>Data Migration Tool</h2>
            <p className="migration-description">This tool moves your local bookings and orders to the Supabase database.</p>

            <div className="migration-actions">
                <button
                    onClick={migrateData}
                    disabled={status === 'migrating' || status === 'completed'}
                    className={`migration-btn ${status === 'completed' ? 'btn-success' : 'btn-primary'}`}
                >
                    {status === 'idle' && 'Start Migration'}
                    {status === 'migrating' && 'Migrating...'}
                    {status === 'completed' && 'Migration Completed'}
                    {status === 'error' && 'Retry Migration'}
                </button>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="migration-btn btn-outline"
                    >
                        Dismiss Tool
                    </button>
                )}
            </div>

            <div className="migration-progress-box">
                <h3>Progress</h3>
                <p>Bookings: {progress.bookings}</p>
                <p>Orders: {progress.orders}</p>

                <div className="migration-log-container">
                    <h4>Log:</h4>
                    <div className="migration-log-list">
                        {log.map((entry, i) => (
                            <div key={i}>{entry}</div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataMigration;
