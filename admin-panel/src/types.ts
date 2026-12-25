export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export type DealerStatus = 'pending' | 'approved' | 'rejected';

export type ServiceStatus =
  | 'Open'
  | 'Technician Assigned'
  | 'In Progress'
  | 'Resolved';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  userRole: 'Customer' | 'Dealer' | 'Admin';
  isBulkOrder: boolean;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  paymentId: string;
  paymentMethod: string;
  paymentStatus: string;
  address: {
    fullAddress: string;
    city: string;
    pincode: string;
  };
  status: OrderStatus;
  createdAt: string;
}

export interface DealerUser {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'Dealer';
  dealerStatus?: DealerStatus;
  companyName?: string;
  gstNumber?: string;
  createdAt: string;
}

export interface ServiceBooking {
  id: string;
  ticketNumber: string;
  userName: string;
  userPhone: string;
  serviceType: string;
  productName: string;
  preferredDate: string;
  address: string;
  notes: string;
  status: ServiceStatus;
  createdAt: string;
}
