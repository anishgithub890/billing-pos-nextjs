# Fincore POS - Modern Next.js Point of Sale System

A modern, responsive Point of Sale (POS) system built with Next.js 14, TypeScript, and Tailwind CSS. This application provides comprehensive billing, inventory management, and reporting capabilities for retail businesses.

## 🚀 Features

### Core Functionality
- **Sales Management** - Create, edit, and manage sales invoices
- **Return Management** - Handle product returns and credit bills
- **Receipt Management** - Generate and manage receipts
- **Dashboard Analytics** - Real-time sales data with charts and reports
- **Profile Management** - User profile and permission management

### Technical Features
- **Modern UI/UX** - Built with Tailwind CSS for responsive design
- **Type Safety** - Full TypeScript implementation
- **Form Validation** - React Hook Form with Zod validation
- **State Management** - React Context for authentication and data
- **API Integration** - RESTful API integration with error handling
- **Print Support** - Built-in print functionality for invoices and receipts

### Business Features
- **Multi-payment Support** - Cash, card, credit, and gift payments
- **Tax Calculation** - Configurable VAT and tax handling
- **Rounding Options** - Flexible rounding configuration
- **Customer Management** - Customer database with credit tracking
- **Inventory Integration** - Product catalog with pricing
- **Role-based Permissions** - Granular access control
- **Multi-currency Support** - Extensive currency support

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: Heroicons
- **Notifications**: React Hot Toast
- **Date Handling**: date-fns

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd billing-pos-nextjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://your-api-url/api/
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (protected)/       # Protected routes requiring authentication
│   │   ├── dashboard/     # Dashboard with analytics
│   │   ├── sales/         # Sales management
│   │   ├── returns/       # Return management
│   │   ├── receipts/      # Receipt management
│   │   └── profile/       # User profile
│   ├── login/             # Authentication page
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
│   ├── ui/               # Basic UI components
│   └── layout/           # Layout components
├── contexts/             # React Context providers
├── lib/                  # Utility functions and API client
└── types/                # TypeScript type definitions
```

## 🔧 Configuration

### API Configuration
The application connects to a backend API. Update the `NEXT_PUBLIC_API_URL` environment variable to point to your API server.

### Authentication
The app uses token-based authentication with localStorage for persistence. Users are redirected to login if not authenticated.

### Permissions
User permissions are managed through the backend and control access to various features:
- Dashboard access
- Item creation
- Rate changes
- Credit sales
- Credit entry
- Previous edit access

## 📱 Usage

### Sales Management
1. Navigate to the Sales page
2. Add items to the invoice
3. Configure payment methods
4. Save and optionally print the invoice

### Returns Management
1. Go to the Returns page
2. Select a customer (for credit returns)
3. Add return items
4. Process the return

### Dashboard
- View sales analytics with interactive charts
- Filter data by date ranges
- Monitor key performance indicators

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## 🔒 Security

- Token-based authentication
- Protected routes with middleware
- Input validation and sanitization
- HTTPS enforcement in production

## 📊 Performance

- Server-side rendering (SSR)
- Static generation where possible
- Optimized bundle size
- Lazy loading for better performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔄 Migration from Angular

This Next.js application is a modern rewrite of an Angular-based POS system, featuring:
- Improved performance and user experience
- Modern React patterns and hooks
- Better TypeScript integration
- Responsive design
- Enhanced developer experience

The migration maintains all original functionality while providing a more maintainable and scalable codebase.