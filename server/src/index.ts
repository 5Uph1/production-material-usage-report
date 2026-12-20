import express from 'express';
import { openDatabase } from './config/database';
import { createReportRoutes } from './routes/report.routes';

const app = express();
const database = openDatabase();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json());
app.use('/api/reports', createReportRoutes(database));

const server = app.listen(port, () => {
  console.log(`Production report API listening on http://localhost:${port}`);
});

function closeServer(): void {
  server.close((error) => {
    if (error) {
      console.error('Gagal menghentikan server:', error);
      process.exitCode = 1;
    }
    database.close();
  });
}

process.on('SIGINT', closeServer);
process.on('SIGTERM', closeServer);
