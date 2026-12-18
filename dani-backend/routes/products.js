// dani-backend/routes/products.js
var express = require('express');
var router = express.Router();
var pool = require('./pool');
var upload = require('./multer');

router.post('/add_products', upload.single('icon'), function(req, res) {
    // it will check if tax is a number
    const tax = Number(req.body.tax);
    if (req.body.tax === undefined || req.body.tax === '' || !Number.isFinite(tax) || tax < 0 || tax > 100) {
        return res.status(400).json({ status: false, message: "tax must be a number between 0 and 100" });
    }
    // it will check if marked price is a number
    const markedPrice = Number(req.body.markedPrice);
    if (req.body.markedPrice === undefined || req.body.markedPrice === '' || !Number.isFinite(markedPrice) || markedPrice < 0) {
        return res.status(400).json({ status: false, message: "Marked Price has to be a number" });
    }
    // it will check if selling price is a number
    const sellingPrice = Number(req.body.sellingPrice);
    if (req.body.sellingPrice === undefined || req.body.sellingPrice === '' || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
        return res.status(400).json({ status: false, message: "Selling Price has to be number" });
    }

    try{
        pool.daniPool.query("INSERT INTO products (companyID, categoryID, subCategoryID, productTitle, gender, markedPrice, sellingPrice, tax, description, icon ) VALUES(?,?,?,?,?,?,?,?,?,?)",
            [
                req.body.companyID, 
                req.body.categoryID, 
                req.body.subCategoryID, 
                req.body.productTitle, 
                req.body.gender, 
                markedPrice, 
                sellingPrice, 
                tax, 
                req.body.description,
                req.file.filename
            ], function(error, results) {
            if(error) {
                console.error("Error occurred while inserting Product:", error);
                return res.status(500).json({ status: false, message: "Error occurred while inserting product" });
            } 
            
            const sizes = JSON.parse(req.body.productSize || '[]');
            const productID = results.insertId;
            const sizeArray = sizes.map((size) => [
                productID, size
            ]);
            pool.daniPool.query("INSERT INTO `product-size` (productID, productSize) values ?", [sizeArray], function(error, results) {
                if(error) {
                    console.error("Error occurred while inserting size for the products:", error);
                    return res.status(500).json({ 
                        status: false, 
                        message: "Error occurred while inserting size for the products"
                    });
                } 
                else {
                    return res.status(200).json({
                        status: true,
                        message: "Product added successfully"
                    });
                }
            })
        });
    } 
    catch(error) {
        console.error("Unexpected error occurred:", error);
        res.status(500).json({ status: false, message: "Unexpected error occurred" });
    }
});

router.get('/display_all_Products', function(req, res) {
    try
    {
        // {companyID, categoryID, subCategoryID, productTitle, gender, markedPrice, sellingPrice, rating, description, icon}
        pool.daniPool.query(`
            SELECT
            p.companyID,
            c.companyName,
            p.categoryID,
            cat.categoryName,
            p.subCategoryID,
            sc.\`sub-categoryName\`,
            p.productID,
            p.productTitle,
            ps.productSize,
            ps.productSizeID,
            p.gender,
            p.markedPrice,
            p.sellingPrice,
            p.tax,
            p.icon

            FROM products p

            LEFT JOIN companies c
            ON p.companyID = c.companyID

            LEFT JOIN category cat
            ON p.categoryID = cat.categoryID

            LEFT JOIN \`sub-category\` sc
            ON p.subCategoryID = sc.\`sub-categoryID\`
            
            LEFT JOIN \`product-size\` ps
            ON p.productID = ps.ProductID`, function(error, result) {
            if(error)
            {
                res.status(500).json({status: false, message: "contanct your administrator"});
            }
            else
            {
                res.status(200).json({status:true, message: "Data Found", data: result});
            }
        });
    }
    catch(err)
    {
        res.status(500).json({status:false, message:"contact your administrator"});
    }

});

router.get('/fetch_all_products', function(req, res){
    try
    {
        pool.daniPool.query(`
            SELECT
              ps.productSizeID  AS id,
              p.productTitle    AS name,
              ps.productSize    AS size,
              c.companyName     AS company,
              cat.categoryName  AS category,
              p.markedPrice    AS price,
              p.sellingPrice    AS sellPrice,
              p.tax AS tax
            FROM \`product-size\` ps
            JOIN products p        ON p.productID = ps.productID
            JOIN companies c       ON c.companyID = p.companyID
            LEFT JOIN category cat ON cat.categoryID = p.categoryID
            ORDER BY p.productTitle, ps.productSize`,
            function(error, result) {
                if(error)
                {
                    console.log(error);   // <- shows the real reason in the terminal
                    res.status(500).json({status: false, message: "contact your administrator"});
                }
                else
                {
                    res.status(200).json({status:true, message: "Data Found", data: result});
                }
        });
    }
    catch(err)
    {
        console.log(err);
        res.status(500).json({status:false, message:"contact your administrator"});
    }
}); 

// Update only the fields available in the edit form
router.post('/edit_product_details', function(req, res) {
    const { productID, productTitle, gender } = req.body;
    const markedPrice = Number(req.body.markedPrice);
    const sellingPrice = Number(req.body.sellingPrice);
    const tax = Number(req.body.tax);

    if (!productID || !productTitle || !productTitle.trim()) {
        return res.status(400).json({
            status: false,
            message: "Product title cannot be empty"
        });
    }

    if (!["Male", "Female", "Neutral"].includes(gender)) {
        return res.status(400).json({
            status: false,
            message: "Please select a valid gender"
        });
    }

    if (!Number.isFinite(markedPrice) || markedPrice < 0 ||
        !Number.isFinite(sellingPrice) || sellingPrice < 0) {
        return res.status(400).json({
            status: false,
            message: "Prices must be valid non-negative numbers"
        });
    }

    if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
        return res.status(400).json({
            status: false,
            message: "GST must be between 0 and 100"
        });
    }

    pool.daniPool.query(
        `UPDATE products
         SET productTitle = ?,
             gender = ?,
             markedPrice = ?,
             sellingPrice = ?,
             tax = ?
         WHERE productID = ?`,
        [
            productTitle.trim(),
            gender,
            markedPrice,
            sellingPrice,
            tax,
            productID
        ],
        function(error, result) {
            if (error) {
                console.error("Error updating product:", error);
                return res.status(500).json({
                    status: false,
                    message: "Unable to update product"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    status: false,
                    message: "Product not found"
                });
            }

            return res.status(200).json({
                status: true,
                message: "Product updated successfully"
            });
        }
    );
});

router.post('/delete_product', function(req, res) {
    const productID = req.body.productID;

    if (!productID) {
        return res.status(400).json({
            status: false,
            message: "Product ID is required"
        });
    }

    pool.daniPool.getConnection(function(error, connection) {
        if (error) {
            console.error("Database connection error:", error);
            return res.status(500).json({
                status: false,
                message: "Unable to connect to database"
            });
        }

        connection.beginTransaction(function(error) {
            if (error) {
                connection.release();
                return res.status(500).json({
                    status: false,
                    message: "Unable to start transaction"
                });
            }

            // First delete all sizes belonging to this product
            connection.query(
                "DELETE FROM `product-size` WHERE productID = ?",
                [productID],
                function(error) {
                    if (error) {
                        return connection.rollback(function() {
                            connection.release();
                            console.error("Error deleting product sizes:", error);
                            res.status(500).json({
                                status: false,
                                message: "Unable to delete product sizes"
                            });
                        });
                    }

                    // Then delete the product itself
                    connection.query(
                        "DELETE FROM products WHERE productID = ?",
                        [productID],
                        function(error, result) {
                            if (error || result.affectedRows === 0) {
                                return connection.rollback(function() {
                                    connection.release();
                                    console.error("Error deleting product:", error);
                                    res.status(error ? 500 : 404).json({
                                        status: false,
                                        message: error
                                            ? "Unable to delete product"
                                            : "Product not found"
                                    });
                                });
                            }

                            connection.commit(function(error) {
                                if (error) {
                                    return connection.rollback(function() {
                                        connection.release();
                                        res.status(500).json({
                                            status: false,
                                            message: "Unable to complete deletion"
                                        });
                                    });
                                }

                                connection.release();
                                return res.status(200).json({
                                    status: true,
                                    message: "Product deleted successfully"
                                });
                            });
                        }
                    );
                }
            );
        });
    });
});

router.post('/delete_product_by_size', function(req, res) {

    try
    {
        pool.daniPool.query(`DELETE FROM \`product-size\` WHERE productSizeID = ?`,[req.body.productSizeID],
            function(error, result)
            {
                if(error)
                {
                    res.status(500).json({
                        status:false,
                        message:"contact your administrator"
                    });
                }
                else
                {
                    res.status(200).json({
                        status:true,
                        message:"product deleted successfully"
                    });
                }
            }
        );
    }
    catch(err)
    {
        res.status(500).json({
            status:false,
            message:"contact your administrator"
        });
    }

});

module.exports = router;
// {companyID, categoryID, subCategoryID, productTitle, gender, markedPrice, sellingPrice, rating, description, icon} ==> these are the fieldnames in my sql file..