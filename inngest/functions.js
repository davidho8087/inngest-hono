import { inngest } from './client.js';

// Step names
const STEP_GENERATE_GREETING = 'generate-greeting';

// Generate greeting message
const generateGreeting = () => {
  const now = new Date().toISOString();
  console.log(`[${now}] Scheduled greeting running!`);
  return {
    message: 'Hello from scheduled function!',
    timestamp: now
  };
};

// Scheduled task - runs every minute
export const scheduledGreeting = inngest.createFunction(
  { id: 'scheduled-greeting' },
  { cron: '* * * * *' }, // Every minute
  async ({ step }) => {
    const greeting = await step.run(STEP_GENERATE_GREETING, generateGreeting);
    return greeting;
  }
);
