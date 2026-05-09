const express = require("express");
const cors = require("cors");

require("dotenv").config();

const schoolRoutes = require("./routes/schoolRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/", schoolRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("School Management API Running");
});

// Port
const PORT = process.env.PORT || 3000;

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});