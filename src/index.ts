import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import apiRoutes from './routes';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ 
  origin: 'https://finance-frontend-eta-five.vercel.app/', 
  credentials: true 
}));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/v1', apiRoutes);

app.use('/{*rest}', (_req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
