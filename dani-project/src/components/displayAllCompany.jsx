//dani-project/src/components/displayAllCompany.jsx

import { useEffect, useState } from "react"
import { getData, serverUrl, postData } from "../services/fetchNodeServices"
import { MaterialReactTable } from "material-react-table"
import Swal from "sweetalert2"
import { IconButton } from "@mui/material"
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Dialog, DialogContent, DialogTitle } from "@mui/material"
import { FormControl, InputLabel, Select, MenuItem, Button, Grid, Paper, TextField } from "@mui/material";

export default function DisplayAllCompany({ refresh, setRefresh }) {
    const [companyList, setCompanyList] = useState([])
    const [dialogOpen, setDialogOpen] = useState(false)
    const [imageDialog, setImageDialog] = useState(false)
    const [companyId, setCompanyId] = useState('')
    const [gstType, setGstType] = useState('')
    const [companyName, setCompanyName] = useState('')
    const [contactPerson, setContactPerson] = useState('')
    const [emailAddress, setEmailAddress] = useState('')
    const [mobileNO, setMobileNO] = useState('')
    const [gstNO, setGstNO] = useState('')
    const [icon, setIcon] = useState({ filename: '/logo.PNG', bytes: '' })
    const [errorMessages, setErrorMessages] = useState({})

    //==============   Edit Form  ======================

    const handleErrorMessages = (label, mgs) => {
        setErrorMessages((prev) => ({ ...prev, [label]: mgs }))
    }

    const handleSubmit = async () => {
        var error = false

        if (!gstType) {
            handleErrorMessages("gstType", 'Please select a GST type...')
            error = true
        }

        if (gstNO.trim().length === 0) {
            handleErrorMessages("gstNO", "please don't leave gst number blank...")
            error = true
        }
        
        if (companyName.trim().length === 0) {
            handleErrorMessages("companyName", "please don't leave company name blank...")
            error = true
        }

        if (contactPerson.trim().length === 0) {
            handleErrorMessages("contactPerson", "please don't leave Contact person blank...")
            error = true
        }

        if (!/^[1-9]\d{9}$/.test(mobileNO.trim())) {
            handleErrorMessages("mobileNO", "Please enter a valid 10-digit mobile number...")
            error = true
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailPattern.test(emailAddress.trim())) {
            handleErrorMessages("emailAddress", "Please enter a valid email address...")
            error = true
        }

        if (!error) {
            var body = {
                'companyid': companyId,
                'gstType': gstType,
                'gstNO': gstNO,
                'companyName': companyName,
                'contactPerson':contactPerson,
                'mobileNO':mobileNO,
                'emailAddress':emailAddress
            }

            var response = await postData('companies/edit_company_details', body)

            if (response.status) {
                Swal.fire({
                    position: "top-end",
                    icon: "success",
                    title: response.message,
                    showConfirmButton: false,
                    timer: 1500
                });
                setRefresh(!refresh)
                setDialogOpen(false)
            }
            else {
                Swal.fire({
                    position: "top-end",
                    icon: "error",
                    title: response.message,
                    showConfirmButton: false,
                    timer: 1500
                });
            }
        }
    }

    //    const handleEdit = (row) => {
    //     setCompanyId(row.original.companyid)
    //     setGstType(row.original.gsttype || row.original.gstType || 'Regular')
    //     setCompanyName(row.original.companyname || row.original.companyName || '')
    //     setContactPerson(row.original.contactperson || row.original.contactPerson || '')
    //     setEmailAddress(row.original.emailaddress || row.original.Emailaddress || row.original.emailAddress || '')
    //     setMobileNo(row.original.mobileno || row.original.Mobileno || row.original.mobileNo || '')
    //     setGstNo(row.original.gstno || row.original.gstNo || row.original.GstNo || row.original.Gstno || '')
    //     setDialogOpen(true)
    // }
    
    const companyForm = () => {
        return (
            <div style={{ width: '100%' }}>
                <Paper elevation={3} style={{ padding: 16 }}>
                    <Grid container size={12} spacing={2}>
                        <Grid size={12} spacing={2} container>
    
                            <Grid size={4}>
                            <FormControl fullWidth size="small">
                                <InputLabel>GST Type</InputLabel>
                                <Select
                                    label="GST Type"
                                    value={gstType}
                                    onChange={(e) => 
                                        {setGstType(e.target.value)
                                        handleErrorMessages('gstType', '')}
                                    }>
                                    <MenuItem value="Regular">Regular Seller</MenuItem>
                                    <MenuItem value="Composition">Composition Seller</MenuItem>
                                </Select>
                            </FormControl>
                            </Grid>

                            <Grid size={4}>
                            <TextField
                                onFocus={() => handleErrorMessages('gstNO', '')}
                                error={!!errorMessages.gstNO}
                                helperText={errorMessages.gstNO}
                                value={gstNO}
                                onChange={(e) => setGstNO(e.target.value)}
                                fullWidth
                                size="small"
                                label="GST Number"
                            />
                            </Grid>

                            <Grid size={4}>
                            <TextField
                                onFocus={()=> handleErrorMessages('companyName', '')}
                                error={!!errorMessages.companyName}
                                helperText={errorMessages.companyName}
                                value={companyName}
                                onChange={(e)=> setCompanyName(e.target.value)}
                                fullWidth
                                size="small"
                                label="Company Name"
                            />
                            </Grid>

                        </Grid>
                        <Grid size={12} spacing={2} container>

                            <Grid size={4}>
                            <TextField
                                onFocus={()=> handleErrorMessages('contactPerson', '')}
                                error={!!errorMessages.contactPerson}
                                helperText={errorMessages.contactPerson}
                                value={contactPerson}
                                onChange={(e)=> setContactPerson(e.target.value)}
                                fullWidth
                                size="small"
                                label="Contact Person"
                            />
                            </Grid>

                            <Grid size={4}>
                            <TextField
                                onFocus={()=> handleErrorMessages('mobileNO', '')}
                                error={!!errorMessages.mobileNO}
                                helperText={errorMessages.mobileNO}
                                value={mobileNO}
                                onChange={(e)=> setMobileNO(e.target.value)}
                                fullWidth
                                size="small"
                                label="Mobile Number"
                            />
                            </Grid>
                            
                            <Grid size={4}>
                            <TextField
                                onFocus={()=> handleErrorMessages('emailAddress', '')}
                                error={!!errorMessages.emailAddress}
                                helperText={errorMessages.emailAddress}
                                value={emailAddress}
                                onChange={(e)=> setEmailAddress(e.target.value)}
                                fullWidth
                                size="small"
                                label="Email Address"
                            />
                            </Grid>

                        </Grid>
                        <Grid size={6}>
                            <Button style={{ width: '100%' }} variant="contained" onClick={handleSubmit}>Submit</Button>
                        </Grid>
                        <Grid size={6}>
                            <Button style={{ width: '100%' }} onClick={() => setDialogOpen(false)} variant="contained" color="secondary">Close</Button>
                        </Grid>
                    </Grid>
                </Paper>
            </div>
        )
    }

    //=============================================

    const fetchAllCompany = async () => {
        var response = await getData('companies/display_all_company')
        setCompanyList(response.data)
    }

    useEffect(function () {
        const load = async () => {
            try {
                await Promise.all([fetchAllCompany()])
            }
            catch (error) {
                console.error("Failed to fetch all companies..", error);
            }
        }
        load();
    }, [refresh])


    const handleEdit = (row) => {
        setCompanyId(row.original.companyid)
        setGstType(row.original.gsttype || row.original.gstType || 'Regular')
        setCompanyName(row.original.companyname || row.original.companyName || '')
        setContactPerson(row.original.contactperson || row.original.contactPerson || '')
        setEmailAddress(row.original.emailaddress || row.original.Emailaddress || row.original.emailAddress || '')
        setMobileNO(row.original.mobileno || row.original.Mobileno || row.original.mobileNo || '')
        setGstNO(row.original.gstno || row.original.gstNo || row.original.GstNo || row.original.Gstno || '')
        setDialogOpen(true)
    }

    const handleDelete = async (row) => {
        const companyId = row.original.companyid

        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then(async (result) => {
            if (result.isConfirmed) {
                var res = await postData('companies/delete_company', { companyid: companyId })

                if (res.status) {
                    Swal.fire({
                        title: "Deleted!",
                        text: res.message,
                        icon: "success"
                    });
                    setRefresh(!refresh)
                } else {
                    Swal.fire({
                        title: "Error!",
                        text: res.message || "Something went wrong!",
                        icon: "error"
                    });
                }
            }
        })
    }

    const editForm = () => {
        return (
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth={"md"} fullWidth>
                <DialogTitle>
                    <div style={{ fontSize: 20 }}>
                        Update company Information
                        <div style={{ marginTop: 3, width: '100px', height: 3, background: '#FFC312' }}></div>
                    </div>
                </DialogTitle>
                <DialogContent>
                    {companyForm()}
                </DialogContent>
            </Dialog>
        )
    }

    const handleIconChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setIcon({
                filename: URL.createObjectURL(file),
                bytes: file
            })
        }
    }

    const handleEditIcon = async () => {
        if (!icon.bytes) {
            Swal.fire({
                position: "top-end",
                icon: "warning",
                title: "Please select an image",
                showConfirmButton: false,
                timer: 1500
            })
            return
        }

        var body = new FormData()
        body.append('companyid', companyId)
        body.append('companyIcon', icon.bytes)

        var response = await postData('companies/edit_company_icon', body)

        if (response.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: response.message,
                showConfirmButton: false,
                timer: 1500
            });
            setImageDialog(false)
            setRefresh(!refresh)
        }
        else {
            Swal.fire({
                position: "top-end",
                icon: "error",
                title: response.message,
                showConfirmButton: false,
                timer: 1500
            });
        }
    }

    const showImage = () => {
        return (
            <Dialog open={imageDialog} onClose={() => setImageDialog(false)} maxWidth="sm" fullWidth>
                <DialogContent>
                    <Grid container spacing={2} style={{ padding: 10 }}>
                        <Grid size={12} style={{ display: 'flex', justifyContent: 'center' }}>
                            <img src={icon.filename} alt="Icon Preview" style={{ maxWidth: '100%', maxHeight: 200, objectFit: 'contain' }} />
                        </Grid>
                        <Grid size={12}>
                            <input type="file" accept="image/*" onChange={handleIconChange} />
                        </Grid>
                        <Grid size={6}>
                            <Button variant="contained" fullWidth onClick={handleEditIcon}>Save Icon</Button>
                        </Grid>
                        <Grid size={6}>
                            <Button variant="contained" color="secondary" fullWidth onClick={() => setImageDialog(false)}>Cancel</Button>
                        </Grid>
                    </Grid>
                </DialogContent>
            </Dialog>
        )
    }

    const handleLogoUpdate = (row) => {
        setCompanyId(row.original.companyid)
        const currentIcon = row.original.companyicon || row.original.companyIcon || row.original.icon;
        setIcon({ filename: `${serverUrl}images/${currentIcon}`, bytes: '' });
        setImageDialog(true);
    };


    const showCompany = () => {
        const columns = [
            {
                header: 'ID',
                accessorKey: 'companyID',
                size: 50,
            },
            {
                header: 'Company Name',
                Cell: ({ row }) => (
                    <div style={{ fontWeight: 'bold' }}>
                        {row.original.companyname || row.original.companyName}
                    </div>
                ),
                size: 150,
            },
            {
                header: "GST Settings",
                Cell: ({ row }) => (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontWeight: 'bold', color: '#1ae1a1' }}>
                            {row.original.gsttype || row.original.gstType}
                        </div>
                    </div>
                ),
            },
            {
                header: "Company Icon",
                Cell: ({ row }) => {
                    const currentIcon = row.original.companyicon || row.original.companyIcon || row.original.icon;
                    return (
                        <div style={{ display: 'flex', cursor: 'pointer' }} onClick={() => handleLogoUpdate(row)}>
                            <img src={`${serverUrl}images/${currentIcon}`} alt="Icon" style={{ width: 45, height: 45, borderRadius: 5, objectFit: 'cover' }} />
                        </div>
                    );
                },
            }
        ];

        return (
            <MaterialReactTable
                columns={columns}
                data={companyList}
                initialState={{
                    pagination: { pageSize: 5, pageIndex: 0 }
                }}
                renderTopToolbarCustomActions={() => (
                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: 20, fontWeight: 500, margin: 5, color: '#303952' }}>
                        Company Management Dashboard
                        <div style={{ marginTop: 5, width: '100%', height: 2, background: '#FFC312' }}></div>
                    </div>
                )}
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row }) => (
                    <div style={{ display: 'flex' }}>
                        <IconButton onClick={() => handleEdit(row)} color="primary">
                            <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(row)} color="error">
                            <DeleteIcon />
                        </IconButton>
                    </div>
                )}
            />
        );
    };

    return (
        <div>
            {showCompany()}
            {editForm()}
            {showImage()}
        </div>
    );
};

// export function DisplayAllCategory({ refresh, setRefresh }) {

// // frpm here the code will begin

// }

// export function DisplayAllSubCategory({refresh, setRefresh}) {

// // from here code will begin

// }

