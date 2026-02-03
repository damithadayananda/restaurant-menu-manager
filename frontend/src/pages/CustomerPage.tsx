import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Container,
    Box,
    Paper,
    Grid,
    Card,
    CardContent,
    CardMedia,
    IconButton,
    Badge,
    Fab,
    Drawer,
    List,
    ListItem,
    ListItemText,
    Divider,
    BottomNavigation,
    BottomNavigationAction,
    Tabs,
    Tab,
    useTheme,
    useMediaQuery,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import {
    ShoppingCart as CartIcon,
    Login as LoginIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    AccessTime as AccessTimeIcon,
    Facebook as FacebookIcon,
    Instagram as InstagramIcon,
    Twitter as TwitterIcon,
    LinkedIn as LinkedInIcon,
} from '@mui/icons-material';
import { Category, MenuItem, CustomerPageSettings } from '../types';
import { getCategories, getEnabledMenuItems, createOrder, getCustomerPageSettings, getPublicCategories } from '../services/api';
import Cart from '../components/customer/Cart';
import VideoBackground from '../components/customer/VideoBackground';
import { keyframes } from '@mui/system';

const flyToCart = keyframes`
  0% {
    transform: translate(0, 0) scale(1.5) rotate(0deg);
    opacity: 1;
  }
  5% {
    transform: translate(calc(var(--fly-x) * 0.05), calc(var(--fly-y) * 0.05)) scale(1.45) rotate(11.25deg);
    opacity: 0.975;
  }
  10% {
    transform: translate(calc(var(--fly-x) * 0.1), calc(var(--fly-y) * 0.1)) scale(1.4) rotate(22.5deg);
    opacity: 0.95;
  }
  15% {
    transform: translate(calc(var(--fly-x) * 0.15), calc(var(--fly-y) * 0.15)) scale(1.35) rotate(33.75deg);
    opacity: 0.925;
  }
  20% {
    transform: translate(calc(var(--fly-x) * 0.2), calc(var(--fly-y) * 0.2)) scale(1.3) rotate(45deg);
    opacity: 0.9;
  }
  25% {
    transform: translate(calc(var(--fly-x) * 0.25), calc(var(--fly-y) * 0.25)) scale(1.25) rotate(56.25deg);
    opacity: 0.875;
  }
  30% {
    transform: translate(calc(var(--fly-x) * 0.3), calc(var(--fly-y) * 0.3)) scale(1.2) rotate(67.5deg);
    opacity: 0.85;
  }
  35% {
    transform: translate(calc(var(--fly-x) * 0.35), calc(var(--fly-y) * 0.35)) scale(1.15) rotate(78.75deg);
    opacity: 0.825;
  }
  40% {
    transform: translate(calc(var(--fly-x) * 0.4), calc(var(--fly-y) * 0.4)) scale(1.1) rotate(90deg);
    opacity: 0.8;
  }
  45% {
    transform: translate(calc(var(--fly-x) * 0.45), calc(var(--fly-y) * 0.45)) scale(1.05) rotate(101.25deg);
    opacity: 0.775;
  }
  50% {
    transform: translate(calc(var(--fly-x) * 0.5), calc(var(--fly-y) * 0.5)) scale(1) rotate(112.5deg);
    opacity: 0.75;
  }
  55% {
    transform: translate(calc(var(--fly-x) * 0.55), calc(var(--fly-y) * 0.55)) scale(0.95) rotate(123.75deg);
    opacity: 0.725;
  }
  60% {
    transform: translate(calc(var(--fly-x) * 0.6), calc(var(--fly-y) * 0.6)) scale(0.9) rotate(135deg);
    opacity: 0.7;
  }
  65% {
    transform: translate(calc(var(--fly-x) * 0.65), calc(var(--fly-y) * 0.65)) scale(0.85) rotate(146.25deg);
    opacity: 0.675;
  }
  70% {
    transform: translate(calc(var(--fly-x) * 0.7), calc(var(--fly-y) * 0.7)) scale(0.8) rotate(157.5deg);
    opacity: 0.65;
  }
  75% {
    transform: translate(calc(var(--fly-x) * 0.75), calc(var(--fly-y) * 0.75)) scale(0.7) rotate(168.75deg);
    opacity: 0.625;
  }
  80% {
    transform: translate(calc(var(--fly-x) * 0.8), calc(var(--fly-y) * 0.8)) scale(0.6) rotate(180deg);
    opacity: 0.6;
  }
  85% {
    transform: translate(calc(var(--fly-x) * 0.85), calc(var(--fly-y) * 0.85)) scale(0.55) rotate(191.25deg);
    opacity: 0.5;
  }
  90% {
    transform: translate(calc(var(--fly-x) * 0.9), calc(var(--fly-y) * 0.9)) scale(0.5) rotate(202.5deg);
    opacity: 0.4;
  }
  95% {
    transform: translate(calc(var(--fly-x) * 0.95), calc(var(--fly-y) * 0.95)) scale(0.45) rotate(213.75deg);
    opacity: 0.2;
  }
  100% {
    transform: translate(var(--fly-x), var(--fly-y)) scale(0.4) rotate(225deg);
    opacity: 0;
  }
`;

const CustomerPage: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [cartOpen, setCartOpen] = useState(false);
    const [cartItems, setCartItems] = useState<{ item: MenuItem; quantity: number }[]>([]);
    const [tabValue, setTabValue] = useState(0);
    const [settings, setSettings] = useState<CustomerPageSettings | null>(null);
    const [openingHoursOpen, setOpeningHoursOpen] = useState(false);
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
    const [flyingItem, setFlyingItem] = useState<{ id: string; x: number; y: number; startX: number; startY: number } | null>(null);
    const cartButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            loadMenuItems(selectedCategory);
        }
    }, [selectedCategory]);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadCategories = async () => {
        try {
            const response = await getPublicCategories();
            setCategories(response.data);
            if (response.data.length > 0) {
                setSelectedCategory(response.data[0].id);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadMenuItems = async (categoryId: string) => {
        try {
            const items = await getEnabledMenuItems(categoryId);
            setMenuItems(items);
        } catch (error) {
            console.error('Error loading menu items:', error);
            setMenuItems([]);
        }
    };

    const loadSettings = async () => {
        try {
            const response = await getCustomerPageSettings();
            setSettings(response.data);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const handleCategoryClick = (categoryId: string) => {
        setSelectedCategory(categoryId);
        const element = categoryRefs.current[categoryId];
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
        const categoryId = categories[newValue]?.id;
        if (categoryId) {
            handleCategoryClick(categoryId);
        }
    };

    const addToCart = (item: MenuItem, event: React.MouseEvent) => {
        // Get the clicked button's position
        const buttonRect = event.currentTarget.getBoundingClientRect();
        const cartRect = cartButtonRef.current?.getBoundingClientRect();
        
        if (cartRect) {
            // Calculate the distance to fly from the button's center to the cart's center
            const buttonCenterX = buttonRect.left + (buttonRect.width / 2);
            const buttonCenterY = buttonRect.top + (buttonRect.height / 2);
            const cartCenterX = cartRect.left + (cartRect.width / 2);
            const cartCenterY = cartRect.top + (cartRect.height / 2);
            
            const flyX = cartCenterX - buttonCenterX;
            const flyY = cartCenterY - buttonCenterY;
            
            // Set the flying item with the starting position
            setFlyingItem({
                id: item.id,
                x: flyX,
                y: flyY,
                startX: buttonCenterX,
                startY: buttonCenterY
            });

            // Add to cart after animation
            setTimeout(() => {
                setCartItems(prev => {
                    const existing = prev.find(i => i.item.id === item.id);
                    if (existing) {
                        return prev.map(i =>
                            i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                        );
                    }
                    return [...prev, { item, quantity: 1 }];
                });
                setFlyingItem(null);
            }, 1200);
        }
    };

    const removeFromCart = (itemId: string) => {
        setCartItems(prev => prev.filter(i => i.item.id !== itemId));
    };

    const updateQuantity = (itemId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(itemId);
            return;
        }
        setCartItems(prev =>
            prev.map(i => (i.item.id === itemId ? { ...i, quantity } : i))
        );
    };

    const cartTotal = cartItems.reduce((sum, item) => sum + item.item.price * item.quantity, 0);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const handlePlaceOrder = async (tableNumber: string) => {
        try {
            const orderData = {
                tableNumber,
                items: cartItems.map(item => ({
                    itemId: item.item.id,
                    quantity: item.quantity,
                    name: item.item.name,
                    price: item.item.price
                }))
            };
            await createOrder(orderData);
            setCartItems([]);
            setCartOpen(false);
            alert('Order placed successfully!');
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Failed to place order. Please try again.');
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <VideoBackground />
            
            <AppBar 
                position="sticky" 
                sx={{ 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <Toolbar>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box
                            component="img"
                            src={settings?.logoUrl || '/images/logo.png'}
                            alt="Restaurant Logo"
                            sx={{
                                height: 50,
                                marginRight: 2,
                                objectFit: 'contain'
                            }}
                        />
                        <Typography 
                            variant="h6" 
                            component="div" 
                            sx={{ 
                                fontWeight: 'bold',
                                color: 'white'
                            }}
                        >
                            {settings?.restaurantName || 'Restaurant Name'}
                        </Typography>
                    </Box>
                    <Box sx={{ flexGrow: 1 }} />
                    <Button
                        color="inherit"
                        startIcon={<AccessTimeIcon />}
                        onClick={() => setOpeningHoursOpen(true)}
                    >
                        Opening Hours
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
                {settings?.heroText && (
                    <Typography 
                        variant="h3" 
                        component="h1" 
                        gutterBottom
                        sx={{
                            color: 'white',
                            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
                            mb: 4,
                            textAlign: 'center',
                        }}
                    >
                        {settings.heroText}
                    </Typography>
                )}

                {/* Sticky Category Tabs */}
                <Paper 
                    elevation={3} 
                    sx={{ 
                        position: 'sticky', 
                        top: 64, 
                        zIndex: 1000,
                        mb: 3,
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        backdropFilter: 'blur(10px)',
                    }}
                >
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        variant={isMobile ? "scrollable" : "fullWidth"}
                        scrollButtons={isMobile ? "auto" : false}
                        allowScrollButtonsMobile
                    >
                        {categories.map((category, index) => (
                            <Tab 
                                key={category.id} 
                                label={category.name}
                                onClick={() => handleCategoryClick(category.id)}
                            />
                        ))}
                    </Tabs>
                </Paper>

                {/* Menu Items Grid */}
                <Grid container spacing={3}>
                    {menuItems.map((item) => (
                        <Grid item xs={12} sm={6} md={4} key={item.id}>
                            <Card 
                                sx={{ 
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6,
                                    },
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    backdropFilter: 'blur(10px)',
                                }}
                            >
                                {item.imageUrl && (
                                    <CardMedia
                                        component="img"
                                        height="140"
                                        image={item.imageUrl}
                                        alt={item.name}
                                    />
                                )}
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography variant="h6" component="div">
                                        {item.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {item.description}
                                    </Typography>
                                    <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                                        ${item.price.toFixed(2)}
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={(event) => addToCart(item, event)}
                                        sx={{ 
                                            mt: 1,
                                            '&:hover': {
                                                transform: 'scale(1.05)',
                                            },
                                        }}
                                    >
                                        Add to Cart
                                    </Button>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* Footer */}
            <Box
                component="footer"
                sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    color: 'white',
                    py: 8,
                    mt: 'auto',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={6}>
                        {/* Contact Information */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                Contact Us
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <PhoneIcon sx={{ fontSize: 24 }} />
                                    <Typography variant="body1">{settings?.contactInfo?.phone}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <EmailIcon sx={{ fontSize: 24 }} />
                                    <Typography variant="body1">{settings?.contactInfo?.email}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <LocationIcon sx={{ fontSize: 24 }} />
                                    <Typography variant="body1">{settings?.contactInfo?.address}</Typography>
                                </Box>
                            </Box>
                        </Grid>

                        {/* Social Links */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                Follow Us
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                {settings?.socialLinks?.facebook && (
                                    <Box 
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            cursor: 'pointer',
                                            '&:hover': { opacity: 0.8 }
                                        }}
                                        onClick={() => window.open(settings.socialLinks.facebook, '_blank')}
                                    >
                                        <FacebookIcon sx={{ fontSize: 24 }} />
                                        <Typography variant="body1">Facebook</Typography>
                                    </Box>
                                )}
                                {settings?.socialLinks?.instagram && (
                                    <Box 
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            cursor: 'pointer',
                                            '&:hover': { opacity: 0.8 }
                                        }}
                                        onClick={() => window.open(settings.socialLinks.instagram, '_blank')}
                                    >
                                        <InstagramIcon sx={{ fontSize: 24 }} />
                                        <Typography variant="body1">Instagram</Typography>
                                    </Box>
                                )}
                                {settings?.socialLinks?.twitter && (
                                    <Box 
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            cursor: 'pointer',
                                            '&:hover': { opacity: 0.8 }
                                        }}
                                        onClick={() => window.open(settings.socialLinks.twitter, '_blank')}
                                    >
                                        <TwitterIcon sx={{ fontSize: 24 }} />
                                        <Typography variant="body1">Twitter</Typography>
                                    </Box>
                                )}
                                {settings?.socialLinks?.linkedin && (
                                    <Box 
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            cursor: 'pointer',
                                            '&:hover': { opacity: 0.8 }
                                        }}
                                        onClick={() => window.open(settings.socialLinks.linkedin, '_blank')}
                                    >
                                        <LinkedInIcon sx={{ fontSize: 24 }} />
                                        <Typography variant="body1">LinkedIn</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Grid>

                        {/* Login */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                Admin Access
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<LoginIcon />}
                                onClick={() => navigate('/login')}
                                sx={{ 
                                    mt: 2,
                                    py: 1.5,
                                    px: 4,
                                    fontSize: '1.1rem'
                                }}
                            >
                                Login
                            </Button>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Opening Hours Modal */}
            <Dialog
                open={openingHoursOpen}
                onClose={() => setOpeningHoursOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                    <AccessTimeIcon />
                    Opening Hours
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {settings?.openingHours.map((hours, index) => (
                            <Box
                                key={index}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    p: 1,
                                    bgcolor: index % 2 === 0 ? 'grey.50' : 'white',
                                    borderRadius: 1
                                }}
                            >
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                    {hours.day}
                                </Typography>
                                <Typography variant="body1">
                                    {hours.isClosed ? (
                                        <Box component="span" sx={{ color: 'error.main' }}>
                                            Closed
                                        </Box>
                                    ) : (
                                        `${hours.openTime} - ${hours.closeTime}`
                                    )}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpeningHoursOpen(false)} color="primary">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Floating Cart Button */}
            <Fab
                ref={cartButtonRef}
                color="primary"
                sx={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    zIndex: 1000,
                    backgroundColor: 'rgba(25, 118, 210, 0.9)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                        backgroundColor: 'rgba(25, 118, 210, 1)',
                        transform: 'scale(1.1)',
                    },
                }}
                onClick={() => setCartOpen(true)}
            >
                <Badge badgeContent={itemCount} color="error">
                    <CartIcon />
                </Badge>
            </Fab>

            {/* Flying Item Animation */}
            {flyingItem && (
                <Box
                    sx={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none',
                        zIndex: 9999,
                    }}
                >
                    <Box
                        sx={{
                            position: 'absolute',
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            backgroundColor: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
                            animation: `${flyToCart} 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                            '--fly-x': `${flyingItem.x}px`,
                            '--fly-y': `${flyingItem.y}px`,
                            left: `${flyingItem.startX - 32}px`, // Center the element at the start position
                            top: `${flyingItem.startY - 32}px`, // Center the element at the start position
                        }}
                    >
                        <CartIcon sx={{ fontSize: 36 }} />
                    </Box>
                </Box>
            )}

            {/* Cart Drawer */}
            <Drawer
                anchor="right"
                open={cartOpen}
                onClose={() => setCartOpen(false)}
                PaperProps={{
                    sx: {
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                    },
                }}
            >
                <Box sx={{ width: 350, p: 2 }}>
                    <Cart
                        items={cartItems}
                        onUpdateQuantity={updateQuantity}
                        onRemoveItem={removeFromCart}
                        onClose={() => setCartOpen(false)}
                        onPlaceOrder={handlePlaceOrder}
                    />
                </Box>
            </Drawer>
        </Box>
    );
};

export default CustomerPage; 