// src/components/Layout.jsx
import React, { useContext } from 'react';
import {
  AppBar, Box, Toolbar, Typography, IconButton, Drawer, List, ListItemButton,
  ListItemIcon, ListItemText, Divider, Button, useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Menu as MenuIcon, Home, Storefront, Notifications, Logout } from '@mui/icons-material';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../auth/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: <Home /> },
  { to: '/marketplace', label: 'Marketplace', icon: <Storefront /> },
  { to: '/requests', label: 'Requests', icon: <Notifications /> },
];

export default function Layout({ children }) {
  const [open, setOpen] = React.useState(false);
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const location = useLocation();
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const drawerWidth = 240;
  const title = location.pathname === '/'
    ? 'Dashboard'
    : location.pathname.replace('/', '').replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase());

  const drawer = (
    <Box role="presentation" sx={{ width: drawerWidth, display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Typography variant="h6" sx={{ p: 2, fontWeight: 700 }}>SlotSwapper</Typography>
      <Divider />
      <List>
        {nav.map(i => (
          <ListItemButton
            key={i.to}
            component={NavLink}
            to={i.to}
            sx={{ '&.active': { bgcolor: 'action.selected' } }}
            onClick={() => setOpen(false)}
          >
            <ListItemIcon>{i.icon}</ListItemIcon>
            <ListItemText primary={i.label} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" sx={{ flexGrow: 1, color: 'text.secondary' }}>
          {user ? `Signed in as ${user.name}` : 'Not signed in'}
        </Typography>
        {user && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<Logout />}
            onClick={() => { logout(); navigate('/login'); }}
          >
            Logout
          </Button>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{ borderBottom: '1px solid', borderColor: 'divider', zIndex: theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          {!isMdUp && (
            <IconButton edge="start" onClick={() => setOpen(true)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ fontWeight: 600 }}>{title}</Typography>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      {isMdUp ? (
        <Drawer
          variant="permanent"
          PaperProps={{ sx: { width: drawerWidth, borderRight: '1px solid', borderColor: 'divider' } }}
        >
          {drawer}
        </Drawer>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { width: drawerWidth } }}>
          {drawer}
        </Drawer>
      )}

      {/* Content */}
      <Box component="main" sx={{ flexGrow: 1, ml: { md: `${drawerWidth}px` }, mt: '64px', p: { xs: 2, md: 3 } }}>
        {children}
      </Box>
    </Box>
  );
}
