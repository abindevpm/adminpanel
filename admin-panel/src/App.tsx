import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Droplets,
  Package,
  Users,
  Wrench,
  IndianRupee,
} from 'lucide-react';
import { db, isFirebaseConfigured } from './firebase';
import type {
  DealerStatus,
  DealerUser,
  Order,
  OrderStatus,
  ServiceBooking,
  ServiceStatus,
} from './types';
import './App.css';

type Tab = 'orders' | 'dealers' | 'service';

const DEMO_ORDERS: Order[] = [
  {
    id: 'ORD-482910',
    orderNumber: 'ORD-482910',
    userId: 'demo-customer-01',
    userName: 'Karthik Sundaram',
    userEmail: 'customer@aquapure.in',
    userPhone: '+91 9840012345',
    userRole: 'Customer',
    isBulkOrder: false,
    items: [{ name: 'AquaPure Pro RO+UV+UF 12L', quantity: 1, unitPrice: 14999 }],
    totalAmount: 14999,
    paymentId: 'pay_test_demo01',
    paymentMethod: 'Razorpay Test',
    paymentStatus: 'Paid',
    address: {
      fullAddress: 'Anna Salai, Saidapet, Chennai',
      city: 'Chennai',
      pincode: '600015',
    },
    status: 'Placed',
    createdAt: new Date().toISOString(),
  },
];

const DEMO_DEALERS: DealerUser[] = [
  {
    uid: 'demo-dealer-01',
    name: 'Ramesh Water Solutions',
    email: 'dealer@aquapure.in',
    phone: '+91 9876543210',
    role: 'Dealer',
    dealerStatus: 'pending',
    companyName: 'Ramesh Aqua Distributors Pvt Ltd',
    gstNumber: '33AABCU9603R1ZM',
    createdAt: new Date().toISOString(),
  },
];

const DEMO_SERVICES: ServiceBooking[] = [
  {
    id: 'SRV-10421',
    ticketNumber: 'SRV-10421',
    userName: 'Karthik Sundaram',
    userPhone: '+91 9840012345',
    serviceType: 'RO Installation',
    productName: 'AquaPure Pro RO+UV+UF 12L',
    preferredDate: 'Tomorrow, 10:00 AM',
    address: 'Saidapet, Chennai 600015',
    notes: 'Kitchen wall mounting',
    status: 'Open',
    createdAt: new Date().toISOString(),
  },
];

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<Order[]>(isFirebaseConfigured ? [] : DEMO_ORDERS);
  const [dealers, setDealers] = useState<DealerUser[]>(isFirebaseConfigured ? [] : DEMO_DEALERS);
  const [services, setServices] = useState<ServiceBooking[]>(
    isFirebaseConfigured ? [] : DEMO_SERVICES
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => setOrders(snap.docs.map((d) => d.data() as Order))
    );

    const unsubDealers = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'Dealer')),
      (snap) => setDealers(snap.docs.map((d) => d.data() as DealerUser))
    );

    const unsubServices = onSnapshot(
      query(collection(db, 'serviceBookings'), orderBy('createdAt', 'desc')),
      (snap) => setServices(snap.docs.map((d) => d.data() as ServiceBooking))
    );

    return () => {
      unsubOrders();
      unsubDealers();
      unsubServices();
    };
  }, []);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: new Date().toISOString(),
      });
    } else {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
  };

  const updateDealerStatus = async (uid: string, dealerStatus: DealerStatus) => {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', uid), { dealerStatus });
    } else {
      setDealers((prev) =>
        prev.map((d) => (d.uid === uid ? { ...d, dealerStatus } : d))
      );
    }
  };

  const updateServiceStatus = async (id: string, status: ServiceStatus) => {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'serviceBookings', id), { status });
    } else {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingDealers = dealers.filter((d) => d.dealerStatus === 'pending').length;

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Droplets size={22} />
          </div>
          <div>
            <h1>AquaPure Admin Panel</h1>
            <p>Real-Time Orders, Dealer Approvals & Service Desk</p>
          </div>
        </div>

        <div className={`sync-badge ${isFirebaseConfigured ? 'sync-live' : 'sync-demo'}`}>
          <span className="dot" />
          {isFirebaseConfigured ? 'Firestore Live Sync' : 'Demo Mode (Add .env for Live)'}
        </div>
      </header>

      <main className="container">
        <section className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Orders</div>
              <div className="stat-val">{orders.length}</div>
            </div>
            <Package size={28} color="#0284c7" />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Revenue</div>
              <div className="stat-val">₹{totalRevenue.toLocaleString('en-IN')}</div>
            </div>
            <IndianRupee size={28} color="#16a34a" />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Pending Dealers</div>
              <div className="stat-val">{pendingDealers}</div>
            </div>
            <Users size={28} color="#d97706" />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Service Tickets</div>
              <div className="stat-val">{services.length}</div>
            </div>
            <Wrench size={28} color="#6366f1" />
          </div>
        </section>

        <nav className="tabs">
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={16} /> Orders ({orders.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'dealers' ? 'active' : ''}`}
            onClick={() => setActiveTab('dealers')}
          >
            <Users size={16} /> Dealers ({dealers.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'service' ? 'active' : ''}`}
            onClick={() => setActiveTab('service')}
          >
            <Wrench size={16} /> Service Desk ({services.length})
          </button>
        </nav>

        {activeTab === 'orders' && (
          <section className="panel">
            <div className="panel-head">
              <h2>Live Orders (Auto-updates without refresh)</h2>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer / Dealer</th>
                    <th>Items</th>
                    <th>Total & Payment</th>
                    <th>Delivery Address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty">
                        No orders yet. Place an order from the mobile app to see it appear live!
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.orderNumber}</strong>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                            {new Date(order.createdAt).toLocaleString()}
                          </div>
                        </td>
                        <td>
                          <strong>{order.userName}</strong>
                          <div style={{ marginTop: 4 }}>
                            <span
                              className={`pill ${
                                order.isBulkOrder ? 'pill-amber' : 'pill-blue'
                              }`}
                            >
                              {order.userRole} {order.isBulkOrder ? '• BULK' : ''}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                            {order.userPhone}
                          </div>
                        </td>
                        <td>
                          {order.items.map((it, idx) => (
                            <div key={idx}>
                              {it.name} × {it.quantity}
                            </div>
                          ))}
                        </td>
                        <td>
                          <strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                            {order.paymentMethod} • {order.paymentId}
                          </div>
                        </td>
                        <td style={{ maxWidth: 220 }}>{order.address?.fullAddress}</td>
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                          >
                            {(['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'] as OrderStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'dealers' && (
          <section className="panel">
            <div className="panel-head">
              <h2>Dealer Applications & B2B Approvals</h2>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Dealer Name & Company</th>
                    <th>Contact</th>
                    <th>GST Number</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dealers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty">
                        No dealer registrations yet.
                      </td>
                    </tr>
                  ) : (
                    dealers.map((dealer) => (
                      <tr key={dealer.uid}>
                        <td>
                          <strong>{dealer.name}</strong>
                          <div style={{ fontSize: 12, color: '#475569' }}>
                            {dealer.companyName || '—'}
                          </div>
                        </td>
                        <td>
                          <div>{dealer.email}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{dealer.phone}</div>
                        </td>
                        <td>{dealer.gstNumber || 'N/A'}</td>
                        <td>
                          <span
                            className={`pill ${
                              dealer.dealerStatus === 'approved'
                                ? 'pill-green'
                                : dealer.dealerStatus === 'rejected'
                                ? 'pill-red'
                                : 'pill-amber'
                            }`}
                          >
                            {(dealer.dealerStatus || 'pending').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group">
                            <button
                              className="btn-sm btn-approve"
                              onClick={() => updateDealerStatus(dealer.uid, 'approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="btn-sm btn-reject"
                              onClick={() => updateDealerStatus(dealer.uid, 'rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'service' && (
          <section className="panel">
            <div className="panel-head">
              <h2>Service & AMC Desk</h2>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ticket #</th>
                    <th>Customer</th>
                    <th>Service & Product</th>
                    <th>Preferred Slot & Address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty">
                        No service requests yet.
                      </td>
                    </tr>
                  ) : (
                    services.map((srv) => (
                      <tr key={srv.id}>
                        <td>
                          <strong>{srv.ticketNumber}</strong>
                        </td>
                        <td>
                          <strong>{srv.userName}</strong>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{srv.userPhone}</div>
                        </td>
                        <td>
                          <strong>{srv.serviceType}</strong>
                          <div style={{ fontSize: 12, color: '#475569' }}>{srv.productName}</div>
                        </td>
                        <td>
                          <div>{srv.preferredDate}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{srv.address}</div>
                        </td>
                        <td>
                          <select
                            value={srv.status}
                            onChange={(e) =>
                              updateServiceStatus(srv.id, e.target.value as ServiceStatus)
                            }
                          >
                            {(['Open', 'Technician Assigned', 'In Progress', 'Resolved'] as ServiceStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
