import { Box, Button, Typography } from '@mui/material';
import { ArrowBackRounded, HomeRounded } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <Box className="dashboard-not-found">
            <Typography className="dashboard-not-found-code">404</Typography>
            <Typography component="h2" className="dashboard-not-found-title">
                Page not found
            </Typography>
            <Typography className="dashboard-not-found-description">
                The page you are looking for does not exist or may have moved.
            </Typography>
            <Button
                variant="contained"
                startIcon={<HomeRounded />}
                onClick={() => navigate('/dashboard')}
            >
                Return to Dashboard
            </Button>
            <Button
                variant="text"
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate(-1)}
            >
                Go back
            </Button>
        </Box>
    );
}
