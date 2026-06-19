# HomeGenie - All-in-One Home Service Platform

HomeGenie is a comprehensive web application that connects customers with skilled workers (Welders, Plumbers, Electricians, Painters) and provides an integrated e-commerce platform for purchasing related products.

## Features

### User Authentication
- **Customer Registration**: Register with username, password, state, and district
- **Worker Registration**: Register with username, password, profession, state, and district
- **Login**: Unified login for customers, workers, and admins

### Customer Module
- **Home Page**: Browse service categories and product categories
- **Find Workers**: Search and view worker profiles by profession
- **Service Booking**: Book services with date, time, and address
- **My Bookings**: Track all service bookings
- **Product Shopping**: Browse and purchase products by category
- **Shopping Cart**: Add products to cart and checkout
- **Checkout**: Multi-step checkout with shipping and payment options
- **Payment Options**: Cash on Delivery, Credit/Debit Card, UPI
- **Product to Service**: Link product payments to service bookings
- **Transaction History**: View all financial transactions
- **Profile Management**: Update customer profile information
- **Notifications**: View platform notifications

### Worker Module
- **Home Dashboard**: Welcome page with quick access to main features
- **My Profile**: Update profile, services, profession, contact, and availability
- **My Bookings**: View and manage booking requests (Accept/Reject)
- **Payments**: View received payments with filtering options
- **Payment Details**: Detailed view of individual transactions
- **Notifications**: View booking requests and payment confirmations

### Admin Module
- **Dashboard**: Overview of key metrics (customers, workers, bookings, sales)
- **Recent Worker Applications**: Widget showing pending worker sign-ups
- **User Management**: Add, edit, delete, and approve customer/worker accounts
- **Service & Product Management**: Manage service categories and product listings
- **Reports & Analytics**: View user growth, booking trends, and sales performance
- **System Settings**: Configure currency, timezone, and user permissions

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory
2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Default Admin Account

To test the admin features, you can create an admin account by:
1. Registering a new user through the registration form
2. Manually editing localStorage or adding this to your browser console:

```javascript
const users = JSON.parse(localStorage.getItem('users') || '[]');
users.push({
  id: 'admin1',
  username: 'admin',
  password: 'admin123',
  role: 'admin'
});
localStorage.setItem('users', JSON.stringify(users));
```

Then login with:
- Username: `admin`
- Password: `admin123`
- Role: `Admin`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.jsx       # Main layout with header navigation
│   ├── ProtectedRoute.jsx  # Route protection component
│   └── CartNotification.jsx  # Cart notification popup
├── contexts/            # React Context providers
│   ├── AuthContext.jsx  # Authentication state management
│   └── CartContext.jsx  # Shopping cart state management
├── pages/
│   ├── auth/           # Authentication pages
│   ├── customer/       # Customer module pages
│   ├── worker/         # Worker module pages
│   └── admin/          # Admin module pages
└── App.jsx             # Main app component with routing
```

## Technology Stack

- **React 19**: UI library
- **React Router DOM 7**: Routing
- **Vite**: Build tool and dev server
- **CSS3**: Styling with modern CSS features

## Data Storage

The application uses browser localStorage for data persistence. All data is stored locally in the browser, including:
- User accounts
- Bookings
- Products
- Orders
- Transactions
- Notifications

## Features in Detail

### Service Categories
- Welder
- Painter
- Plumber
- Electrician

### Product Categories
- Welds
- Electronics
- Plumbing
- Paints

### Payment Flow
1. **Standard Checkout**: Add products to cart → Checkout → Shipping → Payment → Order Review
2. **Payment on Service**: Buy Now → Link to Service Booking → Payment linked to service

### Currency
All financial figures are displayed in Indian Rupees (Rs.)

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

## Notes

- This is a frontend-only application using localStorage for data persistence
- In a production environment, you would need a backend API for data management
- Images are currently using placeholder URLs from Unsplash
- All user data is stored in browser localStorage

## License

This project is created for demonstration purposes.
