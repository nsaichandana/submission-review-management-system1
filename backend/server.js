require(`dotenv`).config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const dotenv = require('dotenv');

const app = express();
connectDB();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Server is running...');
});

app.use('/api/auth', authRoutes);
app.use("/api/submissions", require("./routes/submissionRoutes"));

app.get('/', (req, res) => {
  res.send('server is running....');
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
