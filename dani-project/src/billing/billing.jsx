import * as React from 'react';
import { Box, Button, Grid, Snackbar, Alert } from '@mui/material';
import AddProductToBill from './addProductToBill.jsx';
import BillDetails from './billDetails.jsx';
import SelectedProducts from './selectedProducts.jsx';
import GenerateBill from './generateBill.jsx';
import { postData } from '../services/fetchNodeServices.jsx'

const emptyCustomer = { name: "", phone: "", paymentMethod: "", rating: "" };

// export default billing = () => {     ==> is not a valid syntax for exporting a function:
export default function Billing() {
    // the products on the bill: [{ ...product, qty }]
    const [items, setItems] = React.useState([]);
    const [customer, setCustomer] = React.useState(emptyCustomer);
    const [errors , setErrors] = React.useState({});
    /**
     * saving will disable the button while the request runs
     * billId remembers the bill we just saved. The print view will need it.
     * message drives the pop-up notice.
     */
    const [saving, setSaving] = React.useState(false);
    const [billId, setBillId] = React.useState(null);
    const [message, setMessage] = React.useState({ open: false, text: '', type: 'success' });

    // this will handle varibles for bill generation..
    const [generatedBill, setGeneratedBill] = React.useState(null);

    // as soon as the user starts a new bill, forget the previously saved bill's id
    const startNewBillIfNeeded = () => {
        setBillId((prev) => (prev !== null ? null : prev));
    };
    
    // this will handle the customer's changing values
    const handleCustomerChange = (field) => (e) => {
        startNewBillIfNeeded();
        setCustomer((prev) => ({ ...prev, [field]: e.target.value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    // this will handle all error messaging for billing code
    const validate = () => {
        const newErrors = {};

        if(!customer.name.trim()) {
            newErrors.name = "Customer Name is required";
        }

        if(!/^[6-9]\d{9}$/.test(customer.phone.trim())) {
            newErrors.phone = 'Please enter valid mobile number';
        }

        if(!customer.paymentMethod) {
            newErrors.paymentMethod = "Please choose a payment gateway/method";
        }

        if(items.length === 0){
            newErrors.items = "choose an item for generating the bill";
        }

        return newErrors;
    }

    // this will be responsible for generating the bill 
    const handleGenerate = async () => {
        const newErrors = validate();
        setErrors(newErrors);
        if(Object.keys(newErrors).length > 0) return; // stops if anything goes wrong!
        
        setSaving(true);
        try{
            const result = await postData('bills/add_bill', {
                customer, 
                items: items.map((i) => ({ productSizeID: i.id, quantity: i.qty })) /* map each item to { productSizeID, quantity } */
            });

            if (result.status) {
                setBillId(result.billId); // show a success message
                setMessage({
                    open: true, 
                    text: "Bill saved Successfully", 
                    type: 'success' 
                });
                setGeneratedBill({ // send the required info to generateBill.jsx with this return object
                    billId: result.billId,
                    customer: result.customer,
                    items: result.items,
                    grandTotal: result.grandTotal,
                    totalTaxable: result.totalTaxable,
                    totalCgst: result.totalCgst,
                    totalSgst: result.totalSgst,
                    date: result.date,
                    time: result.time
                });
                reset();
            } 
        }
        catch (error) {
            setMessage({
                open: true,
                text: error.response?.data?.message || 'Something went wrong, please try again',
                type: 'error'
            });
            console.log(error);
        } 
        finally {
            setSaving(false);
        }
    }

    // this will help with handeling bill stuff
    const handleNewBill = () => {
        setGeneratedBill(null);
        setBillId(null);
        reset();
    };

    // add a product, or bump its quantity if it is already on the bill
    const addProduct = (product) => {
        startNewBillIfNeeded();
        setItems((prev) => {
            const existing = prev.find((p) => p.id === product.id);
            if (existing) {
                return prev.map((p) => (p.id === product.id ? { ...p, qty: p.qty + 1 } : p));
            }
            return [...prev, { ...product, qty: 1 }];
        });
        setErrors((prev) => ({ ...prev, items: undefined }));
    };

    // delta is +1 or -1; when qty drops to 0 the product is removed from the bill
    const changeQty = (id, delta) => {
        setItems((prev) =>
            prev
                .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
                .filter((p) => p.qty > 0)
        );
    };

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setMessage((m) => ({...m, open: false }));
    }

    const reset = () => {
        setItems([]);
        setCustomer(emptyCustomer);
        setErrors({});
        /* setBillId(null); -> we moved this to startNewBillIfNeeded(),
           so the bill stays until the user prints/makes new bill..
           like this we will be able to keep it for printing it
        */
    }

    // will return the bill in print format
    if (generatedBill) {
        return <GenerateBill bill={generatedBill} onNewBill={handleNewBill} />;
    }
    
    return (
            <Grid container spacing={1} className="flex-row w-full h-full p-2.5" >

                <Grid size={12} className="flex w-full h-full p-2.5" >
                    {/* search box for products on billing page */}
                    <Box className="flex w-[40%] h-full p-1" >
                        {<AddProductToBill onAddProduct={addProduct} />}
                    </Box>

                    {/* this is component where you add customer's details */}
                    <Box className="flex-col w-[60%] h-full p-1">
                        {<BillDetails customer={customer} onChange={handleCustomerChange} errors={errors} />}
                    </Box>
                </Grid>

                <Grid size={12} className="flex flex-row w-full h-full" >

                    <Box className="flex-row w-full h-full p-1">
                        {<SelectedProducts items={items} onChangeQty={changeQty} />}
                        {errors.items && <p className="text-red-600 font-semibold">*{errors.items}</p>}
                    </Box>
                    
                </Grid>

                {/* this is the button that will generate the bill */}
                <Grid size={12} className="flex-row w-full h-full">
                    <Box sx={{display: 'flex', width: '100%', justifyContent: 'center'}}>
                        <Button variant='contained' disabled={saving || billId !== null} sx={{ width: '40%' }} onClick={handleGenerate} > {saving ? 'Saving...' : 'Generate Bill'}</Button>
                    </Box>
                    {billId !== null && (
                        <p className="text-center text-gray-600 mt-1">Last saved bill: #{billId}</p>
                    )}
                    <Snackbar open={message.open} autoHideDuration={4000} onClose={handleClose}>
                        <Alert severity={message.type} variant='filled' onClose={handleClose}>
                            {message.text}
                        </Alert>   
                    </Snackbar>
                </Grid>

            </Grid>
    
    )
}
 
