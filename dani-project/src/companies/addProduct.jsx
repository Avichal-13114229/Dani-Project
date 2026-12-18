import * as React from 'react';
import { Button, Grid, Paper, TextField, FormControl, MenuItem, InputLabel, Select, ListSubheader } from '@mui/material';
import DisplayAllProducts from '../components/displayAllProduct';
import { getData, postData } from '../services/fetchNodeServices';

{/*
    ===== basic structure of this pages component =====
    check box -> company names, category names, sub-category names, gender, size
    text box/field -> product title, product description, dimension, MRP, selling price
    color picker -> color 
    file upload -> product icon
    
*/}

const SIZE_CATEGORIES = [
    { 
      label: "Clothing", 
      options: ["XS", "S", "M", "L", "XL", "XXL", "3XL", "FREE SIZE"],
      taxSlab: {
        type: "price_based",
        threshold: 2500,
        belowOrEqualRate: 5, // 5% up to ₹2,500
        aboveRate: 18        // 18% above ₹2,500
      }
    },
    { 
      label: "Footwear (UK/India)", 
      options: ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
      taxSlab: {
        type: "price_based",
        threshold: 2500,
        belowOrEqualRate: 5, // 5% up to ₹2,500
        aboveRate: 18        // 18% above ₹2,500
      }
    },
    { 
      label: "Rings (Indian Size)", 
      options: ["6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "Adjustable"],
      taxSlab: {
        type: "flat",
        rate: 3 // 3% for gold, silver, and imitation jewellery
      }
    },
    { 
      label: "Jewellery & Bangles", 
      options: ["2.2", "2.4", "2.6", "2.8", "Standard / FREE SIZE"],
      taxSlab: {
        type: "flat",
        rate: 3 // 3% standard (override to 0% if selling plain glass/lac bangles)
      }
    },
    { 
      label: "Crafts & Seasonal (Rakhis/Pins)", 
      options: ["Kids", "Adult", "Couples Set", "One Size"],
      taxSlab: {
        type: "flat",
        rate: 5, // 5% for listed handicrafts
      }
    },
    {
      label: "FREE SIZE",
      options: ["FREE SIZE"],
      taxSlab: {
        type: 'price_based',
        threshold: 2500,
        belowOrEqualRate: 18, // 18% up to ₹2,500
        aboveRate: 40        // 18% above ₹2,500
      }
    }
];

// GST rates shown in the tax dropdown (add a rate here if you add a new slab above)
const TAX_RATES = [0, 3, 5, 18, 40];

// default GST for a product type; price_based slabs depend on the selling price
const getDefaultTax = (sizeType, sellingPrice) => {
    const category = SIZE_CATEGORIES.find((item) => item.label === sizeType);
    if (!category) return '';
    const slab = category.taxSlab;
    if (slab.type === 'flat') return slab.rate;
    const price = Number(sellingPrice);
    if (!price) return '';
    return price <= slab.threshold ? slab.belowOrEqualRate : slab.aboveRate;
};

export default function AddProduct(){

    const [companyData, setCompanyData] = React.useState([]);
    const [categoryData, setCategoryData] = React.useState([]);
    const [subCategoryData, setSubCategoryData] = React.useState([]);
    const [companyID, setCompanyID] = React.useState('');
    const [categoryID, setCategoryID] = React.useState('');
    const [subCategoryID, setSubCategoryID] = React.useState('');
    const [productTitle, setProductTitle] = React.useState('');
    const [productDescription, setProductDescription] = React.useState('');
    const [gender, setGender] = React.useState('');
    const [sizeType, setSizeType] = React.useState('');
    const [productSize, setProductSize] = React.useState([]); //check this if its correct
    const [productMRP, setProductMRP] = React.useState('');
    const [productSellPrice, setProductSellPrice] = React.useState('');
    const [gst, setGST] = React.useState('');
    const [productIcon, setProductIcon] = React.useState('');
    const [errorMsg, setErrorMsg] = React.useState({});
    const gstManual = React.useRef(false); // true once the user picks a GST rate by hand
    const [productRefresh, setProductRefresh] = React.useState(0); // this is to refresh the display component

    // =============================== Fetch Data From Backend ==========================================

    React.useEffect(() => {
        const fetchCompanyNames = async () => {
            try {
                let response = await getData('companies/display_all_company');
                setCompanyData(response.data);
            } 
            catch (error) {
                console.error('Error fetching company names:', error);
            }
        };

        fetchCompanyNames();
    }, []);

    React.useEffect(() => {
        const fetchCategoryNames = async () => {
            if (!companyID){
                setCategoryData([]);
                return;
            }
            try {
                let response = await getData('categories/display_all_category_by_company' + '/' + companyID);
                setCategoryData(response.data);
            }
            catch {
                console.error("some issue in fetching category data..");
            }
        }
        fetchCategoryNames();
    }, [companyID]);

    React.useEffect(() => {
        const fecthSubCategoryNames = async () => {
            if(!categoryID){
                setSubCategoryData([]);
                return;
            }
            try {
                let response = await getData('subCategories/display_all_subCategory_by_category' + '/' + categoryID);
                setSubCategoryData(response.data);
            }
            catch {
                console.error("some issue in fetching sub category data")
            }
        }
        fecthSubCategoryNames();
    },[categoryID]);

    // fill the default GST from the SIZE_CATEGORIES taxSlab (until the user picks one by hand)
    React.useEffect(() => {
        if (gstManual.current) return;
        setGST(getDefaultTax(sizeType, productSellPrice));
    }, [sizeType, productSellPrice]);

    // ======================================================================================

    // ======================= Error or success messages ====================================
    
    const handleErrorMsg = (label, msg)=>{
        setErrorMsg({...errorMsg, [label]: msg});
    }

    // =============================== RESET & SUBMIT FORM ==================================    
    // this will be usefull once I add a submit-reset button
    const resetForm = () => {
        setCompanyID('');
        setCategoryID('');
        setSubCategoryID('');
        setGender('');
        setProductTitle('');
        setGST('');
        setSizeType('');
        gstManual.current = false;
        setProductDescription('');
        // setColor('');
        setProductSize([]);
        // setDimension('');
        setProductMRP('');
        setProductSellPrice('');
        setProductIcon('');
    }

    const submitForm = async () => {
        if (!companyID) {
            handleErrorMsg('companyID', 'Please select a company');
            return;
        }
        if (!categoryID) {
            handleErrorMsg('categoryID', 'Please select a category');
            return;
        }
        if (!subCategoryID) {
            handleErrorMsg('subCategoryID', 'Please select a sub-category');
            return;
        }
        if (!productTitle) {
            handleErrorMsg('productTitle', 'Please enter a product title');
            return;
        }
        if (gst === '') {
            handleErrorMsg('gst', 'Please select a GST rate');
            return;
        }
        if (!productDescription) {
            handleErrorMsg('productDescription', 'Please enter a product description');
            return;
        }
        if (!gender) {
            handleErrorMsg('gender', 'Please choose what gender can use your product');
            return;
        }
        if (productSize.length === 0) {
            handleErrorMsg('size', 'choose a size first');
            return;
        }
        if (!productMRP) {
            handleErrorMsg('productMRP', "Please don't leave  Product MRP empty");
            return;
        }
        if (!productSellPrice) {
            handleErrorMsg('productSellPrice', "Please enter product's selling price");
            return;
        }
        if (!productIcon) {
            handleErrorMsg('productIcon', "Please upload a Product Icon");
            return;
        }
        // {companyID, categoryID, subCategoryID, productTitle, gender, markedPrice, sellingPrice, tax, description, icon}
        let details = new FormData();
        details.append('companyID', companyID);
        details.append('categoryID', categoryID);
        details.append('subCategoryID', subCategoryID);
        details.append('productTitle', productTitle);
        details.append('gender', gender);
        details.append('markedPrice', productMRP);
        details.append('sellingPrice', productSellPrice);
        details.append('tax', gst);
        details.append('description', productDescription);
        details.append('icon', productIcon);
        // we may need to check this further
        details.append('productSize', JSON.stringify(productSize));
        try{
            let response = await postData('products/add_products',details);
            console.log("Submit button clicked");
            console.log("Response:", response);
            if(response.status){
                resetForm();
                setProductRefresh(prev => prev + 1);
            }
            else{
                handleErrorMsg('form', 'Network error - please try again');
            }
        }
        catch(error){
            console.log("Submit button clicked");
            console.error("Error occurred while submitting form:", error);
            handleErrorMsg('form', 'Network error - please try again');
        }

    }
    // ======================================================================================

    // =============================== Add Product Form =====================================

    const addProductForm = ()=> {




        return (
            <Paper elevation={2} className="flex w-full h-full bg-white p-2">

                <Grid container size={12} spacing={2} style={{marginTop:10}}>

                    <Grid container size={12} spacing={2}>
                        <Grid size={4} >
                            <FormControl fullWidth size="small">
                                <InputLabel id="CompanyName">Company Name</InputLabel>
                                <Select labelId="CompanyName" value={companyID} label="Company Name" onChange={(e)=>setCompanyID(e.target.value)} size="small">
                                    <MenuItem value="" disabled> Select Company </MenuItem>
                                    {companyData.map((item) => (
                                        <MenuItem key={item.companyID} value={item.companyID}> {item.companyName} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={4} >
                            <FormControl fullWidth size="small">
                                <InputLabel id="CategoryName">Category Name</InputLabel>
                                <Select labelId="CategoryName" value={categoryID} label="Category Name" onChange={(e)=>setCategoryID(e.target.value)} size="small">
                                    <MenuItem value="" disabled> Select Category </MenuItem>
                                    {categoryData.map((item) => (
                                        <MenuItem key={item.categoryID} value={item.categoryID}> {item.categoryName} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={4} >
                            <FormControl fullWidth size="small">
                                <InputLabel id="subCategoryName">Sub Category Name</InputLabel>
                                <Select labelId="subCategoryName" value={subCategoryID} label="Sub Category Name" onChange={(e)=>setSubCategoryID(e.target.value)} size="small">
                                    <MenuItem value="" disabled> Select Sub Category </MenuItem>
                                    {subCategoryData.map((item) => (
                                        <MenuItem key={item[`sub-categoryID`]} value={item[`sub-categoryID`]}> {item[`sub-categoryName`]} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>

                    <Grid container size={12} spacing={2}>
                        <Grid size={3} >
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={productTitle} 
                                label="Product Title" 
                                onChange={(e) => setProductTitle(e.target.value)} 
                                error={errorMsg.productTitle} 
                                helperText={errorMsg.productTitle} 
                            />
                        </Grid>
                        <Grid size={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="gender">Gender</InputLabel>
                                <Select labelId="gender" value={gender} label="Gender" onChange={(e)=>setGender(e.target.value)} size="small">
                                    <MenuItem value="" disabled> Select Suitable Gender </MenuItem>
                                    {["Male", "Female", "Neutral"].map((item) => (
                                        <MenuItem key={item} value={item}> {item} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="sizeType"> Product Type </InputLabel>
                                <Select
                                 labelId='sizeType'
                                 value={sizeType}
                                 label="Size Type"
                                 onChange={(e) => {
                                    setSizeType(e.target.value);
                                    setProductSize([]);
                                    gstManual.current = false;
                                 }}
                                 size="small"
                                >
                                    {/* ["Clothing","Footwear (UK/India)","Rings (Indian Size)","Jewellery & Bangles","Crafts & Seasonal (Rakhis/Pins)"] */}
                                    <MenuItem value="" disabled> Select Product Type accordingly</MenuItem>
                                    {SIZE_CATEGORIES.map((item) => (
                                        <MenuItem key={item.label} value={item.label}> {item.label} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={3} >
                            <FormControl fullWidth size="small">
                                <InputLabel id="Size">Size</InputLabel>
                                <Select 
                                 labelId="Size" 
                                 multiple 
                                 value={productSize} 
                                 label="Size"
                                 onChange={(e) => {
                                    const { target: { value } } = e;
                                    setProductSize(typeof value === 'string' ? value.split(',') : value);
                                 }} 
                                 //  onChange={(e)=>setProductSize(e.target.value)} --> this will not work here as it has multiple values at select
                                 size="small"
                                >
                                    <MenuItem value="" disabled> Select Size Accordingly </MenuItem>
                                    {SIZE_CATEGORIES
                                        .filter((item) => !sizeType || item.label === sizeType)
                                        .flatMap((item) => [
                                            <ListSubheader key={item.label}> {item.label} </ListSubheader>, //the comma is immp, as we made this whole shit an array structure
                                            ...item.options.map((size) => (
                                                    <MenuItem key={size} value={size}> {size} </MenuItem>
                                            ))
                                        ])
                                    }
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                    <Grid container size={12} spacing={2}>
                        <Grid size={4}>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={productMRP} 
                                label="Marked Price" 
                                onChange={(e) => setProductMRP(e.target.value)} 
                                error={errorMsg.productMRP} 
                                helperText={errorMsg.productMRP} 
                            />
                        </Grid>
                        <Grid size={4}>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={productSellPrice} 
                                label="Selling Price" 
                                onChange={(e) => setProductSellPrice(e.target.value)} 
                                error={errorMsg.productSellPrice} 
                                helperText={errorMsg.productSellPrice} 
                            />
                        </Grid>
                        <Grid size={4} >
                            <TextField
                                select
                                label="GST (%)"
                                value={gst}
                                fullWidth
                                size="small"
                                error={!!errorMsg.gst}
                                helperText={errorMsg.gst}
                                onFocus={() => handleErrorMsg("gst", "")}
                                onChange={(e) => {
                                    gstManual.current = true; // user picked a rate, stop auto-filling
                                    setGST(e.target.value);
                                }}
                            >
                                {TAX_RATES.map((rate) => (
                                    <MenuItem key={rate} value={rate}> {rate}% </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                    </Grid>
                    <Grid container size={12}>
                        <Grid size={8}>
                            <TextField
                                label="Description"
                                placeholder="Enter Product Description"
                                value={productDescription}
                                fullWidth
                                multiline
                                rows={4}
                                size="small"
                                error={errorMsg.productDescription}
                                helperText={errorMsg.productDescription}
                                onFocus={() => handleErrorMsg("productDescription", "")}
                                onChange={(e) => setProductDescription(e.target.value)}
                            />
                        </Grid>
                        <Grid size={4} container>
                                                    
                            <Button variant="contained" size='large' component="label" color="error" style={{width:'70%', height:'50%', display:'block', borderRadius:15}}>
                                Upload Icon
                                <input type="file" hidden onChange={(e) => setProductIcon(e.target.files[0])} />
                            </Button>
                            <img src={productIcon ? URL.createObjectURL(productIcon) : '/dani-logo.png'} alt="company icon" style={{width:50,height:50}} />

                        </Grid>
                    </Grid>
                    <Grid container size={12} spacing={2}> 
                        <Grid size={3}></Grid>
                        <Grid size={3}>
                            {/* submit sub-category button */}
                            <Button variant="contained" color="primary" style={{width:'60%', margin:'auto', display:'block', borderRadius:10}} onClick={submitForm}>
                                Submit
                            </Button>
                        </Grid>
                        <Grid size={3}>
                            {/* cancel adding sub-category button */}
                            <Button variant="contained" color="error" style={{width:'60%', margin:'auto', display:'block', borderRadius:10}} onClick={resetForm} >
                                Cancel
                            </Button>
                        </Grid>
                        <Grid size={3}></Grid>
                    </Grid>            
                </Grid>

            </Paper>
        )
    }
    
    return (
    
        <Paper id="mainDiv">
            <Grid container spacing={1} >
                <Grid size={12}>
                    {addProductForm()}
                </Grid>
                <Grid size={12}>
                    <DisplayAllProducts refreshTrigger={productRefresh} />
                </Grid>
            </Grid>
        </Paper>
    
    )

}