import { Grid, Paper, FormControl, MenuItem, InputLabel, Select } from "@mui/material";
import '../allCSSfiles/header.css';
export default function Header({title})
{
    return (
        <Paper variant="elevation" elevation={3} id="headerDiv">
            <Grid size={12} container>

                <Grid size={1}>
                    <div id="logoDiv" >
                        <img src="/dani-logo.png" alt="dani logo" id="logo"/>
                    </div>
                </Grid>
                
                <Grid size={7}>
                    <div id="headerTitle">
                        <div>{title}</div>
                        <div style={{ marginTop:5,width:'100%',height:2,background:'#FFC312'}}></div>
                    </div>
                </Grid>
                
                <Grid size={4}>
                    <div id="navigateTool">
                        <FormControl fullWidth size="small">
                            <InputLabel id="navi">NAVIGATE</InputLabel>
                            <Select 
                             labelId="navi" 
                             //  value={()=>window.location.href='/companyInterface'} 
                             label="Navigate"
                             onChange={(e)=>window.location.href=`/${e.target.value}`}
                             size="small"
                            >
                                <MenuItem value="" disabled> Select Page </MenuItem>
                                {/* 'companyInterface', 'addCategory', 'addSubCategory', 'addProduct' */}
                                {[
                                    { label:"Add Company", path:"companyInterface" },
                                    { label:"Add Category", path:"addCategory" },
                                    { label:"Add Sub-Category", path:"addSubCategory" },
                                    { label:"Add Product", path:"addProduct"},
                                    {label:"Billing", path:"billing"}
                                ].map((item) => (
                                    <MenuItem key={item.label} value={item.path}> {item.label} </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>
                </Grid>

            </Grid>
        </Paper>    
    )
}

{/* <div style={{display:"flex", width:"100%", height:"100px", margin:'5px', border:"1px solid"}}>
            
        </div> */}