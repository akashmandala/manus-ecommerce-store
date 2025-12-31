# Manus E-commerce Store

A full-stack, production-ready e-commerce application built with React, Express, Drizzle ORM, and Stripe payment processing. Features an elegant, responsive design with comprehensive product catalog, shopping cart management, and secure checkout functionality.

## 🎯 Features

### Customer-Facing Features
- **Product Catalog**: Browse products with advanced filtering, search, and category navigation
- **Product Details**: High-quality product pages with image galleries, descriptions, and pricing
- **Shopping Cart**: Full cart management with add, remove, and quantity adjustment
- **Checkout Process**: Streamlined checkout with address validation and order summary
- **Stripe Payment Integration**: Secure payment processing with multiple payment methods
- **Order Tracking**: Order history and status tracking for customers
- **Responsive Design**: Optimized for mobile, tablet, and desktop devices

### Technical Features
- **Type-Safe API**: tRPC for end-to-end type safety between frontend and backend
- **Database**: MySQL with Drizzle ORM for type-safe queries
- **Authentication**: Manus OAuth integration for user management
- **Payment Processing**: Stripe Checkout for secure payments
- **Form Validation**: Zod schema validation for all user inputs
- **Real-time Updates**: React Query for efficient data fetching and caching

## 🛠 Tech Stack

### Frontend
- **React 19** - UI framework
- **Tailwind CSS 4** - Utility-first CSS
- **Wouter** - Lightweight routing
- **tRPC Client** - Type-safe API client
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Lucide React** - Icon library

### Backend
- **Express 4** - Web server
- **tRPC 11** - RPC framework
- **Drizzle ORM** - Type-safe database queries
- **MySQL 2** - Database driver
- **Stripe SDK** - Payment processing
- **Jose** - JWT handling

### Development
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Vitest** - Testing framework
- **Prettier** - Code formatting

## 📋 Project Structure

```
manus-ecommerce-store/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── lib/           # Utilities and tRPC client
│   │   ├── contexts/      # React contexts
│   │   └── App.tsx        # Main app component
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── routers/           # tRPC routers
│   ├── stripe.ts          # Stripe integration
│   ├── db.ts              # Database queries
│   ├── routers.ts         # Main router
│   └── _core/             # Core server utilities
├── drizzle/               # Database schema and migrations
├── shared/                # Shared types and constants
└── package.json           # Dependencies
```

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- pnpm 10+
- MySQL database
- Stripe account (for payment processing)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/akashmandala/manus-ecommerce-store.git
cd manus-ecommerce-store
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**
Create a `.env.local` file with:
```env
DATABASE_URL=mysql://user:password@localhost:3306/ecommerce
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

4. **Set up the database**
```bash
pnpm db:push
```

5. **Start the development server**
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## 📱 Pages & Routes

### Customer Pages
- `/` - Home page with featured products
- `/shop` - Product catalog with filtering
- `/product/:id` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Checkout form
- `/payment/:orderId` - Stripe payment page
- `/order-confirmation/:orderId` - Order confirmation
- `/orders` - Order history (protected)

## 💳 Stripe Integration

### Test Mode
Use the test card number `4242 4242 4242 4242` with any future date and any CVC to test payments.

### Payment Flow
1. User adds items to cart
2. Proceeds to checkout and fills shipping/billing info
3. Creates order in database
4. Redirected to payment page
5. Clicks "Proceed to Checkout" to open Stripe's secure checkout
6. After successful payment, redirected to order confirmation
7. Order status is updated and tracked

### Webhook Handling
The application includes webhook handling at `/api/stripe/webhook` for:
- `checkout.session.completed` - Order payment confirmation
- `payment_intent.succeeded` - Payment success tracking

## 🗄 Database Schema

### Tables
- **users** - User accounts with authentication
- **products** - Product catalog
- **categories** - Product categories
- **product_images** - Product image gallery
- **cart_items** - Shopping cart items
- **orders** - Customer orders
- **order_items** - Items in orders
- **inventory** - Product stock management

## 🧪 Testing

Run tests with:
```bash
pnpm test
```

## 📦 Building for Production

```bash
pnpm build
pnpm start
```

## 🎨 Design System

The application features an elegant, sophisticated design with:
- **Color Palette**: OKLCH-based colors for modern aesthetics
- **Typography**: Playfair Display for headings, Inter for body text
- **Components**: Custom-styled components with Tailwind CSS
- **Animations**: Smooth transitions and hover effects
- **Responsive**: Mobile-first design approach

## 🔐 Security

- **Type Safety**: End-to-end type safety with TypeScript and tRPC
- **Input Validation**: Zod schema validation on all inputs
- **Authentication**: Secure OAuth integration with Manus
- **Payment Security**: PCI-compliant Stripe integration
- **HTTPS**: Secure communication in production
- **CORS**: Properly configured cross-origin requests

## 📈 Performance

- **Code Splitting**: Automatic code splitting with Vite
- **Lazy Loading**: Route-based code splitting
- **Caching**: React Query for efficient data caching
- **Optimized Images**: Responsive image handling
- **Database Indexing**: Optimized database queries with Drizzle

## 🚧 Future Enhancements

- Admin dashboard for product and order management
- AI image generation for product mockups
- Email notifications for orders
- Wishlist functionality
- Product reviews and ratings
- Inventory management system
- Multiple payment methods
- Subscription products
- Analytics and reporting

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Manus
