# BulkShare Backend

**Buy Together. Share Fairly. Save More.**

## About BulkShare

BulkShare is a group-purchasing platform designed to make foodstuff more affordable through collective buying.

It allows individuals to come together, purchase foodstuff in bulk, share costs fairly, and monitor group-purchasing activities transparently.

The platform aims to address the challenges of high food prices, poor purchase coordination, unclear contribution records, unexpected price changes, and inadequate communication during group purchases.

## Project Objectives

- Make bulk food purchases more accessible and affordable.
- Encourage transparent and fair cost-sharing.
- Simplify the creation and management of purchase groups.
- Provide clear records of group activities.
- Keep members informed through notifications.
- Improve coordination between buyers and sellers.

## Backend Features

### Implemented

- Product management API.
- Purchase group creation.
- Retrieval of all purchase groups.
- Retrieval of individual purchase groups.
- Joining existing purchase groups.
- Notification creation and retrieval.
- Notification read-status management.
- Unread notification management.

### Planned or under development

- User registration and authentication.
- Contribution and payment management.
- Price confirmation and updates.
- Refund management.
- Collection and delivery tracking.
- Additional group-purchase management features.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Git | Version control |
| GitHub | Source code collaboration |

## Project Structure

```text
bulkshare-backend/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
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
- **middleware:** Functions that run during request processing.
- **models:** MongoDB database schemas.
- **routes:** Define API endpoints.
- **services:** Contain application logic.
- **utils:** Reusable helper functions.
- **server.js:** Starts the backend server.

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

Use your own credentials. Never commit your actual `.env` file to GitHub.

5. Start the development server:

```bash
npm run dev
```

The server should start on port 3000, provided the database connection is successful.

## API Endpoints

All endpoints use the `/api` prefix.

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve all products |
| POST | `/api/products` | Create a product |
| GET | `/api/products/:id` | Retrieve a product |
| PUT/PATCH | `/api/products/:id` | Update a product |

### Purchase Groups

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/groups` | Create a purchase group |
| GET | `/api/groups` | Retrieve all groups |
| GET | `/api/groups/:id` | Retrieve a specific group |
| POST | `/api/groups/:id/join` | Join an existing group |

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/notifications` | Create a notification |
| GET | `/api/notifications/:userId` | Retrieve notifications for a user |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |

Additional notification management endpoints are also implemented.

*Note: Consult the individual route files for the complete and current endpoint definitions.*

## Development Branch

The active development branch is:

```text
development
```

Contributions should follow the team's agreed Git workflow. Developers should avoid committing another team member's unfinished changes.

## Project Status

BulkShare is currently under active development.

The backend is being developed alongside the frontend, mobile application, design, and technical documentation tracks.

Features and documentation will be updated as development progresses.

## Contributors

BulkShare is a collaborative group project.

Contributor names and responsibilities will be added as the team finalises its project assignments.

---

**BulkShare — Buy Together. Share Fairly. Save More.**