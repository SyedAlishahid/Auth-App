const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const PORT = 8080;
const cors = require('cors');
const connectDB = require('./db/db.js')
const router = require('./routes/router.js')

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(cors())
app.use(cookieParser())
app.use('/api/users/v3', router)

connectDB();
app.get("/", (req, res) => {
  res.send("Server is running...");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
