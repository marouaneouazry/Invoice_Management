# Web Application for Invoice Management System
## Technical Documentation

---

## Table of Contents

1. [Project Context](#1-project-context)
2. [System Overview](#2-system-overview)
3. [Architecture](#3-architecture)
4. [Database Structure](#4-database-structure)
5. [Roles System](#5-roles-system)
6. [Invoice System Logic](#6-invoice-system-logic)
7. [PDF Generation](#7-pdf-generation)
8. [Dashboard](#8-dashboard)
9. [Security & Logic Rules](#9-security--logic-rules)
10. [React Architecture](#10-react-architecture)
11. [Business Logic Rules](#11-business-logic-rules)

---

## 1. Project Context

### 1.1 Introduction

This document provides comprehensive technical documentation for the "Web Application for Invoice Management System," a React-based mini-project developed as a university assignment. The application manages invoicing operations for a technology company specializing in computer hardware, telecommunications, video/audio equipment, and IT services.

### 1.2 Technology Stack

- **Frontend**: React JS (Functional Components with Hooks)
- **UI Framework**: Custom CSS-in-JS styling
- **Backend Database**: Firebase Realtime Database
- **Static Data Server**: JSON Server
- **PDF Generation**: jsPDF + jspdf-autotable
- **Authentication**: Firebase Authentication
- **State Management**: React Hooks (useState, useEffect, useContext)
- **Routing**: React Router DOM
- **HTTP Client**: Axios

### 1.3 Project Objectives

- Digitize invoice creation and management
- Automate financial calculations (HT, TVA, TTC)
- Provide role-based access control
- Enable real-time invoice status tracking
- Generate professional PDF invoices
- Monitor business performance through dashboards
- Ensure data security and integrity

---

## 2. System Overview

### 2.1 Key Features

**Client Management:**
- Create, view, edit, and delete client profiles
- Store contact information (name, email, phone, address)

**Article/Product Management:**
- Maintain product catalog with pricing
- Categorize products for organization
- Manage product availability and pricing

**Invoice Creation:**
- Dynamic invoice form with real-time calculations
- Support for multiple billing calculation methods
- Automatic tax (TVA) computation
- Line item management with quantity and discounts

**Payment Tracking:**
- Record deposit and collection dates
- Track payment methods (Cash, Bank Transfer, Check, Credit Card)
- Monitor invoice payment status (Pending, Paid, Rejected)

**PDF Generation:**
- Automatic generation of professional invoices
- Includes company branding, client info, itemized tables, totals
- Digital signature placeholder

**Admin Validation:**
- Two-tier approval system
- Admin can validate or reject invoices
- Edit restrictions based on validation status

**Analytics Dashboard:**
- Real-time KPIs for business performance
- Monthly revenue tracking with visual charts
- Top clients and products analysis
- Payment status distribution

---

## 3. Architecture

### 3.1 System Architecture Overview

```
┌─────────────────────────────────────────┐
│         PRESENTATION LAYER              │
│           (React Frontend)              │
└─────────────────────────────────────────┘
                    │
                    │ HTTP/REST + Firebase SDK
                    ↓
┌─────────────────────────────────────────┐
│         BUSINESS LOGIC LAYER            │
│           (Services Layer)              │
└─────────────────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────┐
│              DATA LAYER                 │
│  ┌──────────────┐  ┌──────────────┐    │
│  │   Firebase   │  │ JSON Server  │    │
│  │  Realtime DB │  │ (Static Data)│    │
│  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────┘
```

### 3.2 Frontend Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.js
│   ├── Sidebar.js
│   └── ProtectedRoute.js
├── contexts/           # React Context for global state
│   └── AuthContext.js
├── pages/              # Page-level components
│   ├── Login.js
│   ├── UserDashboard.js
│   ├── AdminDashboard.js
│   ├── Clients.js
│   ├── ClientForm.js
│   ├── ClientDetail.js
│   ├── Factures.js
│   ├── FactureDetail.js
│   ├── FactureForme.js
│   ├── AdminArticles.js
│   ├── AdminCategories.js
│   ├── AdminUsers.js
│   ├── AdminValidation.js
│   └── ArticleForm.js
├── services/           # API service layer
│   ├── firebaseService.js
│   └── jsonService.js
└── utils/              # Utility functions
    └── pdfGenerator.js
```

### 3.3 Routing System

```
/login              → Login page (public)
/*                  → Protected routes (authenticated)
  /                 → User Dashboard (default)
  /clients          → Client list
  /clients/:id      → Client detail
  /clientForm       → Client creation form
  /factures         → Invoice list
  /factures/:id     → Invoice detail
  /factureForme     → Invoice creation form
  /admin/dashboard  → Admin Dashboard
  /admin/articles   → Admin article management
  /admin/categories → Admin category management
  /admin/users      → Admin user management
  /admin/validation → Admin invoice validation
```

All routes except `/login` are protected by `ProtectedRoute` component.

### 3.4 Firebase Realtime Database

**Why Firebase:**
- Real-time synchronization
- No server setup required
- Built-in authentication
- Automatic scalability
- Offline capabilities
- Granular security rules

**Data Structure:**
```
facture-app-74ff4-default-rtdb.firebaseio.com/
├── clients/
│   └── {client_id}/ (nom, email, tel, adresse)
├── factures/
│   └── {facture_id}/ (number, date_creation, client_id, articles[], 
│                      total_ht, tva, total_ttc, statut, deposit_date, 
│                      collection_date, transfer_type, validated_by_admin, 
│                      calc_method, global_discount, comments)
├── articles/
│   └── {article_id}/ (designation, prix_unitaire, categorie_id)
├── categories/
│   └── {category_id}/ (nom)
└── users/
    └── {user_id}/ (name, email, role)
```

**Data Operations:**
- **Create**: `push()` + `set()`
- **Read**: `get()` + `child()`
- **Update**: `update()` or `set()`
- **Delete**: `remove()`

### 3.5 JSON Server

**Purpose:** Serve static configuration data (articles, categories)

**Structure (db.json):**
```json
{
  "articles": [
    {
      "id": 1,
      "designation": "Product Name",
      "prix_unitaire": 15000,
      "categorie_id": 1
    }
  ],
  "categories": [
    {
      "id": 1,
      "nom": "Category Name"
    }
  ]
}
```

**Why Separate:** Performance optimization, easier maintenance, version control, clear separation of concerns.

### 3.6 Services Layer

**firebaseService.js:** Encapsulates all Firebase operations
- Authentication functions (register, login, logout)
- User role functions (set, get, update roles)
- Client CRUD operations
- Article CRUD operations
- Category CRUD operations
- Invoice CRUD operations

**jsonService.js:** Handles JSON Server API calls via Axios
- Article operations
- Category operations
- Invoice archive operations

---

## 4. Database Structure

### 4.1 Clients Table

**Schema:**
```javascript
{
  client_id: "firebase_auto_id",
  nom: "Client Name",
  email: "client@example.com",
  tel: "+212 600 000 000",
  adresse: "123 Street, City"
}
```

**Relationships:** One client → Many invoices (1:N)

**Indexes:** Primary: client_id, Secondary: email

### 4.2 Factures (Invoices) Table

**Schema:**
```javascript
{
  facture_id: "firebase_auto_id",
  number: 1001,
  date_creation: "2025-12-15T10:30:00Z",
  client_id: "{client_id}",
  articles: [{ article_id: 1, qte: 2, discount: 0 }],
  total_ht: 33200,
  tva: 6640,
  total_ttc: 39840,
  statut: "Paid",
  deposit_date: "2025-12-15",
  collection_date: "2025-12-20",
  transfer_type: "Wire Transfer",
  validated_by_admin: true,
  calc_method: "standard",
  global_discount: null,
  global_discount_type: null,
  comments: ""
}
```

**Relationships:** Many invoices → One client (N:1), One invoice → Many articles (1:N)

**Indexes:** Primary: facture_id, Secondary: number, client_id, statut, date_creation

### 4.3 Users Table

**Schema:**
```javascript
{
  user_id: "firebase_auth_uid",
  name: "User Name",
  email: "user@example.com",
  role: "admin" or "user"
}
```

**Relationships:** No direct relationships to other tables

### 4.4 Articles Table

**Schema:**
```javascript
{
  article_id: "firebase_auto_id",
  designation: "Product Name",
  prix_unitaire: 15000,
  categorie_id: 1
}
```

**Relationships:** Many articles → One category (N:1), Referenced in invoice line items

### 4.5 Categories Table

**Schema:**
```javascript
{
  category_id: "firebase_auto_id",
  nom: "Category Name"
}
```

**Relationships:** One category → Many articles (1:N)

### 4.6 Entity Relationship Diagram

```
Users          Categories
  │                │
  │                │ 1
  │                │
  │                │ N
  │                ↓
  │           Articles
  │                │
  │                │ 1
  │                │
  │                │ N
  ↓                ↓
Clients ←────── Factures
  │ 1              │
  │                │ N
  │ N              │
  └────────────────┘
```

---

## 5. Roles System

### 5.1 USER Role (Comptable/Accountant)

**Permissions:**
- ✅ Create, view, edit, delete clients
- ✅ Create invoices (full edit for non-validated)
- ✅ Edit validated invoices (collection_date only)
- ✅ Delete non-validated invoices
- ✅ Generate PDF invoices
- ✅ View personal dashboard
- ❌ Validate/reject invoices
- ❌ Manage articles/categories
- ❌ Access admin dashboard

### 5.2 ADMIN Role (Administrator)

**Permissions:**
- ✅ All USER permissions
- ✅ Validate/reject invoices
- ✅ Edit validated invoices (status, payment info, comments)
- ✅ Delete validated invoices
- ✅ Manage articles and categories
- ✅ Manage user roles
- ✅ Access comprehensive admin dashboard
- ✅ View system-wide statistics

### 5.3 Role Implementation

**Authentication Context:**
```javascript
const { user, role, isAdmin, isUser } = useAuth();
```

**Role-Based Rendering:**
```javascript
{isAdmin && <AdminOnlyComponent />}
{isUser && <UserOnlyComponent />}
```

---

## 6. Invoice System Logic

### 6.1 Invoice Creation Process

1. **Initialize Form State:** Set up empty state for client, articles, dates, status
2. **Select Client:** Choose client from dropdown
3. **Add Articles:** Add line items with article_id, quantity, discount
4. **Select Calculation Method:** Choose from 4 methods (standard, line_discount, global_discount, category_vat)
5. **Automatic Calculation:** Compute total_ht, tva, total_ttc based on method
6. **Save Invoice:** Create invoice record with auto-generated number and timestamp

### 6.2 Calculation Methods

**Method 1: Standard (Simple HT + TVA)**
```
Total HT = Σ (quantity × unit_price)
TVA = Total HT × 20%
Total TTC = Total HT + TVA
```

**Method 2: Line Discount**
```
Line Total = quantity × unit_price
Line Discount = Line Total × (discount_percentage / 100)
Line Final = Line Total - Line Discount
Total HT = Σ Line Final
TVA = Total HT × 20%
Total TTC = Total HT + TVA
```

**Method 3: Global Discount**
```
Total HT = Σ (quantity × unit_price)
Global Discount = Total HT × (discount_percentage / 100) [or fixed amount]
Total Final = Total HT - Global Discount
TVA = Total Final × 20%
Total TTC = Total Final + TVA
```

**Method 4: Category VAT**
```
Line Total = quantity × unit_price
Line TVA = Line Total × (category_vat_rate / 100)
Total HT = Σ Line Total
Total TVA = Σ Line TVA
Total TTC = Total HT + Total TVA
```

**VAT Rates by Category:**
- Informatique: 20%
- Téléphonie: 20%
- Vidéo & Audio: 20%
- Services & Maintenance: 10%

### 6.3 Invoice Editing Rules

**Non-Validated Invoices:**
- Full edit via FactureForme
- Can modify all fields except number, date_creation, validated_by_admin

**Validated Invoices (Non-Admin):**
- Limited edit (collection_date only)
- Inline editing in FactureDetail

**Validated Invoices (Admin):**
- Expanded edit (status, payment info, comments)
- Inline editing in FactureDetail

### 6.4 Invoice Lifecycle

```
Created (Pending) → Validated (Admin) → Paid (Payment Collected) → Archived
                    ↓
                 Rejected (Admin) → Pending (Correction)
```

---

## 7. PDF Generation

### 7.1 jsPDF Library

Client-side PDF generation using jsPDF and jspdf-autotable.

### 7.2 PDF Content Structure

1. **Header:** Company info, invoice number, date, status
2. **Client Information:** Name, email, phone, address
3. **Articles Table:** Article, quantity, unit price, discount, total
4. **Totals:** Total HT, TVA, Total TTC
5. **Payment Information:** Payment type, deposit date, collection date
6. **Signature:** Signature line
7. **Footer:** Thank you message

### 7.3 PDF Generation Process

```javascript
const doc = new jsPDF();
// Add company info
// Add invoice info
// Add client info
// Create articles table with autoTable
// Add totals
// Add payment info
// Add signature line
// Add footer
doc.save(`facture_${facture.number}.pdf`);
```

---

## 8. Dashboard

### 8.1 User Dashboard

**KPIs:**
- Total Collected (sum of paid invoices)
- Pending Invoices (count)
- Paid Invoices (count)
- Average Amount (average per invoice)

**Features:**
- Monthly trend chart (LineChart)
- Recent invoices list
- Personal statistics

### 8.2 Admin Dashboard

**KPI Cards:**
- Total Invoices
- Total Revenue
- Pending Invoices
- Rejected Invoices
- Average per Invoice
- Total Clients

**Features:**
- Monthly revenue chart (BarChart)
- Payment tracking (paid/unpaid counts, items sold)
- Top 5 clients by revenue
- Top 5 articles by quantity sold
- Recent activity list

### 8.3 Animation

Custom `useCountUp` hook provides smooth counting animations for all KPI values.

### 8.4 Chart Library

Recharts library for data visualization (LineChart, BarChart, XAxis, YAxis, Tooltip).

---

## 9. Security & Logic Rules

### 9.1 Authentication

**Firebase Authentication:**
- Email/password authentication
- Session management via Firebase Auth
- Automatic token refresh
- Secure credential storage

### 9.2 Route Protection

All routes except `/login` wrapped in `ProtectedRoute` component. Unauthenticated users redirected to login.

### 9.3 Authorization

**Role-Based Access Control:**
- Default role: "user"
- Admin can promote users to "admin"
- Role stored in Firebase Realtime Database
- Role checked on every protected operation

### 9.4 Business Logic Rules

**Invoice Editing:**
- Non-validated: Full edit (creator + admin)
- Validated (non-admin): Collection date only
- Validated (admin): Status, payment info, comments

**Invoice Deletion:**
- Non-validated: Can delete (creator + admin)
- Validated: Only admin can delete (with confirmation)

**Article Management:**
- Only admin can create/edit/delete articles
- Check for invoice references before deletion

**Client Management:**
- Both user and admin can create/edit clients
- Check for invoice references before deletion

### 9.5 Data Integrity

**Referential Integrity:**
- Invoice must have valid client_id
- Invoice line items reference article_id
- Historical invoices preserve original data

**Calculation Integrity:**
- total_ht = sum of line items
- tva = total_ht × TVA rate
- total_ttc = total_ht + tva
- Recalculation on every edit

---

## 10. React Architecture

### 10.1 Component Types

**Presentational Components:** Focus on UI rendering, receive data via props
**Container Components:** Manage state and data fetching, handle business logic
**Page Components:** Top-level components for routes, combine multiple components

### 10.2 State Management

**useState:** Local component state (form inputs, UI toggles, loading states)
**useEffect:** Side effects (data fetching, subscriptions, cleanup)
**useContext:** Global state (authentication, user role)
**useParams:** Access route parameters (ID from URL)
**useNavigate:** Programmatic navigation
**useSearchParams:** Read URL query parameters

### 10.3 Global State (AuthContext)

```javascript
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  
  return (
    <AuthContext.Provider value={{ user, role, isAdmin, isUser }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 10.4 Custom Hooks

**useCountUp:** Number counting animation with easing function
**useAuth:** Authentication context hook provided by AuthContext

### 10.5 Data Flow

**Unidirectional Data Flow:**
```
Parent → (props) → Child → (events) → Parent → (setState) → Re-render
```

**Lifting State Up:** Shared state moved to nearest common ancestor

### 10.6 Component Communication

**Parent to Child:** Props
**Child to Parent:** Callback functions
**Sibling Communication:** Lift state to common parent

### 10.7 Error Handling

**Try-Catch in Async Functions:**
```javascript
try {
  const data = await fetchData();
  setData(data);
} catch (error) {
  console.error("Error:", error);
  setError(error.message);
}
```

---

## 11. Business Logic Rules

### 11.1 Invoice Lifecycle

**Creation Phase:**
- Invoice number auto-generated (timestamp)
- date_creation set to current timestamp
- validated_by_admin set to false
- statut defaults to "Pending"

**Pending Phase:**
- Creator and admin can edit all fields
- Can be validated or rejected by admin
- Can be deleted by creator or admin

**Validation Phase:**
- Only admin can validate
- Sets validated_by_admin = true
- Locks editing capabilities (except collection_date for non-admin)

**Paid Phase:**
- Status changed to "Paid"
- collection_date recorded
- Payment method recorded

**Rejection Phase:**
- Only admin can reject
- Status changed to "Rejected"
- Reason added in comments
- Can be re-submitted after corrections

### 11.2 Editing Rules Summary

| Invoice Status | Creator | Admin | Non-Admin |
|---------------|---------|-------|-----------|
| Non-Validated | Full Edit | Full Edit | Full Edit |
| Validated | Full Edit | Expanded Edit | Collection Date Only |

### 11.3 Deletion Rules

| Invoice Status | Creator | Admin |
|---------------|---------|-------|
| Non-Validated | Can Delete | Can Delete |
| Validated | Cannot Delete | Can Delete (with confirmation) |

### 11.4 Data Validation

**Client:**
- Name required
- Email must be unique and valid format
- Phone format validation
- Address optional

**Invoice:**
- Invoice number unique
- At least one article required
- Total calculation verified
- Status can only be changed by admin (for validated)

**Article:**
- Product name unique
- Price must be positive
- Category must exist

### 11.5 Date Validation

- date_creation ≤ deposit_date (if set)
- deposit_date ≤ collection_date (if set)
- Future dates allowed for planning
- Past dates allowed for historical records

---

## 12. Conclusion

This Invoice Management System successfully implements a comprehensive solution for managing client invoices, article catalogs, and business analytics. The application demonstrates:

- **Modern React Architecture:** Functional components, hooks, and modular design
- **Real-time Data Synchronization:** Firebase Realtime Database for instant updates
- **Role-Based Access Control:** Secure separation between admin and user capabilities
- **Flexible Calculation Methods:** Four different billing calculation approaches
- **Professional PDF Generation:** Client-side PDF creation with jsPDF
- **Analytical Dashboards:** Real-time KPIs and visual charts for business intelligence
- **Security Best Practices:** Authentication, route protection, and business rule enforcement

The system is production-ready and can be extended with additional features such as Excel export, email integration, multi-currency support, and electronic signatures as outlined in the future evolution requirements.

---

**Document Version:** 1.0  
**Last Updated:** April 2026  
**Author:** Project Development Team
