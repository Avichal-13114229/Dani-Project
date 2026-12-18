import { Autocomplete, Box, Grid, Paper, TextField } from "@mui/material";
import * as React from "react";
import {getData, /*postData*/} from '../services/fetchNodeServices';
export default function AddProductToBill({ onAddProduct }) {
  const [products, setProducts] = React.useState([]);
  const [searchTerm, setSearchTerm] = React.useState('');

  // React.useEffect(() => {
  //   if (!searchTerm.trim()) {
  //     setProducts([]);
  //     return;
  //   }
  // })
 
  const filterProducts = (options, { inputValue }) => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return options;
    return options.filter((p) =>
      [p.name, p.id, p.company, p.category].some((field) =>
        String(field ?? "").toLowerCase().includes(q)
      )
    );
  };
  React.useEffect(() => {
    const fetchProducts = async () => {
        try {
          let response = await getData('products/fetch_all_products');
          setProducts(response.data);
        } 
        catch (error) {
          console.error('Error fetching products:', error);
        }
    }
    // filterProducts.current = fetchProducts(); not needed here, as we are not using a ref for filterProducts
    fetchProducts();
  }, []);

  return (
    <div className="flex flex-1 justify-center items-center h-auto w-full rounded-[10px] shadow-[0_5px_10px_rgb(0,0,0)]">
      <Paper className="w-full h-77 rounded-[10px] border-2 border-black bg-[rgb(194,204,136)] p-2.5">
        <Grid container>
          <Grid size={12} className="flex p-2.5">
            <h1 className="text-2xl font-bold">Add Product To Bill</h1>
          </Grid>
          <Grid size={12}>
            <Autocomplete
              options={products}
              filterOptions={filterProducts}
              getOptionLabel={(p) => `${p.name}`}
              getOptionKey={(p) => p.id}
              isOptionEqualToValue={((a,b) => a.id === b.id)}
              inputValue={searchTerm}
              onInputChange={(_, value, reason) => {
                if (reason !== "reset") setSearchTerm(value); // "reset" is fired when option is chossen
              }}
              value={null}
              onChange={(_, value) => {
                if (value) {
                  onAddProduct(value); // sends the picked product up to billing.jsx
                  setSearchTerm(''); // Clear the search term after selecting a product
                  
                }
              }}
              autoHighlight
              noOptionsText={searchTerm.trim() ? "No products found" : "Type to search products"}
              renderOption={(props, p) => {
                const { key, ...rest } = props;
                return (
                  <li key={key} {...rest}>
                    <div className="flex w-full">
                      <Box>
                        <Box className="font-semibold">
                          {p.name} [size: {p.size}]
                        </Box>
                        <Box className="text-sm text-gray-500">
                          {p.company} • {p.category} • ₹{p.price} 
                        </Box>
                      </Box>
                    </div>
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField {...params} id="searchBox" label="Search Product" variant="outlined" size="small" fullWidth />
              )}
            />                      
          </Grid>
          <Grid size={12}>
            <p className="text-gray-500"> * you can search using Product Name or ID</p>
            <p className="text-gray-500"> * you can also search using following criteria: </p>
            <p className="text-gray-500"> - company name</p>
            <p className="text-gray-500"> - category name</p>
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
}


