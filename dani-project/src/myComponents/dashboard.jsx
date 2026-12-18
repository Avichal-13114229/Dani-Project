import * as React from 'react';
import { NavLink, Routes, Route, useLocation } from 'react-router-dom';
import CompanyInterface from '../companies/companyInterface';
import AddCategory from '../companies/addCategory';
import AddSubCategory from '../companies/addSubCategory';
import AddProduct from '../companies/addProduct.jsx';
import CompanyDashboard from './companyDashboard.jsx';
import DisplayAllCompany from '../components/displayAllCompany.jsx';
import DisplayAllCategory from '../components/displayAllCategory.jsx';
import DisplayAllSubCategory from '../components/displayAllSubCategory.jsx';
import Billing from '../billing/billing.jsx';
import GenerateBill from '../billing/generateBill.jsx';
import {
    AppBar,
    Avatar,
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from '@mui/material';

import {
    BusinessRounded,
    CategoryRounded,
    DashboardRounded,
    Inventory2Rounded,
    LayersRounded,
    MenuRounded,
    ReceiptLongRounded,
} from '@mui/icons-material';

// ====================== Dashboard Settings ======================

const drawerWidth = 264;

const navigationItems = [
    { label: 'Dashboard', path: '/', icon: DashboardRounded },
    { label: 'Company management', path: '/companyInterface', icon: BusinessRounded },
    { label: 'Category management', path: '/addCategory', icon: CategoryRounded },
    { label: 'Sub-category management', path: '/addSubCategory', icon: LayersRounded },
    { label: 'Product management', path: '/addProduct', icon: Inventory2Rounded },
    { label: 'Billing / Generate bills', path: '/billing', icon: ReceiptLongRounded },
    { label: 'Print Bill', path: '/printBill', icon: ReceiptLongRounded }
];

const pageTitles = {
    '/': 'Dashboard',
    '/dashboard': 'Dashboard',
    '/companyInterface': 'Company management',
    '/addCategory': 'Category management',
    '/addSubCategory': 'Sub-category management',
    '/addProduct': 'Product management',
    '/billing': 'Billing / Generate bills',
    '/printBill': 'Print Bill'
};

export default function DashboardLayout() {

    const [mobileOpen, setMobileOpen] = React.useState(false);

    const location = useLocation();

    const pageTitle = pageTitles[location.pathname] || 'Dashboard';

    // ====================== Sidebar Functions ======================

    const closeMobileDrawer = () => {
        setMobileOpen(false);
    };

    const renderSidebar = () => (
        <Box className="flex h-full min-h-screen flex-col bg-[#202A33] px-4 py-5 text-white">

            {/* Company Logo and Name */}
            <Box className="flex flex-col items-center gap-2 pb-5">

                <img
                    src="/dani-logo.png"
                    alt="DANI company logo"
                    className="h-16 w-16 rounded-full object-contain"
                />

                <Typography className="text-lg font-bold tracking-wide text-white">
                    DANI
                </Typography>

                <Typography className="text-xs tracking-[0.2em] text-gray-300">
                    VENI VICI
                </Typography>

            </Box>

            <Divider className="border-white/10" />

            {/* Navigation Heading */}
            <Typography className="mb-3 mt-6 px-3 text-[11px] font-semibold tracking-[0.18em] text-gray-400">
                WORKSPACE
            </Typography>

            {/* Navigation Links */}
            <List className="flex-1 p-0">

                {navigationItems.map((item) => {

                    const ItemIcon = item.icon;

                    const selected = location.pathname === item.path;

                    return (

                        <ListItemButton
                            key={item.path}
                            component={NavLink}
                            to={item.path}
                            end
                            selected={selected}
                            onClick={closeMobileDrawer}
                            className="mb-1 min-h-11 rounded-lg px-3 text-gray-300 transition-colors hover:bg-white/10 hover:text-white [&.Mui-selected]:bg-[#009688] [&.Mui-selected]:text-white [&.Mui-selected:hover]:bg-[#00897B]"
                        >

                            <ListItemIcon className="min-w-10 text-inherit">

                                <ItemIcon fontSize="small" />

                            </ListItemIcon>

                            <ListItemText
                                primary={item.label}
                                slotProps={{
                                    primary: {
                                        className: 'text-sm font-medium',
                                    },
                                }}
                            />

                        </ListItemButton>

                    );

                })}

            </List>

            {/* Sidebar Bottom Information */}
            <Box className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3">

                <Typography className="text-xs font-semibold text-white">
                    Admin workspace
                </Typography>

                <Typography className="mt-1 text-xs leading-relaxed text-gray-400">
                    Manage your business in one place.
                </Typography>

            </Box>

        </Box>
    );

    // ====================== Main Dashboard Layout ======================

    return (

        <Box className="flex min-h-screen w-full bg-[#F4F7F7]">

            {/* ================= Desktop Sidebar ================= */}

            <Drawer
                variant="permanent"
                className="hidden w-66 shrink-0 md:block [&_.MuiDrawer-paper]:w-66 [&_.MuiDrawer-paper]:box-border [&_.MuiDrawer-paper]:border-0"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                }}
            >

                {renderSidebar()}

            </Drawer>

            {/* ================= Mobile Sidebar ================= */}

            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={closeMobileDrawer}
                className="md:hidden [&_.MuiDrawer-paper]:w-66 [&_.MuiDrawer-paper]:max-w-[85vw] [&_.MuiDrawer-paper]:border-0"
                ModalProps={{
                    keepMounted: true,
                }}
            >

                {renderSidebar()}

            </Drawer>

            {/* ================= Right Side Dashboard ================= */}

            <Box className="flex min-w-0 flex-1 flex-col">

                {/* ================= Header ================= */}

                <AppBar
                    position="sticky"
                    elevation={0}
                    className="bg-[#344955] text-white"
                >

                    <Toolbar className="min-h-18 gap-3 px-4 sm:px-6">

                        {/* Mobile Menu Button */}

                        <IconButton
                            className="text-white md:hidden"
                            edge="start"
                            aria-label="Open navigation menu"
                            aria-expanded={mobileOpen}
                            onClick={() => setMobileOpen(true)}
                        >

                            <MenuRounded />

                        </IconButton>

                        {/* Current Page Heading */}

                        <Box className="min-w-0 flex-1">

                            <Typography
                                component="h1"
                                className="truncate text-lg font-semibold text-white sm:text-xl"
                            >
                                {pageTitle}
                            </Typography>

                            <Typography className="hidden text-xs text-gray-300 sm:block">
                                DANI admin workspace
                            </Typography>

                        </Box>

                        {/* Admin Profile */}

                        <Box className="flex items-center gap-2 sm:gap-3">

                            <Avatar className="h-9 w-9 bg-[#009688] text-sm font-semibold">
                                A
                            </Avatar>

                            <Box className="hidden sm:block">

                                <Typography className="text-sm font-semibold text-white">
                                    Admin
                                </Typography>

                                <Typography className="text-xs text-gray-300">
                                    Administrator
                                </Typography>

                            </Box>

                        </Box>

                    </Toolbar>

                </AppBar>

                {/* ================= Selected Page ================= */}

                <Box
                    component="main"
                    className="min-w-full flex-1 p-4 sm:p-6 lg:p-8"
                >

                    <Box className="dashboard-page mx-auto min-h-[calc(100vh-150px)] w-full max-w-[1600px] rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">

                        <Routes>

                            {/* Explicit paths */}
                            <Route 
                              path="/companyInterface" 
                              element={<CompanyInterface />} 
                            />
                            <Route 
                              path="/addCategory" 
                              element={<AddCategory />} 
                            />
                            <Route 
                              path="/addSubCategory" 
                              element={<AddSubCategory />} 
                            />
                            <Route 
                              path="/addProduct" 
                              element={<AddProduct />} 
                            />
                            <Route 
                              path="/dashboard" 
                              element={<CompanyDashboard />} 
                            />
                            <Route 
                              path="/" 
                              element={<CompanyDashboard />} 
                            />
                            <Route 
                              path="/DisplayAllCompany" 
                              element={<DisplayAllCompany />} 
                            />
                            <Route 
                              path="/DisplayAllCategory" 
                              element={<DisplayAllCategory />} 
                            />
                            <Route 
                              path="/DisplayAllSubCategory" 
                              element={<DisplayAllSubCategory />} 
                            />

                            <Route 
                              path="/billing" 
                              element={<Billing />} 
                            />

                            <Route
                                path='/printBill'
                                element={<GenerateBill />}
                            />

                            <Route 
                                path="*" 
                                element={<CompanyDashboard />} 
                            />

                        </Routes> 

                    </Box>

                </Box>

                {/* ================= Footer ================= */}

                <Box
                    component="footer"
                    className="border-t border-gray-200 bg-white px-6 py-3 text-center"
                >

                    <Typography className="text-xs text-gray-500">
                        DANI Admin Dashboard
                    </Typography>

                </Box>

            </Box>

        </Box>

    );

}
