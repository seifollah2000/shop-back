import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env';
import routes from './routes';
import { notFound, errorHandler } from './middleware/error.middleware';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'PoliceShop API is running...',
    version: '1.0.0',
    environment: config.nodeEnv,
  });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
