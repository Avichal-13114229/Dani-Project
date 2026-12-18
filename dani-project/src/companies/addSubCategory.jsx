import * as React from 'react';
import { Button, Grid, Paper, TextField, FormControl, MenuItem, InputLabel, Select } from '@mui/material';
import { postData, getData } from '../services/fetchNodeServices';
import DisplayAllSubCategory from '../components/displayAllSubCategory';
// import Swal from 'sweetalert2';
// req.body.companyName, req.body.contactPerson, req.body.emailAddress, req.body.mobileNO, req.body.gstNO, req.body.gstType, req.file.filename
// companyID, categoryID, sub-categoryID, sub-categoryName, sub-categoryIcon

export default function AddSubCategory(){

    // const [getter, setter] = useState('');
    const [companyData, setCompanyData] = React.useState([]);
    const [categoryData, setCategoryData] = React.useState([]);
    const [companyID, setCompanyID] = React.useState('');
    const [categoryID, setCategoryID] = React.useState('');
    const [subCategoryName, setSubCategoryName] = React.useState('');
    const [subCategoryIcon, setSubCategoryIcon] = React.useState('');
    const [errorMsg, setErrorMsg] = React.useState({});

    React.useEffect(() => {
        const fetchcompanyNames = async () => {
            try {
                const response = await getData('companies/display_all_company');
                setCompanyData(response.data);    
            } 
            catch (error) {
                console.error("failed to load company data in dropdown..", error);
            }
        }
        fetchcompanyNames();
    },[])

    React.useEffect(() => {
        const fetchCategoryNames = async() => {
            if(!companyID){
                setCategoryData(["select a company first"]);
                return;
            }
            try{
                const response = await getData('categories/display_all_category_by_company' + '/' + companyID);
                setCategoryData(response.data);
            }
            catch(error){
                console.error("Failed to load category data in dropdown..", error);
            }
        };
        fetchCategoryNames();
    },[companyID]);

    // below is how we did this before.., but now we are using useEffect for fetchCategoryNames() based on selected companyID directly..
    // React.useEffect(() => {
    //     const load = async () => {
    //         if(!companyID) {
    //             setCategoryData(["select a company first"]);
    //             return;
    //         }
    //         try {
    //             await Promise.all([fetchCategoryNames()]);
    //         }
    //         catch (error) {
    //             console.error("Failed to load category data in dropdown..", error);
    //         }
    //     }
    //     load();
    // },[companyID, fetchCategoryNames])

    const handleErrorMsg = (label, msg)=>{
        setErrorMsg({...errorMsg, [label]: msg});
    }

    // companyID, categoryID, subCategoryName, subCategoryIcon
    const resetForm = () =>{
        setCompanyID('');
        setCategoryID('');
        setSubCategoryName('');
        setSubCategoryIcon('');
    }

    const submitForm = async() => {

        if(!companyID) {
            handleErrorMsg('companyID', 'Please select a company');
            return;
        }
        if(!categoryID) {
            handleErrorMsg('categoryID', 'please select a category');
            return;
        }
        if(!subCategoryName.trim()) {
            handleErrorMsg('subCategoryName', 'Please enter sub-category name');
            return;
        }
        if(!subCategoryIcon) {
            handleErrorMsg('subCategoryIcon', 'Please upload a sub-category icon');
            return;
        }

        let details = new FormData();
        details.append('companyID', companyID);
        details.append('categoryID', categoryID);
        details.append('subCategoryName', subCategoryName);
        details.append('subCategoryIcon', subCategoryIcon);
        try{
            let response = await postData('subCategories/add_subCategory',details);
            console.log("Submit button clicked");
            console.log("Response:", response);
            if(response.status){
                resetForm();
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

  const addSubCategoryForm=()=>{

    return ( 
        <Paper elevation={2} className="flex w-full h-full bg-white p-4">
            <Grid container size={12} spacing={2} style={{marginTop:10}}>
                <Grid container size={12} spacing={2}>

                    {/* here comes the company name's dropdown*/}
                    <Grid size={6} >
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

                    {/* here comes the category name's dropdown */}
                    <Grid size={6} >
                        <FormControl fullWidth size="small">
                            <InputLabel id="CategoryName">Category Name</InputLabel>
                            <Select labelId="CategoryName" value={categoryID} label="Category Name" onChange={(e)=>setCategoryID(e.target.value)} size="small">
                                <MenuItem value="" disabled> Select Category </MenuItem>
                                {categoryData.map((item) =>(
                                    <MenuItem key={item.categoryID} value={item.categoryID}> {item.categoryName}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>

                <Grid container size={12} spacing={2} style={{marginTop:10}}>

                    <Grid size={6}>
                        <TextField fullWidth size="small" value={subCategoryName} label="Sub-Category Name" onChange={(e) => setSubCategoryName(e.target.value)} error={errorMsg.subCategoryName} helperText={errorMsg.subCategoryName} />
                    </Grid>

                    <Grid size={6} container>
                            
                        <Button variant="contained" size='large' component="label" color="error" style={{width:'70%', display:'block', borderRadius:15}}>
                            Upload Icon
                            <input type="file" hidden onChange={(e) => setSubCategoryIcon(e.target.files[0])} />
                        </Button>
                        <img src={subCategoryIcon ? URL.createObjectURL(subCategoryIcon) : '/dani-logo.png'} alt="company icon" style={{width:50,height:50}} />
                            
                        {/* <input type="file" src={icon} alt="company icon" style={{width:50,height:50}} onChange={(e) => setIcon(e.target.value)} /> */}
                        {/* <Upload fullWidth size="small" label="Icon" onChange={(e) => setIcon(e.target.value)} /> */}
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
            <Grid container spacing={1}>
                <Grid size={12}>
                    {addSubCategoryForm()}
                </Grid>
                <Grid size={12}>
                    <DisplayAllSubCategory />
                </Grid>
            </Grid>
        </Paper>

    )
}
