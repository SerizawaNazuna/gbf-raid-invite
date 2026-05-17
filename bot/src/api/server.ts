import express from 'express';
import cors from 'cors';
import { prisma } from '../client';

export function startApiServer() {
  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors());
  app.use(express.json());

  app.get('/api/raids/:id', async (req, res) => {
    try {
      const raid = await prisma.raid.findUnique({
        where: { id: req.params.id },
        include: { participants: true },
      });

      if (!raid) {
        return res.status(404).json({ error: 'Raid not found' });
      }

      res.json(raid);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.listen(PORT, () => {
    console.log(`API Server running on port ${PORT}`);
  });
}
