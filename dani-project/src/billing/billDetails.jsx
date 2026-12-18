import * as React from "react";
import { Box, FormControl, FormHelperText, Grid, InputLabel, MenuItem, Paper, Select, TextField } from "@mui/material";

export default function BillDetails({ customer, onChange, errors }) {

    const [searchById, setSearchById] = React.useState(''); // this is for searching product by Barcode-ID
    

    const fieldStyle = [
      // focused: green, thicker border
      "[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:border-[#2e7d32]",
      "[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:border-[3px]",
      // hover: blue border
      "[&_.MuiOutlinedInput-root:hover_.MuiOutlinedInput-notchedOutline]:border-[#3f51b5]",
      // focused label: green text
      "[&_.MuiInputLabel-root.Mui-focused]:text-[#2e7d32]",
    ].join(" ");

    return (

// this is normal MUI & CSS
// .billDetailsTextField .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline {
//     border-color: #2e7d32;
//     border-width: 3px;
// }

// and this is how we do this in tailwindcss with MUI --------
// const fieldStyle = [
//   // focused: green, thicker border
//   "[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:border-[#2e7d32]",
//   "[&_.MuiOutlinedInput-root.Mui-focused_.MuiOutlinedInput-notchedOutline]:border-[3px]",
//   // hover: blue border
//   "[&_.MuiOutlinedInput-root:hover_.MuiOutlinedInput-notchedOutline]:border-[#3f51b5]",
//   // focused label: green text
//   "[&_.MuiInputLabel-root.Mui-focused]:text-[#2e7d32]",
// ].join(" ");
// -------------and this should be written outside the return statement!!


        <div className="flex justify-center items-center w-full h-full m-1 rounded-[10px] shadow-[0_5px_10px_rgb(0,0,0)]" >
            <Paper className="w-full h-full elevation-1 rounded-[10px] border-2 p-2.5">
                <Grid container spacing={1}>
                    <Box style={{width: '100%', padding: '5px'}}>
                        <Grid container spacing={1}>
                            <h1 className="text-lg font-bold underline">Bill Details</h1>
                        </Grid>
                        <Grid container spacing={1}>
                            <h3 className="text-md font-bold">Customer Details --</h3>
                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={5.5} className="mt-2.5">
                                <TextField 
                                    label = "Customer Name"
                                    variant = "outlined"
                                    size = "small"
                                    fullWidth
                                    required                       
                                    value={customer.name}
                                    onChange={onChange('name')}
                                    className={fieldStyle}
                                    error={Boolean(errors.name)}
                                    helperText={errors.name}
                                />
                                <p className="text-gray-500"> * required </p>
                            </Grid>
                            <Grid size={5.5} className="mt-2.5">
                                <TextField 
                                    label = "Customer Phone"
                                    variant = "outlined"
                                    size = "small"
                                    fullWidth
                                    required                                    
                                    value={customer.phone}
                                    onChange={onChange('phone')}
                                    className={fieldStyle}
                                    error={Boolean(errors.phone)}
                                    helperText={errors.phone}
                                />
                                <p className="text-gray-500"> * required </p>
                            </Grid>
                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={5.5} className="mt-2.5">
                                <FormControl fullWidth error={Boolean(errors.paymentMethod)}>
                                <InputLabel>Payment Method</InputLabel>
                                <Select
                                    value={customer.paymentMethod || ''}
                                    label="Payment Method"
                                    size="small"
                                    onChange={onChange('paymentMethod')}
                                >
                                    <MenuItem value="cash">Cash</MenuItem>
                                    <MenuItem value="UPI">UPI</MenuItem>
                                    <MenuItem value="card">Card</MenuItem>
                                </Select>
                                <FormHelperText>{errors.paymentMethod}</FormHelperText>
                                </FormControl>
                            </Grid>
                            <Grid size={5.5} className="mt-2.5">
                                <FormControl fullWidth>
                                <InputLabel>Customer Exp</InputLabel>
                                <Select
                                    value={customer.rating || ''}
                                    label="Customer Exp"
                                    size="small"
                                    onChange={onChange('rating')}
                                >
                                    <MenuItem value={1}>⭐</MenuItem>
                                    <MenuItem value={2}>⭐⭐</MenuItem>
                                    <MenuItem value={3}>⭐⭐⭐</MenuItem>
                                    <MenuItem value={4}>⭐⭐⭐⭐</MenuItem>
                                    <MenuItem value={5}>⭐⭐⭐⭐⭐</MenuItem>
                                </Select>
                            </FormControl>
                            </Grid>
                        </Grid>
                        <Grid container className="mt-1.5" spacing={1}>
                            <h3 className="text-lg font-bold">Product Barcode Search</h3>
                            <TextField label="ID" variant="outlined" size="small" fullWidth className={fieldStyle} onChange={(e) => setSearchById(e.target.value)}/>
                        </Grid>
                        <Grid container className="mt-1.5" spacing={1}>

                        </Grid>
                    </Box>
                </Grid>
            </Paper>
        </div>
    );
};
