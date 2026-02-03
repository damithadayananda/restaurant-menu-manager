import React from 'react';
import { Grid, Card, CardMedia, CardContent, Typography, Button } from '@mui/material';
import { MenuItem } from '../../types';

interface MenuItemListProps {
    items: MenuItem[];
    onAddToCart: (item: MenuItem) => void;
}

const MenuItemList: React.FC<MenuItemListProps> = ({ items, onAddToCart }) => {
    return (
        <Grid container spacing={3}>
            {items.map((item) => (
                <Grid item xs={12} sm={6} md={4} key={item.id}>
                    <Card>
                        <CardMedia
                            component="img"
                            height="200"
                            image={item.imageUrl}
                            alt={item.name}
                        />
                        <CardContent sx={{ flexGrow: 1 }}>
                            <Typography gutterBottom variant="h5" component="div">
                                {item.name}
                            </Typography>
                            <Typography variant="h6" color="primary">
                                ${item.price.toFixed(2)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {item.description}
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => onAddToCart(item)}
                                sx={{ mt: 2 }}
                            >
                                Add to Cart
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
};

export default MenuItemList; 