# Hono + Inngest Application

A Hono.js application integrated with Inngest for durable function execution.

## Getting Started

### Option 1: Run Everything at Once (Recommended)

```bash
npm run dev:all
```

This runs both the Hono app (with watch mode) and Inngest dev server concurrently.

### Option 2: Run Separately

**Terminal 1** - Start the Inngest dev server:
```bash
npm run inngest:dev
```

**Terminal 2** - Start the application:
```bash
npm run dev
```

### Available Scripts

- `npm start` - Start the Hono app (production)
- `npm run dev` - Start the Hono app with watch mode
- `npm run inngest:dev` - Start the Inngest dev server
- `npm run dev:all` - Run both app and Inngest dev server concurrently

### What You Get

- **Hono app**: `http://localhost:3300`
- **Inngest Dev Server**: `http://localhost:8288`
  - View and test your functions
  - See event history
  - Monitor function executions

## Available Endpoints

### HTTP Routes

- `GET /` - Welcome message with endpoint list
- `GET /api/hello/:name` - Greeting endpoint
- `POST /api/trigger` - Manually trigger Inngest events
- `POST /api/users` - Create user and trigger Inngest workflow
- `GET/POST /api/inngest` - Inngest endpoint for function registration

### Inngest Functions

#### Event-Triggered Functions

**helloWorld** - Triggered by `test/hello.world` event
- Simple greeting function with sleep step
- Expects `email` or `name` in event data

**processUser** - Triggered by `user/created` event
- Multi-step workflow: validate, send email, create profile
- Expects `userId` and `email` in event data

**reengageUser** - Triggered by `user/reengage` event
- Sends re-engagement email to inactive users
- Triggered by the `processInactiveUsers` scheduled function

#### Scheduled Functions (Cron)

**scheduledGreeting** - `* * * * *` (Every minute)
- Simple scheduled task that runs every minute
- Great for testing scheduled functions

**dailyReport** - `0 9 * * *` (Daily at 9 AM UTC)
- Generates daily reports with user statistics
- Multi-step: fetch data → generate report → send to admins

**weeklyCleanup** - `TZ=America/New_York 0 0 * * 0` (Sunday midnight NY time)
- Performs weekly cleanup of old data
- Demonstrates timezone-specific scheduling

**processInactiveUsers** - `0 10 * * 1` (Monday at 10 AM UTC)
- Fan-out pattern: fetches inactive users and triggers individual re-engagement events
- Sends `user/reengage` event for each inactive user (processed in parallel)

## Cron Syntax Reference

Scheduled functions use standard cron syntax: `minute hour day month weekday`

```
* * * * *
│ │ │ │ │
│ │ │ │ └─ Weekday (0-6, Sunday=0)
│ │ │ └─── Month (1-12)
│ │ └───── Day (1-31)
│ └─────── Hour (0-23)
└───────── Minute (0-59)
```

### Common Examples

- `* * * * *` - Every minute
- `0 * * * *` - Every hour at minute 0
- `0 9 * * *` - Daily at 9:00 AM UTC
- `0 9 * * 1-5` - Weekdays at 9:00 AM
- `0 0 * * 0` - Every Sunday at midnight
- `0 0 1 * *` - First day of every month at midnight
- `TZ=America/New_York 0 9 * * *` - 9 AM New York time

## Testing

### View scheduled functions:

Once you run `npm run dev:all`, visit `http://localhost:8288` to see all your scheduled functions. The `scheduledGreeting` function will run every minute automatically!

### Trigger the hello world function:

```bash
curl -X POST http://localhost:3300/api/trigger \
  -H "Content-Type: application/json" \
  -d '{"eventType": "test/hello.world", "data": {"email": "test@example.com"}}'
```

### Create a user (triggers processUser function):

```bash
curl -X POST http://localhost:3300/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "name": "John Doe"}'
```

### View function executions:

Visit the Inngest Dev Server at `http://localhost:8288` to see your functions execute in real-time.

## Testing Failures and Retries

Want to see how Inngest handles failures and retries? We have built-in failure test functions!

### Scheduled Failure Tests (Run Automatically)

- **alwaysFails** - Every 2 minutes, always fails (shows retry behavior)
- **failsThenSucceeds** - Every 3 minutes, fails twice then succeeds (shows recovery)
- **failsAtStep2** - Every 5 minutes, step 2 fails (shows durable execution)

### Manual Failure Tests

```bash
# Random failure (50% chance)
curl -X POST http://localhost:3300/api/test/random-failure -H "Content-Type: application/json"

# Timeout simulation
curl -X POST http://localhost:3300/api/test/timeout -H "Content-Type: application/json"
```

### Watch the Magic

1. Run `npm run dev:all`
2. Visit `http://localhost:8288`
3. Watch failures retry automatically with exponential backoff
4. See how only failed steps retry (not entire functions)

**📖 For detailed failure testing guide, see [FAILURE_TESTING.md](./FAILURE_TESTING.md)**

## Project Structure

```
inngest-node/
├── inngest/
│   ├── client.js                # Inngest client configuration
│   └── functions.js             # All Inngest functions (12 total)
├── index.js                     # Main Hono application
├── package.json
├── README.md                    # This file
├── SCHEDULED_FUNCTIONS.md       # Cron scheduling guide
└── FAILURE_TESTING.md           # Failure testing guide
```
