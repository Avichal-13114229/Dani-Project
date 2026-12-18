// dani-backend/routes/bills.js
var express = require('express');
var router = express.Router();
var pool = require('./pool');

// ---- small helpers (kept at top of file) ----
const PAYMENT_METHODS = ['cash', 'card', 'upi'];
const MAX_ITEMS = 200;
const MAX_QTY = 1000;

function round2(n) {
    return Math.round(Number(n) * 100) / 100;
}

// an error we throw on purpose, so the catch block can answer 400 instead of 500
function httpError(statusCode, message) {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
}

router.post('/add_bill', async function (req, res) {
    const { customer, items } = req.body || {};

    // ---------- 1. validate (BEFORE getting a connection) ----------
    if (!customer || typeof customer !== 'object') {
        return res.status(400).json({ status: false, message: 'customer is required' });
    }

    // accept both snake_case and camelCase, then normalise
    const customerName = String(customer.customer_name  ?? customer.name ?? '').trim();
    const phoneNumber = String(customer.phone_number ?? customer.phone ?? '').trim();
    const paymentMethod = String(customer.payment_method ?? customer.paymentMethod ?? '').trim().toLowerCase();
    const rating = (customer.rating === undefined || customer.rating === null || customer.rating === '') ? null : Number(customer.rating);

    if (!customerName || customerName.length > 256) {
        return res.status(400).json({ status: false, message: 'customer name is required (max 256 chars)' });
    }
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
        return res.status(400).json({ status: false, message: 'phone number is invalid' });
    }
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
        return res.status(400).json({ status: false, message: 'payment_method is invalid' });
    }
    if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
        return res.status(400).json({ status: false, message: 'rating must be an integer 1-5' });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ status: false, message: 'items must be a non-empty array' });
    }
    if (items.length > MAX_ITEMS) {
        return res.status(400).json({ status: false, message: `too many items (max ${MAX_ITEMS})` });
    }

    const cleanItems = [];
    for (let i = 0; i < items.length; i++) {
        const raw = items[i] || {};
        const productSizeID = Number(raw.productSizeID ?? raw.product_size_id);
        const quantity      = Number(raw.quantity);

        if (!Number.isInteger(productSizeID) || productSizeID <= 0) {
            return res.status(400).json({ status: false, message: `items[${i}].productSizeID is invalid` });
        }
        if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_QTY) {
            return res.status(400).json({ status: false, message: `items[${i}].quantity is invalid` });
        }
        cleanItems.push({ productSizeID, quantity });
    }
    // NOTE: prices are intentionally NOT read from the request body.
    // The client only tells us WHAT was sold and HOW MANY; the DB tells us the price.

    const db = pool.daniPool.promise();
    let conn;
    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        // ---------- 2. look up prices from the database ----------
        const uniqueIds = [...new Set(cleanItems.map(it => it.productSizeID))];
        const placeholders = uniqueIds.map(() => '?').join(',');

        const [rows] = await conn.query(
            `SELECT ps.productSizeID,
                    ps.productSize,
                    p.productID,
                    p.productTitle,
                    p.markedPrice,
                    p.sellingPrice,
                    p.tax
               FROM \`product-size\` ps
               JOIN products p ON p.productID = ps.productID
              WHERE ps.productSizeID IN (${placeholders})`,
            uniqueIds
        );

        if (rows.length !== uniqueIds.length) {
            const found = new Set(rows.map(r => r.productSizeID));
            const missing = uniqueIds.filter(id => !found.has(id));
            throw httpError(400, `unknown productSizeID(s): ${missing.join(', ')}`);
        }

        const priceById = new Map(rows.map(r => [r.productSizeID, r]));

        const lineItems = cleanItems.map(it => {
            const p = priceById.get(it.productSizeID);
            const markedPrice  = round2(p.markedPrice);
            const sellingPrice = round2(p.sellingPrice);
            const lineTotal = round2(sellingPrice * it.quantity); 
            const tax = round2(p.tax);

            /*
                these values are for bill generation,
                so we won't be showing them to the customers, until final bill is printed..
            */
           const taxable = round2(lineTotal / (1 + tax / 100));
            const taxAmount = round2(lineTotal - taxable);
            const cgst = round2(taxAmount / 2);
            const sgst = round2(taxAmount - cgst);

            return {
                line_total: lineTotal,
                productSizeID: p.productSizeID,
                product_name: p.productTitle,
                size_name: p.productSize,
                marked_price: markedPrice,
                selling_price: sellingPrice,
                quantity: it.quantity,
                tax_amount: taxAmount,
                taxable,
                tax,
                cgst,
                sgst
            };
        });

        /*
            below we are storing total/tax values for bills table
        */

        const grandTotal = round2(
            lineItems.reduce((sum, li) => sum + li.line_total, 0)
        );

        const totalTaxable = round2(
            lineItems.reduce((sum, li) => sum + (li.tax_amount), 0)
        );

        const totalCgst = round2(
            lineItems.reduce((sum, li) => sum + (li.cgst), 0)
        );

        const totalSgst = round2(
            lineItems.reduce((sum, li) => sum + (li.sgst), 0)
        );

        // ---------- 3. insert into bills, keep the insertId ----------
        const [billResult] = await conn.query(
            `INSERT INTO bills (customer_name, phone_number, payment_method, rating, grand_total, total_taxable, total_cgst, total_sgst)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [customerName, phoneNumber, paymentMethod, rating, grandTotal, totalTaxable, totalCgst, totalSgst]
        );
        const billId = billResult.insertId;

        // ---------- 4. insert all rows into bill_items ----------
        const values = lineItems.map(li => [
            billId,
            li.productSizeID,
            li.product_name,
            li.size_name,
            li.quantity,
            li.line_total,
            li.tax_amount,
            li.tax,
            li.cgst,
            li.sgst
        ]);

        const [itemsResult] = await conn.query(
            'INSERT INTO bill_items ' +
            '(`Bill_id`, productSizeID, product_name, size_name, quantity, line_total, tax_amount, tax, cgst, sgst) ' +
            'VALUES ?',
            [values]                      // <-- double array: mysql2 expands this into (…),(…),(…)
        );

        if (itemsResult.affectedRows !== values.length) {
            throw new Error(`expected ${values.length} item rows, inserted ${itemsResult.affectedRows}`);
        }

        // Read the database-generated date and time for the invoice.
        const [[billDateTime]] = await conn.query(
            `SELECT DATE_FORMAT(\`date\`, '%d-%m-%Y') AS date,
                    TIME_FORMAT(\`time\`, '%h:%i %p') AS time
               FROM bills
              WHERE Bill_id = ?`,
            [billId]
        );

        await conn.commit();
        res.status(200).json({ 
            status: true, 
            billId, 
            
            customer: {
                name: customerName,
                phone: phoneNumber,
                paymentMethod,
                rating
            },

            items: lineItems.map(li => ({
                id: li.productSizeID,
                productSizeID: li.productSizeID,
                name: li.product_name,
                size: li.size_name,
                price: li.marked_price,
                sellPrice: li.selling_price,
                tax: li.tax,
                qty: li.quantity,
                lineTotal: li.line_total,
                taxAmount: li.tax_amount,
                cgst: li.cgst,
                sgst: li.sgst
            })),

            grandTotal,
            totalTaxable,
            totalCgst,
            totalSgst,

            date: billDateTime?.date,
            time: billDateTime?.time
        });
    } catch (e) {
        if (conn) {
            try { 
                await conn.rollback(); 
            } catch (rollbackError) {
                console.log('roll-back failed:', rollbackError);
            }
        }
        console.log(e);
        if (e && e.statusCode) {
            return res.status(e.statusCode).json({ status: false, message: e.message });
        }
        res.status(500).json({ status: false, message: 'Could not save the bill' });
    } finally {
        if (conn) {
            conn.release();
        }
    }
});

module.exports = router;