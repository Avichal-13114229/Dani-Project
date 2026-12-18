import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    Skeleton,
    Typography,
} from '@mui/material';
import {
    ArrowForwardRounded,
    BusinessRounded,
    CategoryRounded,
    DashboardRounded,
    Inventory2Rounded,
    LayersRounded,
    ReceiptLongRounded,
    RefreshRounded,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getData } from '../services/fetchNodeServices';
import './dashboard.css';

const summaryCards = [
    { key: 'companies', label: 'Total companies', icon: BusinessRounded, tone: 'blue' },
    { key: 'categories', label: 'Total categories', icon: CategoryRounded, tone: 'purple' },
    { key: 'subCategories', label: 'Total sub-categories', icon: LayersRounded, tone: 'teal' },
    { key: 'products', label: 'Total products', icon: Inventory2Rounded, tone: 'orange' },
    { key: 'bills', label: 'Total bills generated', icon: ReceiptLongRounded, tone: 'green' },
];

const quickLinks = [
    {
        label: 'Company management',
        description: 'Add companies and manage company details.',
        path: '/company',
        icon: BusinessRounded,
    },
    {
        label: 'Category management',
        description: 'Organize your products into categories.',
        path: '/category',
        icon: CategoryRounded,
    },
    {
        label: 'Sub-category management',
        description: 'Manage sub-categories for your catalog.',
        path: '/subcategory',
        icon: LayersRounded,
    },
    {
        label: 'Product management',
        description: 'Add products and manage their details and sizes.',
        path: '/product',
        icon: Inventory2Rounded,
    },
    {
        label: 'Billing / Generate bills',
        description: 'Open the billing workspace.',
        path: '/billing',
        icon: ReceiptLongRounded,
    },
];

export default function DashboardHome() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await getData('dashboard/summary');

            if (!response?.status || !response?.data) {
                throw new Error(response?.message || 'The dashboard summary could not be loaded.');
            }

            setSummary(response.data);
        } catch (err) {
            console.error('Error fetching dashboard summary:', err);
            setError('We could not load the summary counts. Check that the backend and database are running, then try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Defer the request so the effect itself does not synchronously update state.
        void Promise.resolve().then(fetchSummary);
    }, [fetchSummary]);

    return (
        <Box className="dashboard-home">
            <Box className="dashboard-welcome">
                <Box className="dashboard-welcome-icon">
                    <DashboardRounded />
                </Box>
                <Box>
                    <Typography component="h2" className="dashboard-welcome-title">
                        Welcome to your dashboard
                    </Typography>
                    <Typography className="dashboard-welcome-description">
                        Manage your company, catalog, products, and billing from one place.
                    </Typography>
                </Box>
            </Box>

            <Box className="dashboard-section-heading">
                <Box>
                    <Typography component="h2" className="dashboard-section-title">
                        Business overview
                    </Typography>
                    <Typography className="dashboard-section-description">
                        A quick look at the records in your database.
                    </Typography>
                </Box>
                <Button
                    className="dashboard-refresh-button"
                    startIcon={<RefreshRounded />}
                    onClick={fetchSummary}
                    disabled={loading}
                >
                    Refresh
                </Button>
            </Box>

            {error && (
                <Alert
                    severity="error"
                    className="dashboard-summary-error"
                    action={
                        <Button color="inherit" size="small" onClick={fetchSummary} disabled={loading}>
                            Retry
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            <Box className="dashboard-summary-grid">
                {summaryCards.map((item) => {
                    const ItemIcon = item.icon;
                    const value = summary?.[item.key];
                    const billsNotConfigured = item.key === 'bills' && summary && !summary.billsAvailable;

                    return (
                        <Card className={`dashboard-summary-card tone-${item.tone}`} key={item.key} elevation={0}>
                            <CardContent>
                                <Box className="dashboard-summary-card-top">
                                    <Box className="dashboard-summary-icon">
                                        <ItemIcon />
                                    </Box>
                                    {loading && <Skeleton variant="circular" width={24} height={24} />}
                                </Box>

                                <Typography className="dashboard-summary-label">
                                    {item.label}
                                </Typography>

                                {loading ? (
                                    <Skeleton variant="text" width="54%" height={42} />
                                ) : error ? (
                                    <Typography className="dashboard-summary-value muted">—</Typography>
                                ) : billsNotConfigured ? (
                                    <Typography className="dashboard-summary-value unavailable">Not set up</Typography>
                                ) : (
                                    <Typography className="dashboard-summary-value">
                                        {Number(value ?? 0).toLocaleString('en-IN')}
                                    </Typography>
                                )}

                                {item.key === 'products' && !loading && !error && (
                                    <Typography className="dashboard-summary-note">
                                        Distinct products, not size rows
                                    </Typography>
                                )}
                                {billsNotConfigured && !loading && !error && (
                                    <Typography className="dashboard-summary-note">
                                        Bill storage is not connected yet
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </Box>

            <Box className="dashboard-section-heading quick-links-heading">
                <Box>
                    <Typography component="h2" className="dashboard-section-title">
                        Quick access
                    </Typography>
                    <Typography className="dashboard-section-description">
                        Jump straight to a section.
                    </Typography>
                </Box>
            </Box>

            <Box className="dashboard-quick-links-grid">
                {quickLinks.map((item) => {
                    const ItemIcon = item.icon;

                    return (
                        <Card className="dashboard-quick-link-card" key={item.path} elevation={0}>
                            <CardActionArea onClick={() => navigate(item.path)} className="dashboard-quick-link-action">
                                <CardContent>
                                    <Box className="dashboard-quick-link-top">
                                        <Box className="dashboard-quick-link-icon">
                                            <ItemIcon />
                                        </Box>
                                        <ArrowForwardRounded className="dashboard-quick-link-arrow" />
                                    </Box>
                                    <Typography className="dashboard-quick-link-title">
                                        {item.label}
                                    </Typography>
                                    <Typography className="dashboard-quick-link-description">
                                        {item.description}
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    );
                })}
            </Box>
        </Box>
    );
}
