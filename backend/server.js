const express = require('express');
const app = express();
const mongoose = require('mongoose');
require('dotenv').config();


const databaseURL = process.env.MONGO_URI;

mongoose.connect(databaseURL).then(()=>{
  console.log("FireShare is successfully connected to the MongoDB Cloud Database!");
}).catch((error)=>{
  console.error("Database connection failed. Here is the error:", error);

});

app.get('/', (request, response)=>{
  response.send("FireShare server is up and running perfectly!");
})

const PORT = 5000;

app.listen(PORT,()=>{
  console.log(`Server is running on port http://localhost:${PORT}`);
})