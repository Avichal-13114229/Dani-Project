// dani-backend/routes/categories.js
var express = require('express');
var router = express.Router();
var pool = require('./pool');
var upload = require('./multer');

router.post('/add_category', upload.single('categoryIcon'), function(req, res, next) {
    try{
        pool.daniPool.query("INSERT INTO category (companyID, categoryName, categoryIcon) VALUES(?,?,?)", [req.body.companyID, req.body.categoryName, req.file.filename], function(error, results) {
            if(error) {
                console.error("Error occurred while inserting category:", error);
                res.status(500).json({ status: false, message: "Error occurred while inserting category" });
            } 
            else {
                res.status(200).json({ status: true, message: "Category added successfully" });
            }
        });
    } 
    catch(error) {
        console.error("Unexpected error occurred:", error);
        res.status(500).json({ status: false, message: "Unexpected error occurred" });
    }
});

router.get('/display_all_category', function(req, res, next) {
    try
    {       
        pool.daniPool.query(`
            SELECT
                cat.companyID,
                c.companyName,
                cat.categoryID,
                cat.categoryName,
                cat.categoryIcon
            FROM category cat
            LEFT JOIN companies c
            ON cat.companyID = c.companyID`, function(error, result) {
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

router.post('/edit_category_details', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "UPDATE category SET categoryName=? WHERE categoryId=?",
            [
                req.body.categoryName,
                req.body.categoryID
            ],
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
                        message:"category details updated successfully"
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
    
router.post('/edit_category_icon', upload.single('categoryIcon'), function(req, res, next) {

    try
    {
        pool.daniPool.query("update category set categoryIcon=? where categoryID=?",
            [
                req.file.filename,
                req.body.categoryid
            ],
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
                        message:"category icon updated successfully"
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

router.post('/delete_category', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "delete from category where categoryID=?",
            [req.body.categoryid],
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
                        message:"category deleted successfully"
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

router.get('/display_all_category_by_company/:companyID', function(req, res, next) {
    try
    {
        pool.daniPool.query("select * from category where companyID=?", [req.params.companyID], function(error, result) {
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

module.exports = router;

// companyName, categoryName, icon
