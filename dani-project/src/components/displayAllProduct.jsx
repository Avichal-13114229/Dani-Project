//dani-project/src/components/displayAllCategory.jsx

import * as React from "react";
import { getData, serverUrl, postData } from "../services/fetchNodeServices";
import { MaterialReactTable } from "material-react-table";
import Swal from "sweetalert2";
import { Button, Grid, Paper, TextField, FormControl, MenuItem, InputLabel, Select, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Dialog, DialogContent, DialogTitle } from "@mui/material";

export default function DisplayAllProducts() {

    const [productList, setProductList] = React.useState([])
    const [productId, setProductId] = React.useState('')
    const [productTitle, setProductTitle] = React.useState('')
    const [gender, setGender] = React.useState('');
    const [markedPrice, setMarkedPrice] = React.useState('');
    const [sellingPrice, setSellingPrice] = React.useState('');
    const [productSizeId, setProductSizeId] = React.useState('');
    const [tax, setTax] = React.useState('');
    const [icon, setIcon] = React.useState({ filename: '/logo.PNG', bytes: '' })
    const [dialogOpen, setDialogOpen] = React.useState(false)
    const [imageDialog, setImageDialog] = React.useState(false)
    const [deleteDialog, setDeleteDialog] = React.useState(false)
    const [errorMessages, setErrorMessages] = React.useState({})
// ======================Fetching all data from backend========================
    const fetchData =  React.useRef(null);
    React.useEffect(() => {
            const fetchAllProducts = async () => {
                try {
                    let response = await getData('products/display_all_products');
                    setProductList(response.data);
                } 
                catch (error) {
                    console.error('Error fetching company names:', error);
                }
            };
            fetchData.current = fetchAllProducts;
            fetchAllProducts();
        }, []);
// ============================================================================

    const handleErrorMessages = (label, mgs) => {
        setErrorMessages((prev) => ({ ...prev, [label]: mgs }))
    }

    const handleSubmit = async () => {
    let error = false;

    if (productTitle.trim().length === 0) {
        handleErrorMessages("productName", "Product title should not be blank");
        error = true;
    }

    if (!gender) {
        handleErrorMessages("gender", "Please select a gender");
        error = true;
    }

    if (markedPrice === '' || !Number.isFinite(Number(markedPrice)) || Number(markedPrice) < 0) {
        handleErrorMessages("markedPrice", "Enter a valid marked price");
        error = true;
    }

    if (sellingPrice === '' || !Number.isFinite(Number(sellingPrice)) || Number(sellingPrice) < 0) {
        handleErrorMessages("sellingPrice", "Enter a valid selling price");
        error = true;
    }

    if (tax === '' || !Number.isFinite(Number(tax)) || Number(tax) < 0 || Number(tax) > 100) {
        handleErrorMessages("gst", "GST must be between 0 and 100");
        error = true;
    }

    if (error) return;

    try {
        const body = {
            productID: productId,
            productTitle: productTitle,
            gender: gender,
            markedPrice: markedPrice,
            sellingPrice: sellingPrice,
            tax: tax
        };

        const response = await postData('products/edit_product_details', body);

        if (response.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: response.message,
                showConfirmButton: false,
                timer: 1500
            });

            if (fetchData.current) {
                fetchData.current();
            }

            setDialogOpen(false);
            emptyForm();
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
    catch (error) {
        console.error("Error updating product:", error);

        Swal.fire({
            icon: "error",
            title: "Something went wrong",
            text: "Unable to update product"
        });
    }
};

    const handleEdit = (row) => {
        setProductId(row.original.productID);
        setProductTitle(row.original.productTitle || '');
        setGender(row.original.gender || '');
        setMarkedPrice(row.original.markedPrice ?? '');
        setSellingPrice(row.original.sellingPrice ?? '');
        setTax(row.original.tax ?? '');
        setErrorMessages({});
        setDialogOpen(true);
    };

    const handleDelete = async (row) => {
        setProductId(row.original['productID'] || row.original['productId']);
        setProductSizeId(row.original['productSizeID'] || row.original['productSizeid']);
        setDeleteDialog(true);
    }

//============================================================================== 
    
    const emptyForm = () => {
        setGender('');
        setProductTitle('');
        setMarkedPrice('');
        setSellingPrice('');
        setTax('');
    }

    //============Edit Icon==============================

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
        body.append('ProductID', productId)
        body.append('icon', icon.bytes)

        var response = await postData('products/edit_product_icon', body)

        if (response.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: response.message,
                showConfirmButton: false,
                timer: 1500
            });
            setImageDialog(false)
            // fetchAllProducts(); instead of this we will need to use the refferenced data we made as this function is in the useEffect() block scope!!
            if(fetchData.current)
            {
                fetchData.current();
            }
            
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

    const handleIconChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setIcon({
                filename: URL.createObjectURL(file),
                bytes: file
            })
        }
    }

    const handleLogoUpdate = (row) => {
        setProductId(row.original['productID'] || row.original['ProductID']);
        const currentIcon = row.original['producticon'] || row.original['productIcon'] || row.original['ProductIcon'] || row.original.icon;
        setIcon({ filename: `${serverUrl}images/${currentIcon}`, bytes: '' });
        setImageDialog(true);
    };
    //=============================================


    //===============Edit product Form=============

    const editForm = () => {
        return (
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth={"md"} fullWidth>
                <DialogTitle>
                    <div style={{ fontSize: 20 }}>
                        Update Product's Information
                        <div style={{ marginTop: 3, width: '100px', height: 3, background: '#FFC312' }}></div>
                    </div>
                </DialogTitle>
                <DialogContent>
                    {editProductForm()}
                </DialogContent>
            </Dialog>
        )
    }

    const editProductForm = () => {
        return (
            <div style={{ width: '100%' }}>
                <Paper elevation={3} style={{ padding: 16 }}>

                    <Grid container size={12} spacing={2}>
                        <Grid size={12} container spacing={4}>
                            {/* product title */}
                            <Grid size={6}>
                                <TextField
                                    onFocus={() => handleErrorMessages('ProductName', '')}
                                    error={!!errorMessages.productName}
                                    helperText={errorMessages.productName}
                                    value={productTitle}
                                    onChange={(e)=> setProductTitle(e.target.value)}
                                    fullWidth
                                    size="small"
                                    label="Product Title"
                                />
                            </Grid>

                            {/* gender */}
                            <Grid size={6}>
                                <FormControl fullWidth size="small">
                                <InputLabel id="gender">Gender</InputLabel>
                                <Select 
                                 labelId="gender" 
                                 value={gender} 
                                 label="Gender" 
                                 error={!!errorMessages.gender}
                                 onChange={(e)=>setGender(e.target.value)} 
                                 onFocus={() => handleErrorMessages('gender', '')}
                                 size="small"
                                >
                                    <MenuItem value="" disabled> Select Suitable Gender </MenuItem>
                                    {["Male", "Female", "Neutral"].map((item) => (
                                        <MenuItem key={item} value={item}> {item} </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            </Grid>
                        </Grid>
                        <Grid size={12} container spacing={4}>
                            {/* marked price */}
                            <Grid size={4}>
                                <TextField
                                    onFocus={() => handleErrorMessages('MarkedPrice', '')}
                                    error={!!errorMessages.markedPrice}
                                    helperText={errorMessages.markedPrice}
                                    value={markedPrice}
                                    onChange={(e)=> setMarkedPrice(e.target.value)}
                                    fullWidth
                                    size="small"
                                    label="Marked Price"
                                />
                            </Grid>
                            {/* selling price */}
                            <Grid size={4}>
                                <TextField
                                    onFocus={() => handleErrorMessages('SellingPrice', '')}
                                    error={!!errorMessages.sellingPrice}
                                    helperText={errorMessages.sellingPrice}
                                    value={sellingPrice}
                                    onChange={(e)=> setSellingPrice(e.target.value)}
                                    fullWidth
                                    size="small"
                                    label="Selling Price"
                                />
                            </Grid>
                            {/* product rating */}
                            <Grid size={4}>
                                <TextField
                                    onFocus={() => handleErrorMessages('tax', '')}
                                    label="GST (%)"
                                    value={tax}
                                    fullWidth
                                    size="small"
                                    error={!!errorMessages.gst}
                                    helperText={errorMessages.gst}
                                    onChange={(e) => setTax(e.target.value)}
                                />
                            </Grid>
                        </Grid>
                        <Grid container size={12} spacing={1.5}>
                            <Grid size={6}>
                                <Button style={{ width: '100%' }} variant="contained" onClick={handleSubmit}>Submit</Button>
                            </Grid>

                            <Grid size={6}>
                                <Button 
                                    style={{ width: '100%' }} 
                                    onClick={
                                    () =>{ 
                                            setDialogOpen(false); 
                                            emptyForm();
                                        }
                                    } 
                                    variant="contained" 
                                    color="secondary" > Close </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Paper>
            </div>
        )
    }

    //=============================================


//=============Delete Product form================================
    const deleteForm = () => {
        return (
            <Dialog open={deleteDialog} onclose={() => setDialogOpen(false)} maxWidth={"md"} fullWidth>
                <DialogTitle>
                    <div style={{fontSize:20}}>
                        Choose Delete Option Wisely
                        <div style={{ marginTop: 3, width: '100px', height: 3, background: '#FFC312' }}></div>
                    </div>
                </DialogTitle>
                <DialogContent>
                    {deleteProductForm()}
                </DialogContent>
            </Dialog>
        )

    }

    const deleteProductForm = () => {
        // const productSizeID = row.original['productSizeid'] || row.original['productSizeID'];
        return (
            <div style={{ width: '100%' }}>
                <Paper elevation={3} style={{ padding: 16 }}>
                    <Grid container size={12} spacing={2}>
                        <Grid size={6}>
                            <Button 
                                style={{ width: '100%' }} 
                                variant="contained" 
                                color="error"
                                onClick={async () => {
                                    setDeleteDialog(false)
                                    Swal.fire({
                                        title: "Are you sure?",  
                                        icon: "warning",
                                        showCancelButton: true,
                                        confirmButtonColor: "#3085d6",
                                        cancelButtonColor: "#d33",
                                        confirmButtonText: "Yes, delete it!"
                                    }).then(async (result) => {
                                        if (result.isConfirmed) {
                                            var res = await postData('products/delete_product', { ['productID']: productId })
                                        
                                            if (res.status) {
                                                Swal.fire({
                                                    title: "Deleted!",
                                                    text: res.message,
                                                    icon: "success"
                                                });
                                                if(fetchData.current)
                                                {
                                                    fetchData.current();
                                                }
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
                                }}
                            >
                                Delete whole Product
                            </Button>
                        </Grid>
                        <Grid size={6}>
                            <Button 
                                style={{ width: '100%' }} 
                                variant="contained" 
                                color="error"
                                onClick={async () => {
                                    setDeleteDialog(false)
                                    Swal.fire({
                                        title: "Are you sure?",  
                                        icon: "warning",
                                        showCancelButton: true,
                                        confirmButtonColor: "#3085d6",
                                        cancelButtonColor: "#d33",
                                        confirmButtonText: "Yes, delete it!"
                                    }).then(async (result) => {
                                        if (result.isConfirmed) {
                                            var res = await postData('products/delete_product_by_size', { ['productSizeID']: productSizeId })
                                        
                                            if (res.status) {
                                                Swal.fire({
                                                    title: "Deleted!",
                                                    text: res.message,
                                                    icon: "success"
                                                });
                                                if(fetchData.current)
                                                {
                                                    fetchData.current();
                                                }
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
                                }}
                            >
                                Delete Product Size
                            </Button>
                        </Grid>
                        <Grid size={12} container style={{ marginTop: 10 }}>
                            <Grid size={4}></Grid>
                            <Grid size={4}>
                                <Button style={{ width: '100%' }} onClick={() => setDeleteDialog(false)} variant="contained" color="secondary">Close</Button>
                            </Grid>
                            <Grid size={4}></Grid>
                        </Grid>
                    </Grid> 
                </Paper>
            </div>
        )
    }
    
//================================================================================
    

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

    const showProduct = () => {
        const columns = [
            {
                header: 'Company/Category/subCategory',
                accessorFn: (row) => `${row.companyName} / ${row.categoryName} / ${row['sub-categoryName']}`,
                size: 50,
            },
            {
                header: 'Product-ID',
                accessorFn: (row) => {
                    const id = row.productID || row.ProductID || row.productId;
                    const name = row.productName || row.ProductName || row.productTitle;
                    return (`${id} / ${name}`);
                },
                Cell: ({ cell }) => {
                    const value = cell.getValue();
                    return (
                        <div style={{ fontWeight: 'bold' }}>
                            {value}
                        </div>
                    )
                },
                size: 50,
            },
            {
                header: 'Product Icon',
                Cell: ({ row }) => {
                    const currentIcon = row.original['producticon'] || row.original['productIcon'] || row.original['Icon'] ||row.original.icon;
                    return (
                        <div style={{ display: 'flex', cursor: 'pointer' }} onClick={() => handleLogoUpdate(row)}>
                            <img src={`${serverUrl}images/${currentIcon}`} alt="Icon" style={{ width: 45, height: 45, borderRadius: 5, objectFit: 'cover' }} />
                        </div>
                    );
                },
                size: 50
            },
            {
                header: 'Sizes',
                accessorFn: (row) => {
                    const size = row.size || row.Size || row.productSize || row.ProductSize;
                    return ( `${ size }`);
                },
                cell: ({cell}) => {
                    const value = cell.getValue();
                    return(
                        <div>
                            {value}
                        </div>
                    )
                },
                size: 50
            },
            {
                header: 'GENDER',
                accessorFn: (row) => {
                    const sex = row.gender || row.Gender;
                    return ( `${ sex }`);
                },
                cell: ({cell}) => {
                    const value = cell.getValue();
                    return(
                        <div style = {{fontWeight: 'bold'}}>
                            {value}
                        </div>
                    )
                },
                size: 50
            },
            {
                header: 'Marked Price',
                accessorFn: (row) => {
                    const MP = row.markedPrice || row.MarkedPrice || row.MRP;
                    return ( `${ MP }`);
                },
                cell: ({cell}) => {
                    const value = cell.getValue();
                    return(
                        <div>
                            {value}
                        </div>
                    )
                },
                size: 50
            },
            {
                header: 'Selling Price',
                accessorFn: (row) => {
                    const SP = row.sellingPrice || row.SellingPrice || row.SP;
                    return ( `${ SP }`);
                },
                cell: ({cell}) => {
                    const value = cell.getValue();
                    return(
                        <div>
                            {value}
                        </div>
                    )
                },
                size: 50
            },
            {
                header: 'Tax',
                accessorFn: (row) => {
                    const tax = row.tax || row.Tax;
                    return ( `${ tax }`);
                },
                cell: ({cell}) => {
                    const value = cell.getValue();
                    return(
                        <div>
                            {value}
                        </div>
                    )
                },
                size: 50
            }
        ];

        return (
            <MaterialReactTable
                columns={columns}
                data={productList}
                initialState={{
                    pagination: { pageSize: 5, pageIndex: 0 }
                }}
                renderTopToolbarCustomActions={() => (
                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: 20, fontWeight: 500, margin: 5, color: '#303952' }}>
                         Product Management Dashboard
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
            {showProduct()}
            {editForm()}
            {deleteForm()}
            {showImage()}
        </div>
    );
};
