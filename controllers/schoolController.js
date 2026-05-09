const db = require("../db/db");

// =============================
// Add School Controller
// =============================

const addSchool = (req, res) => {

    const { name, address, latitude, longitude } = req.body;

    // Validation
    if (
        !name ||
        !address ||
        latitude === undefined ||
        longitude === undefined
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    // Validate latitude and longitude
    if (
        typeof latitude !== "number" ||
        typeof longitude !== "number"
    ) {
        return res.status(400).json({
            success: false,
            message: "Latitude and longitude must be numbers"
        });
    }

    const query = `
        INSERT INTO schools (name, address, latitude, longitude)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        query,
        [name, address, latitude, longitude],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error",
                    error: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: "School added successfully",
                schoolId: result.insertId
            });
        }
    );
};

// =============================
// Haversine Formula
// =============================

const calculateDistance = (
    lat1,
    lon1,
    lat2,
    lon2
) => {

    const toRad = (value) => (value * Math.PI) / 180;

    const R = 6371;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c =
        2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return R * c;
};

// =============================
// List Schools Controller
// =============================

const listSchools = (req, res) => {

    const userLat = parseFloat(req.query.latitude);
    const userLon = parseFloat(req.query.longitude);

    // Validation
    if (
        isNaN(userLat) ||
        isNaN(userLon)
    ) {
        return res.status(400).json({
            success: false,
            message: "Valid latitude and longitude are required"
        });
    }

    const query = "SELECT * FROM schools";

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error",
                error: err.message
            });
        }

        const schoolsWithDistance = results.map((school) => {

            const distance = calculateDistance(
                userLat,
                userLon,
                school.latitude,
                school.longitude
            );

            return {
                ...school,
                distanceInKm: Number(distance.toFixed(2))
            };
        });

        // Sort nearest schools
        schoolsWithDistance.sort(
            (a, b) => a.distanceInKm - b.distanceInKm
        );

        res.status(200).json({
            success: true,
            count: schoolsWithDistance.length,
            schools: schoolsWithDistance
        });
    });
};

// =============================
// EXPORT FUNCTIONS
// =============================

module.exports = {
    addSchool,
    listSchools
};