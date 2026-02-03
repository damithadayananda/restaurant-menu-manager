import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from '@mui/material';
import { Order } from '../../types';
import { getOrders, updateOrderStatus } from '../../services/api';

const OrdersPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getOrders();
            setOrders(response.data);
        } catch (error) {
            console.error('Error loading orders:', error);
            setError('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            loadOrders(); // Reload all orders after status update
        } catch (error) {
            console.error('Error updating order status:', error);
            alert('Failed to update order status');
        }
    };

    const calculateTotal = (items: Order['items']) => {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    if (loading) {
        return (
            <Container maxWidth="lg">
                <Box sx={{ my: 4 }}>
                    <Typography>Loading orders...</Typography>
                </Box>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg">
                <Box sx={{ my: 4 }}>
                    <Typography color="error">{error}</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{ my: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Orders
                </Typography>

                <Grid container spacing={3}>
                    {orders.length === 0 ? (
                        <Grid item xs={12}>
                            <Typography>No orders found</Typography>
                        </Grid>
                    ) : (
                        orders.map((order) => (
                            <Grid item xs={12} key={order.id}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                            <Typography variant="h6">
                                                Order #{order.id}
                                            </Typography>
                                            <Typography color="textSecondary">
                                                {new Date(order.createdAt).toLocaleString()}
                                            </Typography>
                                        </Box>

                                        <Typography variant="subtitle1" gutterBottom>
                                            Table: {order.tableNumber}
                                        </Typography>

                                        <Typography variant="subtitle1" gutterBottom>
                                            Items:
                                        </Typography>
                                        {order.items.map((item, index) => (
                                            <Box key={index} sx={{ ml: 2, mb: 1 }}>
                                                <Typography>
                                                    {item.name} (ID: {item.itemId}) x {item.quantity} - ${(item.price * item.quantity).toFixed(2)}
                                                </Typography>
                                            </Box>
                                        ))}

                                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="h6">
                                                Total: ${calculateTotal(order.items).toFixed(2)}
                                            </Typography>
                                            <FormControl sx={{ minWidth: 200 }}>
                                                <InputLabel>Status</InputLabel>
                                                <Select
                                                    value={order.status}
                                                    label="Status"
                                                    onChange={(e) => handleStatusChange(order.id, e.target.value as Order['status'])}
                                                >
                                                    <MenuItem value="pending">Pending</MenuItem>
                                                    <MenuItem value="processing">Processing</MenuItem>
                                                    <MenuItem value="ready">Ready</MenuItem>
                                                    <MenuItem value="completed">Completed</MenuItem>
                                                    <MenuItem value="cancelled">Cancelled</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))
                    )}
                </Grid>
            </Box>
        </Container>
    );
};

export default OrdersPage; 