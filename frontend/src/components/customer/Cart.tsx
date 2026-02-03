import React, { useState } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Button,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Divider,
    TextField,
} from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { MenuItem } from '../../types';

interface CartProps {
    items: { item: MenuItem; quantity: number }[];
    onUpdateQuantity: (itemId: string, quantity: number) => void;
    onRemoveItem: (itemId: string) => void;
    onClose: () => void;
    onPlaceOrder: (tableNumber: string) => Promise<void>;
}

const Cart: React.FC<CartProps> = ({ items, onUpdateQuantity, onRemoveItem, onClose, onPlaceOrder }) => {
    const [tableNumber, setTableNumber] = useState('');

    const total = items.reduce((sum, item) => sum + item.item.price * item.quantity, 0);

    const handlePlaceOrder = async () => {
        if (!tableNumber.trim()) {
            alert('Please enter a table number');
            return;
        }
        try {
            await onPlaceOrder(tableNumber);
        } catch (error) {
            console.error('Error placing order:', error);
        }
    };

    return (
        <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
                Your Cart
            </Typography>
            <List sx={{ flex: 1, overflow: 'auto' }}>
                {items.map(({ item, quantity }) => (
                    <React.Fragment key={item.id}>
                        <ListItem>
                            <ListItemText
                                primary={item.name}
                                secondary={`$${item.price.toFixed(2)}`}
                            />
                            <ListItemSecondaryAction>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <IconButton
                                        size="small"
                                        onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                                    >
                                        <RemoveIcon />
                                    </IconButton>
                                    <Typography sx={{ mx: 1 }}>{quantity}</Typography>
                                    <IconButton
                                        size="small"
                                        onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                                    >
                                        <AddIcon />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => onRemoveItem(item.id)}
                                        sx={{ ml: 1 }}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </Box>
                            </ListItemSecondaryAction>
                        </ListItem>
                        <Divider />
                    </React.Fragment>
                ))}
            </List>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper' }}>
                <Typography variant="h6" gutterBottom>
                    Total: ${total.toFixed(2)}
                </Typography>
                <TextField
                    fullWidth
                    label="Table Number"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    margin="normal"
                    required
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={handlePlaceOrder}
                    disabled={items.length === 0}
                    sx={{ mt: 2 }}
                >
                    Place Order
                </Button>
            </Box>
        </Box>
    );
};

export default Cart; 