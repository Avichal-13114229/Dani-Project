// import * as React from "react";
import { Grid, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, Typography } from "@mui/material"; 

// Offer = how much cheaper the selling price is than the marked price.
// Returns { amount, percent } per single unit; both 0 when there is no offer.

/*const getOffer = (p) => {
    const marked = Number(p.markedPrice);
    const selling = Number(p.price);
    if (!marked || marked <= selling) return { amount: 0, percent: 0 };
    const amount = marked - selling;
    return { amount, percent: Math.round((amount / marked) * 100) };
};*/

/* variable is same as round2() function used by bills.js in backend.,
   this will make both values same, so its easy to use..
*/
const variable = (n) => Math.round(Number(n)*100)/100;
const money = (n) => `₹${variable(n).toLocaleString("en-IN")}`;

// items       -> products on the bill, each one has a `qty` field
// onChangeQty -> (id, +1 or -1); billing.jsx removes the item when qty reaches 0
export default function SelectedProducts({ items = [], onChangeQty }) {

    const getOffer = (p) => {
        const marked = Number(p.price);       // marked price
        const selling = Number(p.sellPrice);  // selling price
        if (!marked || marked <= selling) return { amount: 0, percent: 0 };
        const amount = marked - selling;
        return { amount, percent: Math.round((amount / marked) * 100) };
    };

    // total = selling price * quantity (selling price is already the discounted price)
    const grandTotal = variable(items.reduce((sum, p) => sum + variable(Number(p.sellPrice) * p.qty), 0));

    return (
        <div className="flex justify-center items-center w-full h-full rounded-[10px] shadow-[0_5px_10px_rgb(0,0,0)]" >
            <Paper className="w-full h-full elevation-1 rounded-[10px] border-2 border-black bg-[rgb(169,204,136)] p-0.5">
                <h1 className="text-lg font-bold justify-self-center underline">Selected Products</h1>
                <Grid className="flex w-full h-full justify-center" container>
                    <Grid size={12} className="flex max-w-full h-full p-1">
                        <TableContainer component={Paper}>
                            <Table className="w-full bg-[rgb(169,204,136)]" aria-label="simple table">
                                <TableHead>
                                    <TableRow sx={{borderBottom: '2px solid black'}}>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Sn</TableCell>
                                        <TableCell colSpan={3} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Product Name</TableCell>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>MRP</TableCell>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Selling Price</TableCell>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Offer</TableCell>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Quantity</TableCell>
                                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', border: '2px solid black' }}>Total</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody sx={{border: '2px solid black'}}>
                                    {items.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={13} align="center" className="text-gray-500">
                                                No products added yet. Search a product to add it to the bill.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {items.map((product, index) => {
                                        const offer = getOffer(product);
                                        return (
                                            <TableRow key={product.id}>
                                                <TableCell colSpan={2} align="center">{index + 1}</TableCell>
                                                <TableCell colSpan={3} align="center">
                                                    {product.name} [size: {product.size}]
                                                </TableCell>
                                                <TableCell colSpan={2} align="center">
                                                    {money(product.price)}
                                                </TableCell>
                                                <TableCell colSpan={2} align="center">
                                                    {money(product.sellPrice)}
                                                </TableCell>
                                                <TableCell colSpan={2} align="center">
                                                    {offer.percent > 0 ? `${offer.percent}% off` : "—"}
                                                </TableCell>
                                                <TableCell colSpan={2} align="center">
                                                    <IconButton size="small" aria-label={`Decrease ${product.name}`} onClick={() => onChangeQty(product.id, -1)}>−</IconButton>
                                                    <span className="inline-block min-w-6 text-center font-semibold">{product.qty}</span>
                                                    <IconButton size="small" aria-label={`Increase ${product.name}`} onClick={() => onChangeQty(product.id, 1)}>+</IconButton>
                                                </TableCell>
                                                <TableCell colSpan={2} align="center">{money(Number(product.sellPrice) * product.qty)}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                                <TableFooter>
                                    {items.length > 0 && (
                                        <TableRow>
                                            <TableCell colSpan={11} align="right" sx={{ fontWeight: 'bold' }}>Grand Total</TableCell>
                                            <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold' }}>{money(grandTotal)}</TableCell>
                                        </TableRow>
                                    )}
                                    <TableRow>
                                        <TableCell colSpan={13}>
                                            <Typography variant="caption" display="block" gutterBottom align="center" className="text-gray-500">
                                                *Total = selling price x quantity. Offer is the discount of the selling price on the marked price.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </TableContainer>
                    </Grid>
                </Grid>
            </Paper>
        </div>
    )
}
