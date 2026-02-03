import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Grid,
    Paper,
    IconButton,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { getCustomerPageSettings, updateCustomerPageSettings } from '../../services/api';

interface OpeningHour {
    day: string;
    openTime: string;
    closeTime: string;
    isClosed: boolean;
}

interface ContactInfo {
    phone: string;
    email: string;
    address: string;
    location: string;
}

interface SocialLinks {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
}

interface CustomerPageSettings {
    heroText: string;
    logoUrl: string;
    restaurantName: string;
    openingHours: OpeningHour[];
    contactInfo: ContactInfo;
    socialLinks: SocialLinks;
    updatedAt: string;
}

const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<CustomerPageSettings>({
        heroText: '',
        logoUrl: '',
        restaurantName: '',
        openingHours: [],
        contactInfo: {
            phone: '',
            email: '',
            address: '',
            location: '',
        },
        socialLinks: {
            facebook: '',
            instagram: '',
            twitter: '',
            linkedin: '',
        },
        updatedAt: new Date().toISOString(),
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const response = await getCustomerPageSettings();
            setSettings(response.data);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const handleSave = async () => {
        try {
            await updateCustomerPageSettings(settings);
            alert('Settings saved successfully!');
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Failed to save settings');
        }
    };

    const handleOpeningHourChange = (index: number, field: keyof OpeningHour, value: string | boolean) => {
        const newOpeningHours = [...settings.openingHours];
        newOpeningHours[index] = { ...newOpeningHours[index], [field]: value };
        setSettings({ ...settings, openingHours: newOpeningHours });
    };

    const addOpeningHour = () => {
        setSettings({
            ...settings,
            openingHours: [
                ...settings.openingHours,
                { day: '', openTime: '09:00', closeTime: '17:00', isClosed: false },
            ],
        });
    };

    const removeOpeningHour = (index: number) => {
        const newOpeningHours = settings.openingHours.filter((_, i) => i !== index);
        setSettings({ ...settings, openingHours: newOpeningHours });
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Customer Page Settings
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Restaurant Name"
                            value={settings.restaurantName}
                            onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Hero Text"
                            value={settings.heroText}
                            onChange={(e) => setSettings({ ...settings, heroText: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Logo URL"
                            value={settings.logoUrl}
                            onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                        />
                    </Grid>
                </Grid>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    Opening Hours
                </Typography>
                <List>
                    {settings.openingHours.map((hour, index) => (
                        <ListItem key={index}>
                            <Grid container spacing={2}>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth
                                        label="Day"
                                        value={hour.day}
                                        onChange={(e) => handleOpeningHourChange(index, 'day', e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth
                                        type="time"
                                        label="Open Time"
                                        value={hour.openTime}
                                        onChange={(e) => handleOpeningHourChange(index, 'openTime', e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth
                                        type="time"
                                        label="Close Time"
                                        value={hour.closeTime}
                                        onChange={(e) => handleOpeningHourChange(index, 'closeTime', e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={2}>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        onClick={() => removeOpeningHour(index)}
                                        startIcon={<DeleteIcon />}
                                    >
                                        Remove
                                    </Button>
                                </Grid>
                            </Grid>
                        </ListItem>
                    ))}
                </List>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addOpeningHour}
                    sx={{ mt: 2 }}
                >
                    Add Opening Hour
                </Button>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    Contact Information
                </Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Phone"
                            value={settings.contactInfo.phone}
                            onChange={(e) => setSettings({
                                ...settings,
                                contactInfo: { ...settings.contactInfo, phone: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Email"
                            value={settings.contactInfo.email}
                            onChange={(e) => setSettings({
                                ...settings,
                                contactInfo: { ...settings.contactInfo, email: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Address"
                            value={settings.contactInfo.address}
                            onChange={(e) => setSettings({
                                ...settings,
                                contactInfo: { ...settings.contactInfo, address: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Location URL"
                            value={settings.contactInfo.location}
                            onChange={(e) => setSettings({
                                ...settings,
                                contactInfo: { ...settings.contactInfo, location: e.target.value },
                            })}
                        />
                    </Grid>
                </Grid>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    Social Links
                </Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Facebook"
                            value={settings.socialLinks.facebook}
                            onChange={(e) => setSettings({
                                ...settings,
                                socialLinks: { ...settings.socialLinks, facebook: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Instagram"
                            value={settings.socialLinks.instagram}
                            onChange={(e) => setSettings({
                                ...settings,
                                socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Twitter"
                            value={settings.socialLinks.twitter}
                            onChange={(e) => setSettings({
                                ...settings,
                                socialLinks: { ...settings.socialLinks, twitter: e.target.value },
                            })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="LinkedIn"
                            value={settings.socialLinks.linkedin}
                            onChange={(e) => setSettings({
                                ...settings,
                                socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                            })}
                        />
                    </Grid>
                </Grid>
            </Paper>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSave}
                    size="large"
                >
                    Save Settings
                </Button>
            </Box>
        </Container>
    );
};

export default SettingsPage; 