// Dashboard summary counts used by the React admin home page.
var express = require('express');
var router = express.Router();
var pool = require('./pool');

router.get('/summary', function(req, res) {
    const summaryQuery = `
        SELECT
            (SELECT COUNT(*) FROM companies) AS companies,
            (SELECT COUNT(*) FROM category) AS categories,
            (SELECT COUNT(*) FROM \`sub-category\`) AS subCategories,
            (SELECT COUNT(DISTINCT productID) FROM products) AS products
    `;

    pool.daniPool.query(summaryQuery, function(error, results) {
        if (error) {
            console.error('Error fetching dashboard summary:', error);
            return res.status(500).json({
                status: false,
                message: 'Unable to load dashboard summary'
            });
        }

        const counts = results[0];

        res.status(200).json({
            status: true,
            message: 'Dashboard summary loaded',
            data: {
                companies: Number(counts.companies),
                categories: Number(counts.categories),
                subCategories: Number(counts.subCategories),
                products: Number(counts.products),
                // The current backend does not yet define bill storage or a bill API.
                // Keep this unavailable rather than showing a misleading zero.
                bills: null,
                billsAvailable: false
            }
        });
    });
});

module.exports = router;
