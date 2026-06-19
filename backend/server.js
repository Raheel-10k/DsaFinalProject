const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const networkRoutes = require('./routes/networkRoutes');

const app = express();
const PORT = 5005;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/network', networkRoutes);

app.listen(PORT, () => {
  console.log(`Backend Server running on http://localhost:${PORT}`);
});
