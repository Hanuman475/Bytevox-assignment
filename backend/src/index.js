import express from 'express';
import cors from 'cors';

import { MatchingEngine } from './matchingEngine.js';
import { createRoutes } from './routes.js';

const app = express();
app.use(cors());
app.use(express.json());

const engine = new MatchingEngine();
app.use('/api', createRoutes(engine));

const port = process.env.PORT ? Number(process.env.PORT) : 3001;
app.listen(port, () => {
  console.log(`ByteVox backend listening on http://localhost:${port}`);
});

