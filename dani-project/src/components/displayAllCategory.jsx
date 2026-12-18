//dani-project/src/components/displayAllCategory.jsx

import { useEffect, useState } from "react"
import { getData, serverUrl, postData } from "../services/fetchNodeServices"
import { MaterialReactTable } from "material-react-table"
import Swal from "sweetalert2"
import { IconButton } from "@mui/material"
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Dialog, DialogContent, DialogTitle } from "@mui/material"
import {  Button, Grid, Paper, TextField } from "@mui/material";

export default function DisplayAllCategory() {

    const [companyList, setCompanyList] = useState([])
    const [categoryId, setCategoryId] = useState('')
    const [categoryName, setCategoryName] = useState('')
    const [icon, setIcon] = useState({ filename: '/logo.PNG', bytes: '' })
    const [dialogOpen, setDialogOpen] = useState(false)
    const [imageDialog, setImageDialog] = useState(false)
    const [errorMessages, setErrorMessages] = useState({})

    const handleErrorMessages = (label, mgs) => {
        setErrorMessages((prev) => ({ ...prev, [label]: mgs }))
    }

    const handleSubmit = async () => {
            var error = false
    
            if (categoryName.trim().length === 0) {
                handleErrorMessages("categoryName", 'Category Name should not be blank...')
                error = true
            }
    
            if (!error) {
                var body = {
                    'categoryID': categoryId,
                    'categoryName': categoryName
                }
    
                var response = await postData('categories/edit_category_details', body)
    
                if (response.status) {
                    Swal.fire({
                        position: "top-end",
                        icon: "success",
                        title: response.message,
                        showConfirmButton: false,
                        timer: 1500
                    });
                    fetchAllCategory()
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

    const editCategoryForm = () => {
        return (
            <div style={{ width: '100%' }}>
                <Paper elevation={3} style={{ padding: 16 }}>

                    <Grid container size={12} spacing={2}>
                        <Grid size={12} container spacing={4}>
                            <Grid size={4}>
                                {/* <TextField
                                    onFocus={()=> handleErrorMessages('companyName', '')}
                                    error={!!errorMessages.companyName}
                                    helperText={errorMessages.companyName}
                                    value={companyName}
                                    onChange={(e)=> setCompanyName(e.target.value)}
                                    fullWidth
                                    size="small"
                                    label="Company Name"
                                /> */}
                            </Grid>
                            <Grid size={4}>
                                <TextField
                                    onFocus={()=> handleErrorMessages('categoryName', '')}
                                    error={!!errorMessages.categoryName}
                                    helperText={errorMessages.categoryName}
                                    value={categoryName}
                                    onChange={(e)=> setCategoryName(e.target.value)}
                                    fullWidth
                                    size="small"
                                    label="Category Name"
                                />
                            </Grid>
                            <Grid></Grid>
                        </Grid>
                        <Grid container size={12} spacing={1.5}>
                            <Grid size={6}>
                                <Button style={{ width: '100%' }} variant="contained" onClick={handleSubmit}>Submit</Button>
                            </Grid>

                            <Grid size={6}>
                                <Button style={{ width: '100%' }} onClick={() => setDialogOpen(false)} variant="contained" color="secondary">Close</Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Paper>
            </div>
        )
    }

    //=============================================

    const fetchAllCategory = async () => {
        var response = await getData('categories/display_all_category ')
        setCompanyList(response.data)
    }

    useEffect(function () {
        const load = async () => {
            try {
                await Promise.all([fetchAllCategory()])
            }
            catch (error) {
                console.error("Failed to fetch all categories..", error);
            }
        }
        load();
    }, [])

    const handleEdit = (row) => {
        setCategoryId(row.original.categoryid || row.original.categoryId || row.original.categoryID)
        setCategoryName(row.original.categoryname || row.original.categoryName || '')
        setDialogOpen(true)
    }

    const handleDelete = async (row) => {
        const categoryId = row.original.categoryid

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
                var res = await postData('categories/delete_category', { categoryid: categoryId })

                if (res.status) {
                    Swal.fire({
                        title: "Deleted!",
                        text: res.message,
                        icon: "success"
                    });
                    fetchAllCategory()
                } 
                else {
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
                        Update category Information
                        <div style={{ marginTop: 3, width: '100px', height: 3, background: '#FFC312' }}></div>
                    </div>
                </DialogTitle>
                <DialogContent>
                    {editCategoryForm()}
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
        body.append('categoryid', categoryId)
        body.append('categoryIcon', icon.bytes)

        var response = await postData('categories/edit_category_icon', body)

        if (response.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: response.message,
                showConfirmButton: false,
                timer: 1500
            });
            setImageDialog(false)
            fetchAllCategory()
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
        setCategoryId(row.original.categoryid)
        const currentIcon = row.original.categoryicon || row.original.categoryIcon || row.original.icon;
        setIcon({ filename: `${serverUrl}images/${currentIcon}`, bytes: '' });
        setImageDialog(true);
    };


    const showCategory = () => {
        const columns = [
            {
                header: 'Company-ID',
                accessorFn : (row) => `${row.companyID}/${row.companyName}`,
                size: 50,
            },
            {
                header: 'Category-ID',
                accessorFn : (row) => `${row.categoryID}`,
                size: 50,
            },
            {
                header: 'Category Name',
                Cell: ({ row }) => (
                    <div style={{ fontWeight: 'bold' }}>
                        {row.original.categoryname || row.original.categoryName}
                    </div>
                ),
                size: 150,
            },
            {
                header: 'Category icon',
                Cell: ({ row }) => {
                    const currentIcon = row.original.categoryicon || row.original.categoryIcon || row.original.icon;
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
                        Category Management Dashboard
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
            {showCategory()}
            {editForm()}
            {showImage()}
        </div>
    );
};
