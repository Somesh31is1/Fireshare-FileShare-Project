const express = require('express');
const app = express();
app.use(express.json());

const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const PORT = 5000;
const fileRoutes = require('./routes/files');
const showRoutes = require('./routes/show');
const downloadRoutes = require('./routes/download');
const databaseURL = process.env.MONGO_URI;

mongoose.connect(databaseURL).then(()=>{
  console.log("FireShare is successfully connected to the MongoDB Cloud Database!");
}).catch((error)=>{
  console.error("Database connection failed. Here is the error:", error);

});

app.use(cors());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/files', fileRoutes);
app.use('/api/files/show', showRoutes);
app.use('/api/files/download', downloadRoutes);

app.get('/', (request, response)=>{
  response.send("FireShare server is up and running perfectly!");
})



app.listen(PORT,()=>{
  console.log(`Server is running on port http://localhost:${PORT}`);
})