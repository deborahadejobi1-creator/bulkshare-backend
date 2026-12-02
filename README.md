# BulkShare Backend

**Buy Together. Share Fairly. Save More.**

## About BulkShare

BulkShare is a group-purchasing platform designed to make foodstuff more affordable through collective buying.

It allows individuals to come together, purchase foodstuff in bulk, share costs fairly, and monitor group-purchasing activities transparently.

The platform aims to address challenges such as high food prices, poor purchase coordination, unclear contribution records, unexpected price changes, and inadequate communication during group purchases.

## Project Objectives

- Make bulk food purchases more accessible and affordable.
- Encourage transparent and fair cost-sharing.
- Simplify the creation and management of purchase groups.
- Provide clear records of group activities and contributions.
- Keep members informed through notifications.
- Improve coordination between buyers and sellers.
- Support refund, collection, and delivery processes.

## Backend Features

The backend currently contains implementation for the following modules:

### 1. Authentication and User Management
- User registration and login.
- JWT-based authentication.
- Protected user profile retrieval.

### 2. Product Management
- Create products.
- Retrieve all products.
- Retrieve individual products.
- Update product information.
- Delete products.
- Notify relevant group members about product price changes.

### 3. Purchase Group Management
- Create purchase groups.
- Retrieve all groups.
- Retrieve individual groups.
- Join existing groups.
- Manage group membership.
- Validate group status and membership.

### 4. Contributions
- Create contributions.
- Retrieve contributions by group.
- Retrieve contributions by user.
- Update eligible contributions.
- Calculate contribution amounts using recorded product prices.

### 5. Payments
- Record payments against contributions.
- Retrieve payments by contribution.
- Retrieve a user's payments.
- Confirm eligible payments.
- Validate payment amounts against outstanding contribution balances.

### 6. Orders
- Create purchase orders when group contribution requirements are met.
- Retrieve orders.
- Retrieve individual orders.
- Check product availability before order creation.

### 7. Notifications
- Create and retrieve notifications.
- Track unread notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Support notification types such as price changes, group updates, payment confirmations, refunds, collection, and delivery.

### 8. Refund Management
- Submit refund requests.
- Retrieve personal refund records.
- Retrieve refunds associated with a group.
- Approve or reject eligible refund requests.
- Mark approved refunds as completed.
- Track fully refunded payments and contributions.

### 9. Seller Management
- Register seller records.
- Retrieve all sellers.
- Retrieve individual seller records.
- Update seller information.
- Associate sellers with products.

### 10. Fulfillment Management
- Manage collection and delivery information.
- Update fulfillment methods and statuses.
- Track collection and delivery progress.
- Notify relevant group members about fulfillment updates.

**Development note:** The modules above have implementation in the current codebase. Their complete end-to-end functionality, authorization boundaries, and integration still require regression testing. Implementation should not automatically be interpreted as successful testing.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JSON Web Token (JWT) | Authentication |
| Git | Version control |
| GitHub | Source code collaboration |
| Bruno | API testing |

## Project Structure

```text
bulkshare-backend/
│
├── src/
│   ├── config/
│   │   └── database.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

### Folder Responsibilities

- **config:** Database and application configuration.
- **controllers:** Handle incoming requests and responses.
- **middleware:** Functions that run during request processing, including authentication and error handling.
- **models:** MongoDB database schemas.
- **routes:** Define API endpoints.
- **services:** Contain application and business logic.
- **utils:** Reusable helper functions.
- **validators:** Validate incoming request data.
- **app.js:** Configures Express and mounts application routes.
- **server.js:** Starts the backend server and database connection.

## Getting Started

### Prerequisites

Ensure you have installed:

- Node.js
- npm
- MongoDB database access
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/deborahadejobi1-creator/bulkshare-backend.git
```

2. Enter the project directory:

```bash
cd bulkshare-backend
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root and configure the required environment variables.

Example:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Use your own credentials. Never upload your actual `.env` file to GitHub.

5. Start the development server:

```bash
npm run dev
```

The backend runs on port `3000` by default, provided the database connection is successful.

## API Endpoints

All API endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in an existing user |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/profile` | Retrieve the logged-in user's profile |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve all products |
| POST | `/api/products` | Create a product |
| GET | `/api/products/:id` | Retrieve a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Purchase Groups

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/groups` | Create a purchase group |
| GET | `/api/groups` | Retrieve all groups |
| GET | `/api/groups/:id` | Retrieve a specific group |
| POST | `/api/groups/:id/join` | Join an existing group |

### Contributions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contributions` | Create a contribution |
| GET | `/api/contributions/group/:groupId` | Retrieve group contributions |
| GET | `/api/contributions/user/:userId` | Retrieve user contributions |
| PUT | `/api/contributions/:id` | Update a contribution |

### Payments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/payments` | Record a payment |
| GET | `/api/payments/contribution/:contributionId` | Retrieve payments for a contribution |
| GET | `/api/payments/user` | Retrieve the logged-in user's payments |
| PATCH | `/api/payments/:id/confirm` | Confirm a payment |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create an order |
| GET | `/api/orders` | Retrieve orders |
| GET | `/api/orders/:id` | Retrieve an individual order |

### Refunds

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/refunds` | Submit a refund request |
| GET | `/api/refunds/user` | Retrieve the logged-in user's refunds |
| GET | `/api/refunds/group/:groupId` | Retrieve refunds for a group |
| PATCH | `/api/refunds/:id/status` | Update a refund status |

### Sellers

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/sellers` | Create a seller |
| GET | `/api/sellers` | Retrieve all sellers |
| GET | `/api/sellers/:id` | Retrieve an individual seller |
| PUT | `/api/sellers/:id` | Update seller information |

### Fulfillment

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/api/fulfillment/:orderId` | Update fulfillment details |
| GET | `/api/fulfillment/:orderId` | Retrieve fulfillment details |

### Notifications

Notification routes support notification creation, retrieval, unread counts, and read-status management.

Refer to `src/routes/notificationRoutes.js` for the exact current endpoint definitions.

**Note:** Most application routes require authentication. Refer to the individual route files for access requirements and request validation.

## Development and Version Control

The active development branch is:

```text
development
```

To switch to the development branch:

```bash
git checkout development
```

To retrieve the latest changes:

```bash
git pull origin development
```

To stage changes:

```bash
git add .
```

To commit changes:

```bash
git commit -m "Describe your changes"
```

To push changes:

```bash
git push origin development
```

Developers should avoid committing unfinished work belonging to another team member. Never commit environment files or private credentials.

## Testing

API testing is carried out using Bruno.

The backend has previously had successful tests for product operations, authentication, and notification operations.

Other modules require further regression and end-to-end testing with valid database records.

Testing should cover:

- Successful requests.
- Invalid request data.
- Authentication and authorization.
- Database relationships.
- Error handling.
- The complete group-purchasing workflow.

## Project Status

BulkShare is currently under active development.

The backend has a working project foundation and implementation across its major feature modules. Further work is focused on integration, authorization checks, regression testing, and verifying the complete purchasing journey.

The backend is being developed alongside the frontend, mobile application, design, and technical documentation tracks.

## Contributors

BulkShare is a collaborative group project.

Contributor names and responsibilities will be documented as the team finalises its project assignments.

---

**BulkShare — Buy Together. Share Fairly. Save More.**