// dani-backend/routes/subCategories.js
var express = require('express');
var router = express.Router();
var pool = require('./pool');
var upload = require('./multer');

router.post('/add_subCategory', upload.single('subCategoryIcon'), function(req, res, next) {
    try{
        pool.daniPool.query("INSERT INTO `sub-category` (companyID, categoryID, `sub-categoryName`, `sub-categoryIcon`) VALUES(?,?,?,?)", [req.body.companyID, req.body.categoryID, req.body.subCategoryName, req.file.filename], function(error, results) {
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

router.get('/display_all_subCategory', function(req, res, next) {
    try
    {
        pool.daniPool.query(`
            SELECT
            sc.companyID,
            c.companyName,
            sc.categoryID,
            cat.categoryName,
            sc.\`sub-categoryID\`,
            sc.\`sub-categoryName\`,
            sc.\`sub-categoryIcon\`

            FROM \`sub-category\` sc
                    
            LEFT JOIN companies c
            ON sc.companyID = c.companyID
                    
            LEFT JOIN category cat
            ON sc.categoryID = cat.categoryID`, function(error, result) {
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

router.get('/display_all_subCategory_by_category/:categoryID', function(req, res, next) {
    try
    {
        pool.daniPool.query("select * from `sub-category` where categoryID=?", [req.params.categoryID], function(error, result) {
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

router.post('/edit_subCategory_details', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "UPDATE `sub-category` SET `sub-categoryName`=? WHERE `sub-categoryID`=?",
            [
                req.body.subCategoryName,
                req.body.subCategoryID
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
                        message:"sub-category details updated successfully"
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
    
router.post('/edit_subCategory_icon', upload.single('subCategoryIcon'), function(req, res, next) {

    try
    {
        pool.daniPool.query("update `sub-category` set `sub-categoryIcon`=? where `sub-categoryID`=?",
            [
                req.file.filename,
                req.body.subCategoryID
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
                        message:"sub-category icon updated successfully"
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

router.post('/delete_subCategory', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "delete from `sub-category` where `sub-categoryID`=?",
            [req.body.subCategoryID],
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
                        message:"sub-category deleted successfully"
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

// companyName, categoryName, icon
