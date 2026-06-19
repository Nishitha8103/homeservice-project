import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import CartNotification from './components/CartNotification';
import Layout from './components/Layout';

// Landing page
import Landing from './pages/Landing';
import About from './pages/About';
import FeatureDetail from './pages/FeatureDetail';
import ServiceDetail from './pages/ServiceDetail';

// Auth pages
import Login from './pages/auth/Login';
import RegisterCustomer from './pages/auth/RegisterCustomer';
import RegisterWorker from './pages/auth/RegisterWorker';
import OAuthCallback from './pages/auth/OAuthCallback';

// Customer pages
import CustomerHome from './pages/customer/CustomerHome';
import WorkerList from './pages/customer/WorkerList';
import WorkerProfile from './pages/customer/WorkerProfile';
import BookService from './pages/customer/BookService';
import BookingConfirmation from './pages/customer/BookingConfirmation';
import Payment from './pages/customer/Payment';
import MyBookings from './pages/customer/MyBookings';
import ProductList from './pages/customer/ProductList';
import ProductDetail from './pages/customer/ProductDetail';
import ProductPayment from './pages/customer/ProductPayment';
import ShippingInformation from './pages/customer/ShippingInformation';
import PaymentDetails from './pages/customer/PaymentDetails';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import OrderReview from './pages/customer/OrderReview';
import CustomerProfile from './pages/customer/CustomerProfile';
const ManageAddresses = React.lazy(() => import('./pages/customer/ManageAddresses'));
const ChangeAddress = React.lazy(() => import('./pages/customer/ChangeAddress'));
import MyReviews from './pages/customer/MyReviews';
import Wishlist from './pages/customer/Wishlist';
import TransactionHistory from './pages/customer/TransactionHistory';
import CustomerNotifications from './pages/customer/CustomerNotifications';
import SavedCards from './pages/customer/SavedCards';
import SavedUPI from './pages/customer/SavedUPI';
import RateProduct from './pages/customer/RateProduct';
import OrderDetails from './pages/customer/OrderDetails';

// Worker pages
import WorkerHome from './pages/worker/WorkerHome';
import WorkerProfilePage from './pages/worker/WorkerProfile';
import WorkerBookings from './pages/worker/WorkerBookings';
import WorkerPayments from './pages/worker/WorkerPayments';
import PaymentDetail from './pages/worker/PaymentDetail';
import WorkerNotifications from './pages/worker/WorkerNotifications';
import WorkerTransactionHistory from './pages/worker/WorkerTransactionHistory';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ServiceProductManagement from './pages/admin/ServiceProductManagement';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import ProductOrders from './pages/admin/ProductOrders';
import TransactionManagement from './pages/admin/TransactionManagement';
import AdminNotifications from './pages/admin/AdminNotifications';

import './App.css';

import SplashScreen from './components/SplashScreen';

function App() {
  const [showSplash, setShowSplash] = React.useState(true);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <CartNotification />
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<Landing />} />
            <Route path="/features/:featureId" element={<FeatureDetail />} />
            <Route path="/service/:serviceId" element={<ServiceDetail />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register/customer" element={<RegisterCustomer />} />
            <Route path="/register/worker" element={<RegisterWorker />} />
            <Route path="/auth/callback" element={<OAuthCallback />} />
            <Route path="/about" element={<About />} />

            {/* Customer Routes */}
            <Route
              path="/customer/home"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/workers/:profession"
              element={
                <ProtectedRoute requiredRole="customer">
                  <WorkerList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/worker/:workerId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <WorkerProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/book-service/:workerId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <BookService />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/booking-confirmation/:bookingId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <BookingConfirmation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/payment/:bookingId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/my-bookings"
              element={
                <ProtectedRoute requiredRole="customer">
                  <MyBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/products/:category"
              element={
                <ProtectedRoute requiredRole="customer">
                  <ProductList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/product/:productId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <ProductDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/product-payment/:productId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <ProductPayment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/shipping/:productId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <ShippingInformation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/payment-details/:productId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <PaymentDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/cart"
              element={
                <ProtectedRoute requiredRole="customer">
                  <Cart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/checkout"
              element={
                <ProtectedRoute requiredRole="customer">
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/order-review/:orderId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <OrderReview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/addresses"
              element={
                <ProtectedRoute requiredRole="customer">
                  <React.Suspense fallback={<Layout>Loading...</Layout>}>
                    <ManageAddresses />
                  </React.Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/transaction-history"
              element={
                <ProtectedRoute requiredRole="customer">
                  <TransactionHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/reviews"
              element={
                <ProtectedRoute requiredRole="customer">
                  <MyReviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/wishlist"
              element={
                <ProtectedRoute requiredRole="customer">
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/notifications"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerNotifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/saved-cards"
              element={
                <ProtectedRoute requiredRole="customer">
                  <SavedCards />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/saved-upi"
              element={
                <ProtectedRoute requiredRole="customer">
                  <SavedUPI />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/rate-product/:productId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <RateProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/order-details/:orderId/:itemId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <OrderDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/change-address/:orderId"
              element={
                <ProtectedRoute requiredRole="customer">
                  <React.Suspense fallback={<Layout>Loading...</Layout>}>
                    <ChangeAddress />
                  </React.Suspense>
                </ProtectedRoute>
              }
            />

            {/* Worker Routes */}
            <Route
              path="/worker/home"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/my-profile"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/my-bookings"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/payments"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerPayments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/payment/:paymentId"
              element={
                <ProtectedRoute requiredRole="worker">
                  <PaymentDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/notifications"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerNotifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/transaction-history"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerTransactionHistory />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/services-products"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ServiceProductManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/product-orders"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ProductOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/transactions"
              element={
                <ProtectedRoute requiredRole="admin">
                  <TransactionManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminNotifications />
                </ProtectedRoute>
              }
            />

          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;