const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/cafes", async (req, res) => {

    try {

        const { lat, lon } = req.query;

        if (!lat || !lon) {
            return res.status(400).json({
                message: "Latitude and Longitude required"
            });
        }

        const url =
            `https://api.geoapify.com/v2/places?categories=catering.cafe&filter=circle:${lon},${lat},50000&limit=20&apiKey=${process.env.API_KEY}`;

        const response = await axios.get(url);

        console.log("Geoapify Response:");
        console.log(response.data);

        // Always return the features array
        return res.json(response.data.features);

    } catch (err) {

        console.log(err.response?.data || err.message);

        return res.status(500).json({
            message: "Unable to fetch cafes"
        });

    }

});

router.get("/location", async (req, res) => {

    try {

        const { lat, lon } = req.query;

        const url =
        `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${process.env.API_KEY}`;

        const response = await axios.get(url);

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch location"
        });

    }

});

module.exports = router;