# BulkShare Backend API Documentation

This document describes the currently implemented Product, Purchase Group, and Notification APIs for BulkShare.

## 1. Getting Started

### Base URL

For local development:

```text
http://localhost:3000
```

All endpoints use the `/api` prefix.

### Request format

- Send request bodies as JSON.
- Set the request header:

```text
Content-Type: application/json
```

- Replace placeholder IDs with valid MongoDB document IDs from your database.

---

# 2. Product API

The Product API manages foodstuff products available for group purchases.

### Product data structure

| Field | Type | Required |
|---|---|---|
| name | String | Yes |
| description | String | Yes |
| price | Number | Yes |
| availableQuantity | Number | Yes |

### 2.1 Create a product

**Endpoint:** `POST /api/products`

Creates a new foodstuff product.

Request body:

```json
{
  "name": "Rice",
  "description": "A bag of quality rice",
  "price": 90000,
  "availableQuantity": 20
}
```

Successful response: `201 Created`

```json
{
  "message": "Product created successfully",
  "product": {
    "_id": "PRODUCT_ID",
    "name": "Rice",
    "description": "A bag of quality rice",
    "price": 90000,
    "availableQuantity": 20,
    "createdAt": "2026-11-28T11:26:33.000Z",
    "updatedAt": "2026-11-28T11:26:33.000Z"
  }
}
```

### 2.2 Get all products

**Endpoint:** `GET /api/products`

Retrieves all available product records.

Successful response: `200 OK`

```json
{
  "message": "Products retrieved successfully",
  "products": []
}
```

The `products` array contains the product records returned by the database.

### 2.3 Get a product by ID

**Endpoint:** `GET /api/products/:id`

Retrieves a specific product using its MongoDB ID.

Example:

```text
GET /api/products/PRODUCT_ID
```

Successful response: `200 OK`

```json
{
  "message": "Product retrieved successfully",
  "product": {
    "_id": "PRODUCT_ID",
    "name": "Rice",
    "description": "A bag of quality rice",
    "price": 90000,
    "availableQuantity": 20
  }
}
```

Possible error:

- `404 Not Found` — Product not found.

### 2.4 Update a product

**Endpoint:** `PUT /api/products/:id`

Updates an existing product.

Example:

```text
PUT /api/products/PRODUCT_ID
```

Request body:

```json
{
  "price": 95000,
  "availableQuantity": 15
}
```

Successful response: `200 OK`

```json
{
  "message": "Product updated successfully",
  "product": {
    "_id": "PRODUCT_ID",
    "name": "Rice",
    "description": "A bag of quality rice",
    "price": 95000,
    "availableQuantity": 15
  }
}
```

Possible error:

- `404 Not Found` — Product not found.

---

# 3. Purchase Group API

The Purchase Group API allows users to create purchase groups, view existing groups, and join open groups.

### Group data structure

| Field | Type | Description |
|---|---|---|
| product | ObjectId | Product being purchased |
| createdBy | ObjectId | User who created the group |
| members | Array of ObjectIds | Users in the group |
| targetQuantity | Number | Target purchase quantity |
| status | String | Current group status |

New groups are created with:
- The creator automatically added as the first member.
- Status set to `open`.

### 3.1 Create a purchase group

**Endpoint:** `POST /api/groups`

Creates a new purchase group.

Request body:

```json
{
  "product": "PRODUCT_ID",
  "createdBy": "USER_ID",
  "targetQuantity": 10
}
```

Requirements:
- Product ID must belong to an existing product.
- Creator ID must belong to an existing user.
- Target quantity must be a positive number.

Successful response: `201 Created`

```json
{
  "message": "Group created successfully",
  "group": {
    "_id": "GROUP_ID",
    "product": "PRODUCT_ID",
    "createdBy": "USER_ID",
    "members": ["USER_ID"],
    "targetQuantity": 10,
    "status": "open"
  }
}
```

Possible errors:

- `400 Bad Request` — Missing or invalid fields.
- `404 Not Found` — Product or user does not exist.

### 3.2 Get all purchase groups

**Endpoint:** `GET /api/groups`

Retrieves all purchase groups.

Successful response: `200 OK`

```json
{
  "message": "Groups retrieved successfully",
  "count": 1,
  "groups": [
    {
      "_id": "GROUP_ID",
      "product": {},
      "createdBy": {},
      "members": [],
      "targetQuantity": 10,
      "status": "open"
    }
  ]
}
```

Product, creator, and member information are populated from their referenced records.

### 3.3 Get a purchase group by ID

**Endpoint:** `GET /api/groups/:id`

Retrieves one purchase group.

Example:

```text
GET /api/groups/GROUP_ID
```

Successful response: `200 OK`

```json
{
  "message": "Group retrieved successfully",
  "group": {
    "_id": "GROUP_ID",
    "product": {},
    "createdBy": {},
    "members": [],
    "targetQuantity": 10,
    "status": "open"
  }
}
```

Possible errors:

- `400 Bad Request` — Invalid group ID.
- `404 Not Found` — Group not found.

### 3.4 Join a purchase group

**Endpoint:** `POST /api/groups/:id/join`

Adds an existing user to an open purchase group.

Example:

```text
POST /api/groups/GROUP_ID/join
```

Request body:

```json
{
  "userId": "USER_ID"
}
```

Successful response: `200 OK`

```json
{
  "message": "You have successfully joined the group",
  "group": {
    "_id": "GROUP_ID",
    "product": "PRODUCT_ID",
    "createdBy": "CREATOR_ID",
    "members": [
      "CREATOR_ID",
      "USER_ID"
    ],
    "targetQuantity": 10,
    "status": "open"
  }
}
```

Possible errors:

- `400 Bad Request` — Missing or invalid IDs, duplicate membership, or group is not open.
- `404 Not Found` — Group or user not found.

---

# 4. Notification API

The Notification API manages notifications sent to users and allows notification read statuses to be updated.

### Notification data structure

| Field | Type | Description |
|---|---|---|
| recipient | ObjectId | User receiving the notification |
| type | String | Notification category |
| message | String | Notification content |
| isRead | Boolean | Whether notification has been read |

The `isRead` field defaults to `false`.

### Supported notification types

- `group_progress`
- `price_change`
- `payment_confirmation`
- `contribution_deadline`
- `collection`
- `delivery`
- `group_update`
- `group_failed`
- `refund_update`

### 4.1 Create a notification

**Endpoint:** `POST /api/notifications`

Creates a notification for a user.

Request body:

```json
{
  "recipient": "USER_ID",
  "type": "group_progress",
  "message": "Your BulkShare group is making progress!"
}
```

Successful response: `201 Created`

```json
{
  "message": "Notification created successfully",
  "notification": {
    "_id": "NOTIFICATION_ID",
    "recipient": "USER_ID",
    "type": "group_progress",
    "message": "Your BulkShare group is making progress!",
    "isRead": false
  }
}
```

Possible error:

- `400 Bad Request` — Notification creation failed.

### 4.2 Get all notifications for a user

**Endpoint:** `GET /api/notifications/:userId`

Retrieves all notifications belonging to a particular user.

Example:

```text
GET /api/notifications/USER_ID
```

Successful response: `200 OK`

```json
{
  "message": "Notifications retrieved successfully",
  "notifications": []
}
```

### 4.3 Get unread notification count

**Endpoint:** `GET /api/notifications/:userId/unread-count`

Retrieves the number of unread notifications for a user.

Successful response: `200 OK`

```json
{
  "message": "Unread notifications count retrieved successfully",
  "count": 3
}
```

### 4.4 Mark a notification as read

**Endpoint:** `PATCH /api/notifications/:id/read`

Updates a notification's read status.

Example:

```text
PATCH /api/notifications/NOTIFICATION_ID/read
```

No request body is required.

Successful response: `200 OK`

```json
{
  "message": "Notification marked as read successfully",
  "notification": {
    "_id": "NOTIFICATION_ID",
    "recipient": "USER_ID",
    "type": "group_progress",
    "message": "Your BulkShare group is making progress!",
    "isRead": true
  }
}
```

Possible errors:

- `400 Bad Request` — Failed to mark notification as read.
- `404 Not Found` — Notification not found.

### 4.5 Mark all notifications as read

**Endpoint:** `PATCH /api/notifications/:userId/read-all`

Marks all notifications belonging to a user as read.

Example:

```text
PATCH /api/notifications/USER_ID/read-all
```

No request body is required.

Successful response: `200 OK`

```json
{
  "message": "All notifications marked as read successfully",
  "modifiedCount": 3
}
```

`modifiedCount` represents the number of notification records modified.

---

# 5. General Notes

1. Replace all placeholder IDs with valid MongoDB ObjectIds.
2. Product and group records use MongoDB references to related records.
3. Group creation and joining require existing product and user records.
4. Only groups with `open` status accept new members.
5. Notifications are associated with users through the `recipient` field.
6. Error responses and status codes reflect the current backend implementation.
7. Some response examples are illustrative; actual responses may contain additional MongoDB fields such as timestamps.

## 6. Development Status

This documentation covers the currently implemented Product, Purchase Group, and Notification APIs.

Additional backend functionality, including contribution, payment, and other group-purchase features, will be documented as those modules become available.

**BulkShare — Buy Together. Share Fairly. Save More.**