import express from 'express';
import cors from 'cors';
import { getDashboardData } from './services/dashboardService';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

app.get('/api/dashboard', (req, res) => {
  const data = getDashboardData();
  res.json(data);
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
