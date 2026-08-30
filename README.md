This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## MongoDB Setup

EduVerse uses MongoDB Atlas to persist quiz results. Follow these steps to enable it.

### 1. Create a MongoDB Atlas Database

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign up (free tier is sufficient).
2. Create a new **free cluster** (M0 Sandbox).
3. In **Database Access**, create a database user with a strong password.
4. In **Network Access**, click **Add IP Address → Allow Access from Anywhere** (`0.0.0.0/0`) for the hackathon demo.
5. Click **Connect → Drivers** and copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/
   ```

### 2. Set Up Environment Variables

Copy the example file and fill in your values:

```bash
# Windows (PowerShell)
copy .env.example .env.local

# Then open .env.local and set:
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/eduverse
```

> **Note:** The database name `eduverse` is appended at the end of the URI. It will be created automatically when the first record is saved.

### 3. Install Dependencies & Start the Backend

```bash
npm install
npm run dev
```

You should see this line in the terminal when the first DB request comes in:
```
✅ MongoDB connected successfully (database: eduverse)
```

### 4. Verify MongoDB is Connected

Open your browser or use `curl`:

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "app": "EduVerse"
}
```

### 5. Test: Create a Quiz Result Record

```bash
curl -X POST http://localhost:3000/api/quiz-results \
  -H "Content-Type: application/json" \
  -d '{
    "studentName": "Arjun Sharma",
    "subject": "physics",
    "score": 8,
    "totalQuestions": 10,
    "accuracy": 80,
    "difficulty": "medium",
    "timeTaken": 120,
    "classLevel": "10"
  }'
```

Expected response:
```json
{
  "message": "Quiz result saved successfully",
  "data": { "_id": "...", "studentName": "Arjun Sharma", ... }
}
```

### 6. Test: Retrieve Quiz Results

```bash
# Get all results
curl http://localhost:3000/api/quiz-results

# Filter by subject
curl "http://localhost:3000/api/quiz-results?subject=physics"

# Get a specific result by ID
curl http://localhost:3000/api/quiz-results/<_id_from_above>
```

### 7. Available API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Check DB connection status |
| `POST` | `/api/quiz-results` | Save a quiz result |
| `GET` | `/api/quiz-results` | Fetch all results (`?subject=`, `?limit=`) |
| `GET` | `/api/quiz-results/:id` | Get a single result |
| `PUT` | `/api/quiz-results/:id` | Update `studentName`, `timeTaken`, `classLevel` |
| `DELETE` | `/api/quiz-results/:id` | Delete a result |

### Architecture

```
Browser (EduVerse UI)
    │
    ▼
Next.js App Router (Node.js runtime)
    │   src/app/api/quiz-results/route.ts
    │   src/app/api/health/route.ts
    │
    ▼
Mongoose ODM
    │   src/lib/mongodb.ts  (singleton connection)
    │   src/lib/models/QuizResult.ts
    │
    ▼
MongoDB Atlas
    Database: eduverse
    Collection: quiz_results
```
