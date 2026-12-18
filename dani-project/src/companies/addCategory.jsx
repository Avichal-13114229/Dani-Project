import {useState, useEffect} from 'react';
import { Button, Grid, Paper, TextField, FormControl, MenuItem, InputLabel, Select } from '@mui/material';
import { postData, getData } from '../services/fetchNodeServices';
import DisplayAllCategory from '../components/displayAllCategory';
// import Swal from 'sweetalert2';
// req.body.companyName, req.body.contactPerson, req.body.emailAddress, req.body.mobileNO, req.body.gstNO, req.body.gstType, req.file.filename
// companyID, categoryID, categoryName, categoryIcon
export default function AddCategory(){

    // const [getter, setter] = useState('');
    const [companyData, setCompanyData] = useState([]);
    const [companyID, setCompanyID] = useState('');
    // const [companyName, setCompanyName] = useState("");
    const [categoryName, setCategoryName] = useState('');
    const [categoryIcon, setCategoryIcon] = useState('');
    // const [refresh, setRefresh] = useState(false)
    const [errorMsg, setErrorMsg] = useState({});

    const fetchCompanyNames = async() => {
        let response = await getData('companies/display_all_company');
        setCompanyData(response.data);
    }

    useEffect(() => {
        const load = async () => {
            try {
                await Promise.all([fetchCompanyNames()]);    
            } 
            catch (error) {
                console.error("failed to load your company data in dropdown..", error);
                
            }
        }
        load();
       //fetchCompanyNames();  
    },[])

    const handleErrorMsg = (label, msg)=>{
        setErrorMsg({...errorMsg, [label]: msg});
    }

    const resetForm = () =>{
        setCompanyID('');
        setCategoryName('');
        setCategoryIcon('');
    }

    const submitForm = async() => {

        if(!companyID) {
            handleErrorMsg('companyID', 'Please select a company');
            return;
        }
        if(!categoryName.trim()) {
            handleErrorMsg('categoryName', 'Please enter category name');
            return;
        }
        if(!categoryIcon) {
            handleErrorMsg('categoryIcon', 'Please upload a category icon');
            return;
        }

        let details = new FormData();
        details.append('companyID', companyID);
        details.append('categoryName', categoryName);
        details.append('categoryIcon', categoryIcon);
        try{
            let response = await postData('categories/add_category',details);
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

  const addCategoryForm=()=>{

    return ( 
        <Paper elevation={2} style={{width:'100%',padding: '10px'}} className="flex w-full h-full bg-white p-4">
        <Grid container size={12} spacing={2}>

            <Grid size={4} >
                {/* here comes the company name's dropdown*/}
                <FormControl fullWidth size="small">
                    <InputLabel id="CompanyName">Company Name</InputLabel>
                    <Select labelId="CompanyName" value={companyID} label="Company Name" onChange={(e)=>setCompanyID(e.target.value)} size="small">
                      <MenuItem value="" disabled> Select Company </MenuItem>
                      {companyData.map((item) => (
                        <MenuItem key={item.companyID} value={item.companyID}> {item.companyName} </MenuItem>
                      ))}
                      
                      {/* <MenuItem value={"Regular"}>Regular Seller</MenuItem>
                      <MenuItem value={"Composition"}>Composition Seller</MenuItem> */}
                    </Select>
                </FormControl>
            </Grid>

            <Grid size={4}>
                <TextField fullWidth size="small" value={categoryName} label="Category Name" onChange={(e) => setCategoryName(e.target.value)} error={errorMsg.categoryName} helperText={errorMsg.categoryName} />
            </Grid>

            <Grid size={4} container>
                
                
                    <Button variant="contained" size='large' component="label" color="error" style={{width:'70%', display:'block', borderRadius:15}}>
                        Upload Icon
                        <input type="file" hidden onChange={(e) => setCategoryIcon(e.target.files[0])} />
                    </Button>
                
                
                
                    <img src={categoryIcon ? URL.createObjectURL(categoryIcon) : '/dani-logo.png'} alt="company icon" style={{width:50,height:50}} />
                
                
            

                {/* <input type="file" src={icon} alt="company icon" style={{width:50,height:50}} onChange={(e) => setIcon(e.target.value)} /> */}
                {/* <Upload fullWidth size="small" label="Icon" onChange={(e) => setIcon(e.target.value)} /> */}
            </Grid>
            
            <Grid container size={12} spacing={2}> 
                <Grid size={3}></Grid>
                <Grid size={3}>
                    {/* Changed margin to 'auto' to perfectly center the button */}
                    <Button variant="contained" color="primary" style={{width:'60%', margin:'auto', display:'block', borderRadius:10}} onClick={submitForm}>
                        Submit
                    </Button>
                </Grid>
                <Grid size={3}>
                    {/* Added margin 'auto' to center Cancel */}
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
                    {addCategoryForm()}
                </Grid>
                <Grid size={12}>
                    <DisplayAllCategory />
                </Grid>
            </Grid>
        </Paper>

    )
}
