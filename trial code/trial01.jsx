import { useState } from "react"
import { Button, Grid,Paper, TextField } from "@mui/material";
import Header from "../components/Header";
import FileUpload from "../components/FileUpload";
import { postData } from "../services/FetchNodeServices"

export default function CompanyInterface()
{ 
    const [companyName,setCompanyName]=useState('')
    const [contactPerson,setContactPerson]=useState('')
    const [emailAddress,setEmailAddress]=useState('')
    const [mobileNumber,setMobileNumber]=useState('')
    const [gst,setGst]=useState('')
    const [gstType,setGstType]=useState('')
    const [icon,setIcon]=useState({filename:'/logo.PNG',bytes:''})

    const handleSubmit= async()=>{
        var body = new FormData()
        body.append('companyname',companyName)
        body.append('contactperson',contactPerson)
        body.append('emailaddress',emailAddress)
        body.append('mobileno',mobileNumber)
        body.append('gst',gst)
        body.append('gsttype',gstType)
        body.append('icon',icon.bytes)
        var response = await postData('company/submit_new_company',body)
        alert(response.status)
    }

const companyForm = () => {

    return <Paper elevation={3} style={{width:'100%',padding:5}}>
        <Grid container spacing={2}>
            <Grid size={4}>
                <TextField value={companyName} onChange={(e)=>setCompanyName(e.target.value)} fullWidth size="small" label="Company Name"/>
            </Grid>
             <Grid size={4}>
                <TextField value={contactPerson} onChange={(e)=>setContactPerson(e.target.value)} fullWidth size="small" label="Contact Person"/>
            </Grid>
             <Grid size={4}>
                <TextField value={emailAddress} onChange={(e)=>setEmailAddress(e.target.value)} fullWidth size="small" label="Email Address"/>
            </Grid>
            <Grid size={4}>
                <TextField value={mobileNumber} onChange={(e)=>setMobileNumber(e.target.value)} fullWidth size="small" label="Mobile Number"/>
            </Grid>
             <Grid size={4}>
                <TextField value={gst} onChange={(e)=>setGst(e.target.value)} fullWidth size="small" label="GST Number"/>
            </Grid>
            <Grid size={4}>
                <TextField value={gstType} onChange={(e)=>setGstType(e.target.value)} fullWidth size="small" label="GST Type"/>
            </Grid>

            <Grid size={4} style={{display:'flex'}}>
                <FileUpload title={"Upload File"} file={icon} setfile={setIcon}/>
            </Grid>
            
            <Grid size={4} style={{display:'flex',justifyContent:'center'}}>
                <Button style={{width:'60%'}} variant="contained" onClick={handleSubmit}> Submit</Button>  
            </Grid>
            <Grid size={4} style={{display:'flex',justifyContent:'center'}}>
                <Button style={{width:'60%'}} variant="contained"> Reset</Button>  
            </Grid>
        </Grid>

        </Paper>
}


    return(<Paper style={{display:'flex',margin:20,width:'70%'}}>
        <div style={{display:'flex',borderRadius:10,width:'100%',height:'auto',margin:10,justifyContent:'center'}}>
        <Grid container spacing={2} style={{width:'98%'}}>
            <Grid size={12} style={{width:'100%'}}>
                <Header title="Company Interface"/>
            </Grid>

            <Grid size={12} style={{width:'100%'}}>
                   {companyForm()}
            </Grid>
        </Grid>
        </div>
    </Paper>)
}

if(companyName.length()==0)
{
    setErrorMsg({...errorMsg, companyName: "Please enter company name"});
}