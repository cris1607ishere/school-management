const express = require("express");

const router = express.Router();

const {
    addSchool,
    listSchools
} = require("../controllers/schoolController");

// Add School Route
router.post("/addSchool", addSchool);

// List Schools Route
router.get("/listSchools", listSchools);

module.exports = router;