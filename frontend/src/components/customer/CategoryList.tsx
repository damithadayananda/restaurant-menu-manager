import React from 'react';
import { Grid, Card, CardMedia, CardContent, Typography } from '@mui/material';
import { Category } from '../../types';

interface CategoryListProps {
    categories: Category[];
    onSelectCategory: (categoryId: string) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({ categories, onSelectCategory }) => {
    return (
        <Grid container spacing={3} padding={2}>
            {categories.map((category) => (
                <Grid item xs={12} sm={6} md={4} key={category.id}>
                    <Card 
                        sx={{ 
                            cursor: 'pointer',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            '&:hover': {
                                transform: 'scale(1.02)',
                                transition: 'transform 0.2s ease-in-out'
                            }
                        }}
                        onClick={() => onSelectCategory(category.id)}
                    >
                        <CardMedia
                            component="img"
                            height="200"
                            image={category.imageUrl}
                            alt={category.name}
                        />
                        <CardContent>
                            <Typography gutterBottom variant="h5" component="div">
                                {category.name}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
};

export default CategoryList; 