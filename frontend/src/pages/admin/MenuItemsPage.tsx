import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardMedia,
    CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Switch,
    FormControlLabel,
    Select,
    MenuItem as MuiMenuItem,
    Box,
    FormControl,
    InputLabel,
    Alert,
} from '@mui/material';
import { MenuItem, Category } from '../../types';
import {
    getMenuItems,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getCategories,
} from '../../services/api';

const MenuItemsPage: React.FC = () => {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [open, setOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formData, setFormData] = useState({
        categoryId: '',
        name: '',
        description: '',
        imageUrl: '',
        price: '',
        enabled: true,
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            loadMenuItems(selectedCategory);
        } else {
            loadAllMenuItems();
        }
    }, [selectedCategory]);

    const loadCategories = async () => {
        try {
            const response = await getCategories();
            setCategories(response.data);
        } catch (error) {
            setError('Failed to load categories');
        }
    };

    const loadMenuItems = async (categoryId: string) => {
        setLoading(true);
        setError('');
        try {
            const items = await getMenuItems(categoryId);
            setItems(items);
        } catch (error) {
            console.error('Error loading menu items:', error);
            setError('Failed to load menu items');
        } finally {
            setLoading(false);
        }
    };

    const loadAllMenuItems = async () => {
        setLoading(true);
        setError('');
        try {
            const items = await getMenuItems('');
            setItems(items);
        } catch (error) {
            console.error('Error loading menu items:', error);
            setError('Failed to load menu items');
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = (item?: MenuItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                categoryId: item.categoryId,
                name: item.name,
                description: item.description,
                imageUrl: item.imageUrl,
                price: item.price.toString(),
                enabled: item.enabled,
            });
        } else {
            setEditingItem(null);
            setFormData({
                categoryId: selectedCategory || '',
                name: '',
                description: '',
                imageUrl: '',
                price: '',
                enabled: true,
            });
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setEditingItem(null);
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const itemData = {
                ...formData,
                price: parseFloat(formData.price),
            };
            if (editingItem) {
                await updateMenuItem(editingItem.id, itemData);
                setSuccess('Menu item updated successfully');
            } else {
                await createMenuItem(itemData);
                setSuccess('Menu item created successfully');
            }
            handleClose();
            if (selectedCategory) {
                loadMenuItems(selectedCategory);
            } else {
                loadAllMenuItems();
            }
        } catch (error) {
            setError('Failed to save menu item');
        }
    };

    const handleDelete = async (itemId: string) => {
        if (window.confirm('Are you sure you want to delete this menu item?')) {
            try {
                await deleteMenuItem(itemId);
                setSuccess('Menu item deleted successfully');
                if (selectedCategory) {
                    loadMenuItems(selectedCategory);
                } else {
                    loadAllMenuItems();
                }
            } catch (error) {
                setError('Failed to delete menu item');
            }
        }
    };

    const handleToggleEnabled = async (item: MenuItem) => {
        try {
            await updateMenuItem(item.id, { enabled: !item.enabled });
            setSuccess(`Menu item ${item.enabled ? 'disabled' : 'enabled'} successfully`);
            if (selectedCategory) {
                loadMenuItems(selectedCategory);
            } else {
                loadAllMenuItems();
            }
        } catch (error) {
            setError('Failed to update menu item status');
        }
    };

    return (
        <Container maxWidth="lg">
            <Box sx={{ my: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                    <Typography variant="h4" component="h1">
                        Menu Items
                    </Typography>
                    <Button variant="contained" color="primary" onClick={() => handleOpen()}>
                        Add Menu Item
                    </Button>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 2 }}>
                        {success}
                    </Alert>
                )}

                <FormControl fullWidth sx={{ mb: 4 }}>
                    <InputLabel>Filter by Category</InputLabel>
                    <Select
                        value={selectedCategory}
                        label="Filter by Category"
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <MuiMenuItem value="">All Categories</MuiMenuItem>
                        {categories.map((category) => (
                            <MuiMenuItem key={category.id} value={category.id}>
                                {category.name}
                            </MuiMenuItem>
                        ))}
                    </Select>
                </FormControl>

                <Grid container spacing={3}>
                    {items.map((item) => (
                        <Grid item xs={12} sm={6} md={4} key={item.id}>
                            <Card>
                                <CardMedia
                                    component="img"
                                    height="140"
                                    image={item.imageUrl}
                                    alt={item.name}
                                />
                                <CardContent>
                                    <Typography variant="h6">{item.name}</Typography>
                                    <Typography color="textSecondary">
                                        {categories.find((c) => c.id === item.categoryId)?.name}
                                    </Typography>
                                    <Typography variant="h6" color="primary">
                                        ${item.price.toFixed(2)}
                                    </Typography>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={item.enabled}
                                                onChange={() => handleToggleEnabled(item)}
                                            />
                                        }
                                        label={item.enabled ? 'Enabled' : 'Disabled'}
                                    />
                                    <Box sx={{ mt: 2 }}>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            onClick={() => handleOpen(item)}
                                            sx={{ mr: 1 }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            Delete
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                    <DialogTitle>
                        {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
                    </DialogTitle>
                    <form onSubmit={handleSubmit}>
                        <DialogContent>
                            <FormControl fullWidth sx={{ mb: 2 }}>
                                <InputLabel>Category</InputLabel>
                                <Select
                                    value={formData.categoryId}
                                    label="Category"
                                    onChange={(e) =>
                                        setFormData({ ...formData, categoryId: e.target.value })
                                    }
                                    required
                                >
                                    {categories.map((category) => (
                                        <MuiMenuItem key={category.id} value={category.id}>
                                            {category.name}
                                        </MuiMenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField
                                autoFocus
                                margin="dense"
                                label="Name"
                                type="text"
                                fullWidth
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                required
                            />
                            <TextField
                                margin="dense"
                                label="Description"
                                type="text"
                                fullWidth
                                multiline
                                rows={3}
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                required
                            />
                            <TextField
                                margin="dense"
                                label="Image URL"
                                type="text"
                                fullWidth
                                value={formData.imageUrl}
                                onChange={(e) =>
                                    setFormData({ ...formData, imageUrl: e.target.value })
                                }
                                required
                            />
                            <TextField
                                margin="dense"
                                label="Price"
                                type="number"
                                fullWidth
                                value={formData.price}
                                onChange={(e) =>
                                    setFormData({ ...formData, price: e.target.value })
                                }
                                required
                                inputProps={{ step: '0.01', min: '0' }}
                            />
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={formData.enabled}
                                        onChange={(e) =>
                                            setFormData({ ...formData, enabled: e.target.checked })
                                        }
                                    />
                                }
                                label="Enabled"
                            />
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose}>Cancel</Button>
                            <Button type="submit" variant="contained" color="primary">
                                {editingItem ? 'Update' : 'Create'}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>
            </Box>
        </Container>
    );
};

export default MenuItemsPage; 