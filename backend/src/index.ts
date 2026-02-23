import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRouter);

// Handle body-parser / express.json() errors (invalid JSON, etc.)
app.use((err: Error & { status?: number; body?: unknown }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT ?? 3001;
const HOST = process.env.HOST ?? '0.0.0.0';
app.listen(Number(PORT), HOST, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
