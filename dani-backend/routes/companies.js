// dani-backend/routes/companies.js
var express = require('express');
var router = express.Router();
var pool = require('./pool');
var upload = require('./multer');

router.post('/add_company', upload.single('icon'), function(req, res, next) {
  
    try
    {
        pool.daniPool.query("insert into companies (companyName, contactPerson, emailAddress, mobileNO, gstNO, gstType, icon) values(?, ?, ?, ?, ?, ?, ?)",[req.body.companyName, req.body.contactPerson, req.body.emailAddress, req.body.mobileNO, req.body.gstNO, req.body.gstType, req.file.filename], function(error, result) {
            if(error)
            {
                res.status(500).json({status:false, message:"contact your administrator"});
            }
            else
            {
                res.status(200).json({status:true, message:"Company added successfully"});
            }
        }); 
    }

    catch(err)
    {
        res.status(500).json({status:false, message:"contact your administrator"});
    }
});

router.get('/display_all_company', function(req, res, next) {
    try
    {
        pool.daniPool.query("select * from companies", function(error, result) {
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

router.post('/edit_company_details', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "update companies set companyName=?, contactPerson=?, emailAddress=?, mobileNO=?, gstNO=?, gstType=? where companyId=?",
            [
                req.body.companyName,
                req.body.contactPerson,
                req.body.emailAddress,
                req.body.mobileNO,
                req.body.gstNO,
                req.body.gstType,
                req.body.companyid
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
                        message:"Company details updated successfully"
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
    
router.post('/edit_company_icon', upload.single('companyIcon'), function(req, res, next) {

    try
    {
        pool.daniPool.query("update companies set icon=? where companyId=?",
            [
                req.file.filename,
                req.body.companyid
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
                        message:"Company icon updated successfully"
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

router.post('/delete_company', function(req, res, next) {

    try
    {
        pool.daniPool.query(
            "delete from companies where companyId=?",
            [req.body.companyid],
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
                        message:"Company deleted successfully"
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

// companyName, contactPerson, emailAddress, mobileNO, gstNO, gstType, icon