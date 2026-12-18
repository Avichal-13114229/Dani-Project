import { Box, Button, Divider, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

const round2 = (value) => Math.round(Number(value || 0) * 100) / 100;

const money = (value) => `₹${round2(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
})}`;

const getNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

/*
    Expected bill prop:
    {
        billId,
        customer: { name, phone, paymentMethod },
        items: [{ id, name, size, price, sellPrice, tax, qty, lineTotal }],
        grandTotal, totalTaxable, totalCgst, totalSgst,
        date, time
    }
*/
export default function GenerateBill({ bill, onNewBill }) {
    if (!bill) return null;

    const items = Array.isArray(bill.items) ? bill.items : [];

    const total = round2(
        bill.grandTotal ?? items.reduce(
            (sum, item) => sum + getNumber(item.sellPrice) * getNumber(item.qty),
            0
        )
    );

    // stores the total tax on your bill
    const totalTax = round2(
        round2(bill.totalCgst + bill.totalSgst) ?? items.reduce((sum, item) => {
            const unitTax = item.taxAmount !== undefined
                ? getNumber(item.taxAmount)
                : getNumber(item.sellPrice) * getNumber(item.tax) / 100;
            return sum + (unitTax * getNumber(item.qty));
        }, 0)
    );

    const hasItemGstBreakdown = items.some(
        (item) => item.cgst !== undefined || item.sgst !== undefined
    );

    const itemCgstTotal = items.reduce(
        (sum, item) => sum + getNumber(item.cgst) * getNumber(item.qty),
        0
    );
    const itemSgstTotal = items.reduce(
        (sum, item) => sum + getNumber(item.sgst) * getNumber(item.qty),
        0
    );

    const total_cgst = round2(
        bill.totalCgst ?? (hasItemGstBreakdown ? itemCgstTotal : totalTax / 2)
    );
    const total_sgst = round2(
        bill.totalSgst ?? (hasItemGstBreakdown ? itemSgstTotal : totalTax / 2)
    );

    const totalQuantity = items.reduce((sum, item) => sum + getNumber(item.qty), 0);

    const handlePrint = () => window.print();

    return (
        <Box className="w-full flex flex-col items-center gap-3">
            <Box className="no-print flex flex-wrap justify-center gap-2">
                <Button variant="contained" onClick={handlePrint}>
                    Print Bill
                </Button>
                {onNewBill && (
                    <Button variant="outlined" onClick={onNewBill}>
                        Create New Bill
                    </Button>
                )}
            </Box>

            <Paper
                id="bill-print-area"
                elevation={2}
                sx={{
                    width: '80mm',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    p: '3mm',
                    backgroundColor: '#fff',
                    color: '#111',
                    borderRadius: 0,
                    fontFamily: 'Arial, sans-serif'
                }}
            >
                {/* Store logo */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                    <Box
                        component="img"
                        src="/dani-logo.png"
                        alt="Dani logo"
                        sx={{
                            display: 'block',
                            maxWidth: '48mm',
                            maxHeight: '18mm',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain'
                        }}
                    />
                </Box>

                <Typography
                    align="center"
                    sx={{ fontSize: '11pt', fontWeight: 700, lineHeight: 1.25, mb: 0.25 }}
                >
                    DANI
                </Typography>
                <Typography
                    align="center"
                    sx={{ fontSize: '7pt', fontWeight: 100, lineHeight: 0.25, mb: 0.75 }}
                >
                    VEDI - VECI
                </Typography>

                <Divider sx={{ borderColor: '#222', borderBottomWidth: 1, my: 1 }} />

                {/* Customer and invoice details */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 1, mb: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: '8pt', fontWeight: 700 }}>Bill To:</Typography>
                        <Typography sx={{ fontSize: '8pt', overflowWrap: 'anywhere' }}>
                            {bill.customer?.name || '—'}
                        </Typography>
                        {bill.customer?.phone && (
                            <Typography sx={{ fontSize: '7.5pt' }}>
                                {bill.customer.phone}
                            </Typography>
                        )}
                    </Box>

                    <Box sx={{ minWidth: 0, textAlign: 'right' }}>
                        <Typography sx={{ fontSize: '8pt' }}>
                            <strong>Invoice No:</strong> {bill.billId ?? '—'}
                        </Typography>
                        {bill.date && (
                            <Typography sx={{ fontSize: '7.5pt' }}>
                                <strong>Date:</strong> {bill.date}
                            </Typography>
                        )}
                        {bill.time && (
                            <Typography sx={{ fontSize: '7.5pt' }}>
                                <strong>Time:</strong> {bill.time}
                            </Typography>
                        )}
                    </Box>
                </Box>

                <Divider sx={{ borderColor: '#777', my: 0.75 }} />

                {/* Compact receipt-style item table. MRP and GST are shown below each item name. */}
                <TableContainer>
                    <Table
                        size="small"
                        aria-label="Generated bill items"
                        sx={{
                            tableLayout: 'fixed',
                            '& th, & td': {
                                borderBottom: '1px dashed #888',
                                px: '1mm',
                                py: '1.2mm',
                                color: '#111',
                                verticalAlign: 'top'
                            }
                        }}
                    >
                        <colgroup>
                            <col style={{ width: '6mm' }} />
                            <col />
                            <col style={{ width: '9mm' }} />
                            <col style={{ width: '14mm' }} />
                            <col style={{ width: '15mm' }} />
                        </colgroup>
                        <TableHead>
                            <TableRow>
                                {['#', 'Description', 'Qty', 'Rate', 'Amount'].map((heading) => (
                                    <TableCell
                                        key={heading}
                                        align={heading === 'Description' ? 'left' : 'right'}
                                        sx={{ fontSize: '7pt', fontWeight: 700, whiteSpace: 'nowrap' }}
                                    >
                                        {heading}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {items.map((item, index) => {
                                const quantity = getNumber(item.qty);
                                const sellingPrice = getNumber(item.sellPrice);
                                const lineTotal = item.lineTotal !== undefined
                                    ? getNumber(item.lineTotal)
                                    : sellingPrice * quantity;

                                return (
                                    <TableRow key={item.id ?? index}>
                                        <TableCell align="right" sx={{ fontSize: '7pt' }}>
                                            {index + 1}
                                        </TableCell>
                                        <TableCell sx={{ overflowWrap: 'anywhere' }}>
                                            <Typography sx={{ fontSize: '7.5pt', fontWeight: 600, lineHeight: 1.2 }}>
                                                {item.name || '—'}
                                            </Typography>
                                            {(item.size || item.price !== undefined || item.tax !== undefined) && (
                                                <Typography sx={{ fontSize: '6.5pt', lineHeight: 1.25, color: '#444', mt: 0.3 }}>
                                                    {item.size ? `Size: ${item.size}` : ''}
                                                    {item.size && (item.price !== undefined || item.tax !== undefined) ? ' | ' : ''}
                                                    {item.price !== undefined ? `MRP ${money(item.price)}` : ''}
                                                    {item.price !== undefined && item.tax !== undefined ? ' | ' : ''}
                                                    {item.tax !== undefined ? `GST ${round2(item.tax)}%` : ''}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '7pt' }}>
                                            {quantity}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '7pt', whiteSpace: 'nowrap' }}>
                                            {money(sellingPrice)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '7pt', whiteSpace: 'nowrap' }}>
                                            {money(lineTotal)}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}

                            {items.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ fontSize: '8pt' }}>
                                        No products found for this bill.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, fontSize: '7.5pt' }}>
                    <span>Total Quantity</span>
                    <strong>{totalQuantity}</strong>
                </Box>

                <Divider sx={{ borderColor: '#777', my: 0.75 }} />

                {/* GST is already included in the selling prices and grand total. */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.35 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontSize: '7.5pt' }}>GST Included</Typography>
                        <Typography sx={{ fontSize: '7.5pt' }}>{money(totalTax)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontSize: '7.5pt' }}>CGST</Typography>
                        <Typography sx={{ fontSize: '7.5pt' }}>{money(total_cgst)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontSize: '7.5pt' }}>SGST</Typography>
                        <Typography sx={{ fontSize: '7.5pt' }}>{money(total_sgst)}</Typography>
                    </Box>
                </Box>

                <Divider sx={{ borderColor: '#222', borderBottomWidth: 1, my: 0.75 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
                    <Typography sx={{ fontSize: '10pt', fontWeight: 700 }}>GRAND TOTAL</Typography>
                    <Typography sx={{ fontSize: '11pt', fontWeight: 700 }}>{money(total)}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75, gap: 1 }}>
                    <Typography sx={{ fontSize: '7.5pt' }}>Payment Method</Typography>
                    <Typography sx={{ fontSize: '7.5pt', fontWeight: 600, textTransform: 'capitalize' }}>
                        {bill.customer?.paymentMethod || '—'}
                    </Typography>
                </Box>

                <Divider sx={{ borderColor: '#777', my: 1 }} />

                <Typography align="center" sx={{ fontSize: '7pt', lineHeight: 1.4 }}>
                    Thank you for shopping with us!
                </Typography>
                <Typography align="center" sx={{ fontSize: '6.5pt', lineHeight: 1.4 }}>
                    This is a computer generated invoice.
                </Typography>
            </Paper>

            <style>{`
                @media print {
                    @page {
                        size: 80mm auto;
                        margin: 0;
                    }

                    html,
                    body {
                        width: 80mm !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    body * {
                        visibility: hidden;
                    }

                    #bill-print-area,
                    #bill-print-area * {
                        visibility: visible;
                    }

                    #bill-print-area {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 80mm !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 3mm !important;
                        box-shadow: none !important;
                        border: 0 !important;
                        border-radius: 0 !important;
                    }

                    .no-print {
                        display: none !important;
                    }

                    #bill-print-area table,
                    #bill-print-area tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                }
            `}</style>
        </Box>
    );
}
