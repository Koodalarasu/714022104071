import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box,
  Container,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  Avatar,
  Divider
} from '@mui/material';
import { 
  Link as LinkIcon, 
  Assessment as AssessmentIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const getCurrentTab = () => {
    if (location.pathname === '/') return 0;
    if (location.pathname === '/statistics') return 1;
    return false;
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    if (newValue === 0) navigate('/');
    if (newValue === 1) navigate('/statistics');
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AppBar 
        position="sticky" 
        elevation={0}
        sx={{ 
          background: 'linear-gradient(90deg, #2196F3, #21CBF3)',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ px: 0 }}>
            <LinkIcon sx={{ mr: 1 }} />
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ flexGrow: 1, fontWeight: 'bold' }}
            >
              ShortLink Pro
            </Typography>
            
            <Tabs 
              value={getCurrentTab()} 
              onChange={handleTabChange}
              textColor="inherit"
              indicatorColor="secondary"
              sx={{
                '& .MuiTab-root': { color: 'rgba(255,255,255,0.8)' },
                '& .Mui-selected': { color: 'white !important' }
              }}
            >
              <Tab 
                icon={<LinkIcon />} 
                label="Shorten URL" 
                iconPosition="start"
              />
              <Tab 
                icon={<AssessmentIcon />} 
                label="Statistics" 
                iconPosition="start"
              />
            </Tabs>
            
            <Box sx={{ ml: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                onClick={handleMenuOpen}
                startIcon={<Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                  {user?.name.charAt(0).toUpperCase()}
                </Avatar>}
                sx={{ 
                  color: 'white',
                  textTransform: 'none',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                {user?.name}
              </Button>
              
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem disabled>
                  <AccountIcon sx={{ mr: 1 }} />
                  {user?.email}
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <LogoutIcon sx={{ mr: 1 }} />
                  Sign Out
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {children}
      </Container>
      
      <Box 
        component="footer" 
        sx={{ 
          backgroundColor: 'grey.900', 
          color: 'white', 
          textAlign: 'center', 
          py: 3,
          mt: 'auto'
        }}
      >
        <Typography variant="body2">
          © 2025 koodal
        </Typography>
      </Box>
    </Box>
  );
};

export default Layout;