// Company Interface Component

import * as React from 'react';
import { Button, Grid, Paper, TextField, FormControl, MenuItem, InputLabel, Select } from '@mui/material';
import DisplayAllCompany from '../components/displayAllCompany.jsx';
import { postData } from '../services/fetchNodeServices';
// import Swal from 'sweetalert2';

export default function CompanyInterface()
{
// req.body.companyName, req.body.contactPerson, req.body.emailAddress, req.body.mobileNO, req.body.gstNO, req.body.gstType, req.file.filename
// companyName, contactPerson, emailAddress, mobileNO, gstNO, gstType, icon

    // const [getter, setter] = useState('');
    const [companyName, setCompanyName] = React.useState('');
    const [contactPerson, setContactPerson] = React.useState('');
    const [emailAddress, setEmailAddress] = React.useState('');
    const [mobileNO, setMobileNO] = React.useState('');
    const [gstNO, setGstNO] = React.useState('');
    const [gstType, setGstType] = React.useState('');
    const [icon, setIcon] = React.useState('');
    const [errorMsg, setErrorMsg] = React.useState({});

    const handleErrorMsg = (label, msg)=>
    {
        setErrorMsg({...errorMsg, [label]: msg});
    }

    const resetForm = () =>
    {
        setCompanyName('');
        setContactPerson('');
        setEmailAddress('');
        setMobileNO('');
        setGstNO('');
        setGstType('');
        setIcon('');
    }

    const submitForm = async() => 
    {

        if(!companyName.trim()) {
            handleErrorMsg('companyName', 'Please enter company name');
            return;
        }
        if(!contactPerson.trim()) {
            handleErrorMsg('contactPerson', 'Please enter contact person');
            return;
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if(!emailPattern.test(emailAddress.trim())) {
            handleErrorMsg('emailAddress', 'Please enter email address');
            return;
        }
        if(!/^[1-9]\d{9}$/.test(mobileNO.trim())) {
            handleErrorMsg('mobileNO', 'Please enter mobile number');
            return;
        }
        if(!gstNO.trim()) {
            handleErrorMsg('gstNO', 'Please enter GST number');
            return;
        }
        if(!gstType.trim()) {
            handleErrorMsg('gstType', 'Please select GST type');
            return;
        }
        if(!icon) {
            handleErrorMsg('icon', 'Please upload an icon');
            return;
        }
// companyName, contactPerson, emailAddress, mobileNO, gstNO, gstType, icon
        let details = new FormData();
        details.append('companyName', companyName);
        details.append('contactPerson', contactPerson);
        details.append('emailAddress', emailAddress);
        details.append('mobileNO', mobileNO);
        details.append('gstNO', gstNO);
        details.append('gstType', gstType);
        details.append('icon', icon);

        // below is the code I wrote but I commented it out because it was without checks
        // let response = await postData('companies/add_company',details)
        // console.log("Submit button clicked");
        // console.log("Response:", response);

        try {
            let response = await postData('companies/add_company', details);
            console.log("Submit button clicked");
            console.log("Response:", response);
            if (response.status) {
                // Success - show success message and reset form
                resetForm();
                // Optionally show success alert
            }
            else {
                // Handle server error
                handleErrorMsg('form', response.message || 'Failed to add company');
            }
        } 
        catch (error) 
        {
            console.error("Submit error:", error);
            handleErrorMsg('form', 'Network error - please try again');
        }
    }

  const companyForm=()=>{

    return ( 
        <Paper elevation={2} style={{width:'100%',padding: '10px'}} className="flex w-full h-full bg-white p-4">
        <Grid container spacing={2}>

            <Grid size={4} >
                <TextField fullWidth size="small" value={companyName} label="Company Name" onChange={(e) => setCompanyName(e.target.value)} error={errorMsg.companyName} helperText={errorMsg.companyName} />
            </Grid>

            <Grid size={4}>
                <TextField fullWidth size="small" value={contactPerson} label="Contact Person" onChange={(e) => setContactPerson(e.target.value)} error={errorMsg.contactPerson} helperText={errorMsg.contactPerson} />
            </Grid>
           
            <Grid size={4}>
                <TextField fullWidth size="small" type="email" value={emailAddress} label="Email Address" onChange={(e) => setEmailAddress(e.target.value)} error={errorMsg.emailAddress} helperText={errorMsg.emailAddress} />
            </Grid>
            
            <Grid size={4} >
                <TextField fullWidth size="small" value={mobileNO} label="Mobile Number" onChange={(e) => setMobileNO(e.target.value)} error={errorMsg.mobileNO} helperText={errorMsg.mobileNO} />
            </Grid>

            <Grid size={4}>
                <TextField fullWidth size="small" value={gstNO} label="GST Number" onChange={(e) => setGstNO(e.target.value)} error={errorMsg.gstNO} helperText={errorMsg.gstNO} />
            </Grid>
                       
            <Grid size={4}>
                {/* here comes the GST type's dropdown*/}
                <FormControl fullWidth size="small">
                    <InputLabel id="gstType">GST Type</InputLabel>
                    <Select labelId="gstType" value={gstType} label="GST Type" onChange={(e)=>setGstType(e.target.value)} size="small">
                      <MenuItem value={"Regular"}>Regular Seller</MenuItem>
                      <MenuItem value={"Composition"}>Composition Seller</MenuItem>
                    </Select>
                </FormControl>
            </Grid>

            <Grid size={5} container>
                
                
                    <Button variant="contained" size='large' component="label" color="error" style={{width:'60%', display:'block', borderRadius:15}}>
                        Upload Icon
                        <input type="file" hidden onChange={(e) => setIcon(e.target.files[0])} />
                    </Button>
                
                
                
                    <img src={icon ? URL.createObjectURL(icon) : '/dani-logo.png'} alt="company icon" style={{width:50,height:50}} />
                
                
            

                {/* <input type="file" src={icon} alt="company icon" style={{width:50,height:50}} onChange={(e) => setIcon(e.target.value)} /> */}
                {/* <Upload fullWidth size="small" label="Icon" onChange={(e) => setIcon(e.target.value)} /> */}
            </Grid>
            
            <Grid container size={12}>
                <Grid size={3}></Grid>
                <Grid size={3}>
                    <Button variant="contained" color="primary" style={{width:'60%', marginLeft:'auto', display:'block', borderRadius:10}} onClick={submitForm}>
                        Submit
                    </Button>
                </Grid>
                <Grid size={3}>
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
                    {companyForm()}
                </Grid>
                <Grid size={12}>
                    <DisplayAllCompany />
                </Grid>
            </Grid>
        </Paper>

    )
}
