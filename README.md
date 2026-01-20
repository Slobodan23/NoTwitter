# NoTwitter

A Twitter clone built with Angular and Spring Boot, featuring real-time social interactions powered by ArangoDB.

## Tech Stack

### Backend
- **Java Spring Boot 3.2.5** - REST API framework
- **ArangoDB** - Graph database for social relationships
- **Spring Data ArangoDB** - Database integration
- **Lombok** - Code generation

### Frontend
- **Angular 21.1.0** - Standalone components architecture
- **TypeScript** - Type-safe development
- **RxJS** - Reactive programming

## Features

- 🔐 User authentication and registration
- 📝 Create and view tweets
- ❤️ Like/unlike tweets
- 👥 Follow/unfollow users
- 📰 Personalized feed with followed users' tweets
- 🔍 Search users (@username) and tweets
- 👤 User profiles with posts and liked tweets tabs
- 📱 Responsive mobile-first design

## Prerequisites

- Java 17 or higher
- Node.js 18+ and npm
- ArangoDB 3.x
- Maven 3.6+

## Setup

### Backend Setup

1. Install and start ArangoDB
2. Configure database connection in `backend/src/main/resources/application.properties`
3. Run the backend:

```bash
cd backend
./mvnw spring-boot:run
```

Backend will run on `http://localhost:8081`

### Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start development server:

```bash
npm start
```

Frontend will run on `http://localhost:4200`

## Project Structure

```
NoTwitter/
├── backend/                 # Spring Boot application
│   ├── src/main/java/
│   │   └── com/notwitter/backend/
│   │       ├── controller/  # REST endpoints
│   │       ├── model/       # JPA entities
│   │       ├── repository/  # Database access
│   │       └── config/      # Configuration
│   └── pom.xml
│
└── frontend/                # Angular application
    ├── src/app/
    │   ├── pages/          # Feature components
    │   ├── services/       # HTTP services
    │   ├── models/         # TypeScript interfaces
    │   └── guards/         # Route guards
    └── package.json
```

## Database Schema

- **Users** - User accounts and profiles
- **Tweets** - Posted content
- **Follows** - User follow relationships (edge collection)
- **Likes** - Tweet like relationships (edge collection)
- **Posted** - User-to-tweet authorship (edge collection)

## License

MIT
