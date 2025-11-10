🎯 PROJECT BRIEF
I'm working on a Furniture Manufacturing ERP System with the following tech stack:
•	Frontend: Next.js (JavaScript, NOT TypeScript) + Tailwind CSS
•	Backend: Express.js + Prisma ORM
•	Database: PostgreSQL (Aiven Cloud)
1.	Database Connection String: (See .env.example)
2.	Material check (stock availability)
3.	Bill of Materials (BOM) creation with costing
4.	Costing approval
5.	Job order creation (production batches)
6.	Manufacturing process
________________________________________
📋 BUSINESS REQUIREMENTS
Workflow:
7.	Client submits order (with/without design image)
8.	
9.	Design approval by manager
10.	Quality control (pass/fail/rework/scrap)
11.	Dispatch (if QC passed)
12.	Invoice generation with payment tracking
________________________________________
🏗️ PROJECT STRUCTURE
furniture-erp/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Auth, validation
│   │   ├── config/         # Database config
│   │   ├── utils/          # Helper functions
│   │   └── server.js       # Main server file
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── .env                # Environment variables
│   └── package.json
│
└── frontend/
    ├── pages/              # Next.js pages (Pages Router)
    ├── components/         # Reusable components
    ├── utils/              # API calls, helpers
    ├── styles/             # CSS files
    └── package.json
________________________________________
❌ MISTAKES TO AVOID (CRITICAL)
1. ID Generation:
•	❌ DON'T: Use integer auto-increment (1, 2, 3) - Predictable & insecure
•	✅ DO: Use UUID (@id @default(uuid()))
•	✅ DO: Use formatted codes like ORD-20241104-UUID for display
2. Delete Operations:
•	❌ DON'T: Hard delete (data permanently lost)
•	✅ DO: Soft delete with isDeleted flag and deletedAt timestamp
•	Why? Maintains data integrity, audit trails, related data doesn't break
3. Email Validation:
•	❌ DON'T: Just check email.includes('@') - accepts a@a
•	✅ DO: Use proper regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
4. Controller Organization:
•	❌ DON'T: Mix different entities (Orders inside Client controller)
•	✅ DO: Separate controllers: user, client, order, material, invoice, etc.
5. Material Specifications:
•	❌ DON'T: Fixed columns (length, width, thickness) - Not flexible
•	✅ DO: Use JSON field for different material types 
•	{  "wood": {"length": 2440, "width": 1220, "thickness": 18},  "adhesive": {"weight": 1, "unit": "kg"},  "hardware": {"diameter": 5, "length": 50}}
6. Search Functionality:
•	✅ DO: Use mode: 'insensitive' for case-insensitive search 
•	{ name: { contains: search, mode: 'insensitive' } }
•	Meaning: Matches "ABC", "abc", "Abc" all the same
7. Authentication:
•	✅ DO: Create USER model FIRST before clients/orders
•	✅ DO: Use bcrypt for password hashing
•	✅ DO: Use JWT tokens for session management
•	✅ DO: Add createdBy relations to track who created what
8. Costing Complexity:
•	❌ DON'T: Assume all materials are unit-based
•	✅ DO: Support different units (kg, liter, pieces, sqft, meter)
•	✅ DO: Handle wastage percentage in BOM
•	✅ DO: Calculate: Material + Labour + Overhead + Misc costs
9. Relations & Foreign Keys:
•	✅ DO: Use onDelete: Cascade for dependent data
•	✅ DO: Use proper foreign key relations in Prisma
•	Example: 
•	order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
10. Client Preferences:
•	✅ DO: Add JSON field for custom preferences 
•	{  "preferredWoodType": "teak",  "finishType": "matte",  "paymentTerms": "30days"}
________________________________________
🗃️ COMPLETE DATABASE SCHEMA
This is the PRODUCTION-READY schema with all corrections:
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// USER MANAGEMENT
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  name          String
  phone         String?
  role          String    @default("staff")
  
  isActive      Boolean   @default(true)
  isDeleted     Boolean   @default(false)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  deletedAt     DateTime?
  
  createdClients    Client[]  @relation("CreatedBy")
  createdOrders     Order[]   @relation("OrderCreatedBy")
  approvedDesigns   Order[]   @relation("DesignApprover")
  approvedCostings  Order[]   @relation("CostingApprover")
}

// CLIENT MANAGEMENT
model Client {
  id            String    @id @default(uuid())
  clientCode    String    @unique
  
  name          String
  companyName   String?
  email         String?
  phone         String
  alternatePhone String?
  
  address       String?
  city          String?
  state         String?
  pincode       String?
  country       String    @default("India")
  
  gstNumber     String?
  panNumber     String?
  
  preferences   Json?
  logoUrl       String?
  documents     String[]
  notes         String?   @db.Text
  
  isActive      Boolean   @default(true)
  isDeleted     Boolean   @default(false)
  
  createdById   String
  createdBy     User      @relation("CreatedBy", fields: [createdById], references: [id])
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  deletedAt     DateTime?
  
  orders        Order[]
}

// MATERIAL CATEGORIES
model MaterialCategory {
  id          String     @id @default(uuid())
  name        String     @unique
  description String?
  isActive    Boolean    @default(true)
  createdAt   DateTime   @default(now())
  materials   Material[]
}

// MATERIALS
model Material {
  id              String            @id @default(uuid())
  materialCode    String            @unique
  name            String
  categoryId      String
  category        MaterialCategory  @relation(fields: [categoryId], references: [id])
  specifications  Json?
  unit            String
  currentStock    Float     @default(0)
  minStock        Float     @default(0)
  maxStock        Float?
  reorderLevel    Float?
  pricePerUnit    Float
  currency        String    @default("INR")
  supplierName    String?
  supplierContact String?
  leadTimeDays    Int?
  imageUrl        String?
  isActive        Boolean   @default(true)
  isDeleted       Boolean   @default(false)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime?
  bomItems        BOMItem[]
}

// ORDERS
model Order {
  id                  String    @id @default(uuid())
  orderNumber         String    @unique
  clientId            String
  client              Client    @relation(fields: [clientId], references: [id])
  itemName            String
  itemCategory        String?
  quantity            Int
  designImages        String[]
  specifications      Json?     @db.Json
  status              String    @default("draft")
  designApproved      Boolean   @default(false)
  designApprovedById  String?
  designApprovedBy    User?     @relation("DesignApprover", fields: [designApprovedById], references: [id])
  designApprovedAt    DateTime?
  designRemarks       String?   @db.Text
  costingApproved     Boolean   @default(false)
  costingApprovedById String?
  costingApprovedBy   User?     @relation("CostingApprover", fields: [costingApprovedById], references: [id])
  costingApprovedAt   DateTime?
  costingRemarks      String?   @db.Text
  materialCost        Float?
  labourCost          Float?
  overheadCost        Float?
  miscCost            Float?
  totalCost           Float?
  sellingPrice        Float?
  discount            Float?    @default(0)
  finalPrice          Float?
  profitMargin        Float?
  profitPercentage    Float?
  orderDate           DateTime  @default(now())
  expectedDelivery    DateTime?
  actualDelivery      DateTime?
  priority            String    @default("normal")
  notes               String?   @db.Text
  internalNotes       String?   @db.Text
  isActive            Boolean   @default(true)
  isDeleted           Boolean   @default(false)
  createdById         String
  createdBy           User      @relation("OrderCreatedBy", fields: [createdById], references: [id])
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt
  deletedAt           DateTime?
  bomItems            BOMItem[]
  jobOrders           JobOrder[]
  invoices            Invoice[]
  statusHistory       OrderStatusHistory[]
}

// ORDER STATUS HISTORY
model OrderStatusHistory {
  id          String    @id @default(uuid())
  orderId     String
  order       Order     @relation(fields: [orderId], references: [id], onDelete: Cascade)
  fromStatus  String?
  toStatus    String
  remarks     String?   @db.Text
  changedBy   String
  createdAt   DateTime  @default(now())
}

// BILL OF MATERIALS
model BOMItem {
  id              String    @id @default(uuid())
  orderId         String
  order           Order     @relation(fields: [orderId], references: [id], onDelete: Cascade)
  materialId      String
  material        Material  @relation(fields: [materialId], references: [id])
  quantityRequired Float
  wastagePercent  Float     @default(5)
  totalQuantity   Float
  ratePerUnit     Float
  totalCost       Float
  notes           String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@unique([orderId, materialId])
}

// JOB ORDERS
model JobOrder {
  id                String    @id @default(uuid())
  jobNumber         String    @unique
  orderId           String
  order             Order     @relation(fields: [orderId], references: [id])
  batchNumber       String
  quantity          Int
  assignedTo        String?
  assignedDate      DateTime?
  status            String    @default("pending")
  startDate         DateTime?
  completionDate    DateTime?
  qcStatus          String?
  qcCheckedBy       String?
  qcCheckedAt       DateTime?
  qcRemarks         String?   @db.Text
  failureReason     String?   @db.Text
  action            String?
  scrapQuantity     Int?
  reworkQuantity    Int?
  approvedQuantity  Int?
  salvageValue      Float?
  notes             String?   @db.Text
  isActive          Boolean   @default(true)
  isDeleted         Boolean   @default(false)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  deletedAt         DateTime?
}

// DISPATCH
model Dispatch {
  id              String    @id @default(uuid())
  dispatchNumber  String    @unique
  orderId         String
  quantity        Int
  dispatchDate    DateTime  @default(now())
  vehicleNumber   String?
  driverName      String?
  driverPhone     String?
  transportName   String?
  trackingNumber  String?
  expectedDelivery DateTime?
  notes           String?
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}

// INVOICES
model Invoice {
  id              String    @id @default(uuid())
  invoiceNumber   String    @unique
  orderId         String
  order           Order     @relation(fields: [orderId], references: [id])
  invoiceDate     DateTime  @default(now())
  dueDate         DateTime?
  subtotal        Float
  cgst            Float     @default(0)
  sgst            Float     @default(0)
  igst            Float     @default(0)
  discount        Float     @default(0)
  totalAmount     Float
  paidAmount      Float     @default(0)
  pendingAmount   Float
  paymentStatus   String    @default("pending")
  notes           String?
  termsConditions String?   @db.Text
  isActive        Boolean   @default(true)
  isDeleted       Boolean   @default(false)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime?
  payments        Payment[]
}

// PAYMENTS
model Payment {
  id              String    @id @default(uuid())
  paymentNumber   String    @unique
  invoiceId       String
  invoice         Invoice   @relation(fields: [invoiceId], references: [id])
  amount          Float
  paymentDate     DateTime  @default(now())
  paymentMode     String
  transactionId   String?
  chequeNumber    String?
  bankName        String?
  upiId           String?
  receivedBy      String?
  notes           String?
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
}
________________________________________
🎯 WHAT'S ALREADY DONE
Backend:
•	✅ Project setup complete
•	✅ Prisma connected to Aiven PostgreSQL
•	✅ Basic structure created (src/controllers, routes, config)
•	⚠️ NEEDS REFACTORING: Current code has the mistakes mentioned above
Frontend:
•	✅ Next.js setup complete (Pages Router, NOT App Router)
•	✅ Tailwind CSS configured
•	✅ Basic layout components (Header, Sidebar, Layout wrapper)
•	✅ Dashboard page created
•	✅ API utility file with axios configured
•	❌ Client pages NOT yet created
________________________________________
📝 CURRENT FILES
Backend Files:
backend/src/config/database.js - Prisma client setup
backend/src/controllers/client.controller.js - Has mistakes, needs refactor
backend/src/routes/client.routes.js - Basic routes
backend/src/server.js - Express server setup
Frontend Files:
frontend/pages/index.js - Dashboard (working)
frontend/pages/_app.js - Root component with Toaster
frontend/components/layout/Layout.js - Main layout wrapper
frontend/components/layout/Header.js - Header component
frontend/components/layout/Sidebar.js - Sidebar with navigation
frontend/utils/api.js - Axios configuration
________________________________________
🚀 WHAT NEEDS TO BE BUILT (Priority Order)
Phase 1: Authentication & Users (CRITICAL - Build First)
1.	User model (already in schema)
2.	Auth middleware (JWT)
3.	Login/Register APIs
4.	Login page frontend
5.	Protected routes
Phase 2: Client Management (Corrected)
1.	Client controller with proper validation
2.	Client CRUD APIs
3.	Client list page
4.	Add/Edit client forms
Phase 3: Material Management
1.	Material category management
2.	Material CRUD with JSON specifications
3.	Stock tracking
4.	Material list & forms
Phase 4: Order Management (Complex)
1.	Order creation with multi-step form
2.	Design approval workflow
3.	BOM creation interface
4.	Costing calculations
5.	Costing approval
6.	Order dashboard
Phase 5: Production
1.	Job order creation
2.	Production tracking
3.	Status updates
Phase 6: Quality Control
1.	QC interface
2.	Pass/Fail/Rework/Scrap workflow
Phase 7: Dispatch & Invoicing
1.	Dispatch management
2.	Invoice generation with GST
3.	Payment tracking
________________________________________
💡 KEY HELPER FUNCTIONS NEEDED
1. UUID-based Code Generator:
function generateOrderNumber() {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '')
  const uuid = require('uuid').v4().split('-')[0]
  return `ORD-${date}-${uuid}`
}
// Output: ORD-20241104-a3f2b1c4
2. Email Validation:
function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}
3. Soft Delete Utility:
async function softDelete(model, id) {
  return await prisma[model].update({
    where: { id },
    data: {
      isDeleted: true,
      deletedAt: new Date()
    }
  })
}
________________________________________
⚙️ ENVIRONMENT SETUP
Backend .env:
DATABASE_URL="postgresql://user:password@host:5432/database"
PORT=5000
NODE_ENV=development
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
Frontend .env.local:
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=Furniture ERP
________________________________________
🎓 MY LEARNING LEVEL
•	Experience: Complete beginner in MERN/Next.js stack
•	Understanding: Need line-by-line explanations
•	Language: Hinglish (Hindi + English mix) preferred
•	Learning Style: Need to understand WHY, not just HOW
•	Goal: Build production-ready code, learn to think like a developer
________________________________________
⚠️ CRITICAL REQUIREMENTS
1.	Code Quality: Production-grade, senior-approved
2.	Security: No shortcuts, proper validation everywhere
3.	Scalability: Must handle complex workflows
4.	Maintainability: Clean code, proper separation of concerns
5.	Documentation: Each function should be well-commented
6.	Error Handling: Proper try-catch, meaningful error messages
7.	Testing: Should be testable (mention approach)
________________________________________
🎯 IMMEDIATE NEXT STEP
Start with USER AUTHENTICATION module:
•	Complete user controller with bcrypt & JWT
•	Login/Register APIs
•	Auth middleware
•	Frontend login page
•	Protected route implementation
Then move to CLIENT module with all corrections applied.
________________________________________
📌 INSTRUCTIONS FOR AI
1.	Explain each code block line-by-line
2.	Mention WHY each decision is made
3.	Point out common mistakes to avoid
4.	Use Hinglish for explanations (English technical terms OK)
5.	Provide complete, working code (no placeholders)
6.	Include error handling in every function
7.	Follow the database schema strictly
8.	Use the helper functions pattern shown above
9.	Ensure all validations are production-ready
10.	Build incrementally - one feature fully working before next
________________________________________
END OF CONTEXT EXPORT
________________________________________
📤 KYA KARNA HAI
1.	Copy everything from "PROJECT CONTEXT EXPORT" onwards
2.	Naye AI tool mein paste karo (ChatGPT Plus / Claude / Gemini)
3.	Start with: "I need to continue building this project. Start with USER AUTHENTICATION module - complete implementation with explanations."
________________________________________
Ye complete context hai. Naya AI sab samajh jayega! 💪
Batao agar kuch aur add karna hai? 🚀

