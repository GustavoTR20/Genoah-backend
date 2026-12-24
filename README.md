# GENOAH Backend

---

## Description

GENOAH Backend is a REST API developed using Node.js, Express and Prisma ORM.

The API is responsible for handling user authentication, managing individual subscription data, performing CRUD operations and connecting the frontend application to a MongoDB Atlas database.

---

## Features

- User registration and login
- JWT authentication
- Password hashing using Bcrypt
- Protected API routes
- Individual subscription management
- Create new subscriptions
- Get user subscriptions
- Update existing subscriptions
- Delete subscriptions
- Store subscription category and status
- Allow repeated subscription account emails
- Monthly and yearly billing cycles
- Custom subscription duration
- Upcoming payment dates
- REST API architecture
- MongoDB Atlas database integration
- Prisma ORM database management

---

## Technologies Used

### Backend
- Node.js
- Express.js
- JavaScript
- Prisma ORM
- MongoDB Atlas
- REST API
- JWT
- Bcrypt
- CORS
- Dotenv

### Frontend Connection
- React
- Vite
- JavaScript
- CSS3
- Axios
- React Hooks
- Recharts
- Component-Based Architecture

### Tools & Version Control
- Git
- GitHub
- VS Code
- Render

---

## Project Development

This backend was developed based on a previous CRUD API originally created by me as part of my full stack development learning process.

The API was redesigned and expanded to support a subscription management system with user authentication and individual subscription management.

The backend was built using Node.js, Express and Prisma ORM, connected to MongoDB Atlas as the database service.

It is connected to a separate React frontend application, which consumes the API using Axios to create, read, update and delete subscription records.

During development, the API routes, database schema and server structure were adapted to support user accounts, authentication, subscription billing cycles, payment dates and subscription duration.

---

## Project Structure

```bash
Genoah-backend/
│
├── middleware/
│   └── auth.js
│
├── prisma/
│   └── schema.prisma
│
├── README.md
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
└── server.js
```

---

## API Endpoints

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| POST | /register | Create a user account | No |
| POST | /login | Authenticate a user | No |
| GET | /subscriptions | Get user subscriptions | Yes |
| POST | /subscriptions | Create a subscription | Yes |
| PUT | /subscriptions/:id | Update a subscription | Yes |
| DELETE | /subscriptions/:id | Delete a subscription | Yes |

Protected routes require a valid JWT in the Authorization header.

---

## GitHub Repository Backend

https://github.com/GustavoTR20/Genoah-backend

---

## GitHub Repository Frontend

https://github.com/GustavoTR20/Genoah-frontend

---

## Live Website

Frontend:

https://genoah-frontend.onrender.com/

Backend API:

https://genoah-backend.onrender.com/

Both services are deployed on Render.

The application is intended for portfolio demonstration purposes and should only be used with fictional data.

---

## How to Run Locally

1. Clone the repository:

```bash
git clone https://github.com/GustavoTR20/Genoah-backend.git
```

2. Navigate to the project folder:

```bash
cd Genoah-backend
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file with the following environment variables:

```env
DATABASE_URL="your_mongodb_connection_string"
JWT_SECRET="your_generated_secret"
PORT=3000
```

Generate a private JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

5. Generate Prisma Client:

```bash
npx prisma generate
```

6. For a new, dedicated development database, initialize the Prisma schema:

```bash
npx prisma db push
```

7. Start the backend server:

```bash
node server.js
```

8. The API will run on:

```txt
http://localhost:3000
```

---

## Known Limitations

The project currently uses Prisma ORM 6.19.3 for MongoDB compatibility.

Some transitive dependency vulnerabilities remain unresolved.
A dependency upgrade is planned for future maintenance.

The application is not intended for production use.