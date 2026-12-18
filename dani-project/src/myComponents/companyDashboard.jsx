import { Box } from '@mui/material';
// import * as React from 'react';

export default function CompanyDashboard() {
    const navigationItems = [
        { label: 'Dashboard', path: '/dashboard', icon: DashboardRounded },
        { label: 'Company management', path: '/companyInterface', icon: BusinessRounded },
        { label: 'Category management', path: '/addCategory', icon: CategoryRounded },
        { label: 'Sub-category management', path: '/addSubCategory', icon: LayersRounded },
        { label: 'Product management', path: '/addProduct', icon: Inventory2Rounded },
        { label: 'Billing / Generate bills', path: '/billing', icon: ReceiptLongRounded },
    ];
    
    const pageTitles = {
        '/dashboard': 'Dashboard',
        '/companyInterface': 'Company management',
        '/addCategory': 'Category management',
        '/addSubCategory': 'Sub-category management',
        '/addProduct': 'Product management',
        '/billing': 'Billing / Generate bills',
    };

    const sidebar = () => {
        return (
            <Box id="sidebar">
                
            </Box>
        )
    };

    return (
        <div>
            <h1>Company Dashboard</h1>
            {/* Render the sidebar */}
            {sidebar()}
        </div>
    );
};