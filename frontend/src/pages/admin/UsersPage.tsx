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
    Switch,
    FormControlLabel,
    Button,
    Alert,
} from '@mui/material';
import { User } from '../../types';
import { getUsers, updateUserRole, updateUserStatus, approveUser, rejectUser } from '../../services/api';

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getUsers();
            setUsers(response.data);
        } catch (error) {
            console.error('Error loading users:', error);
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: User['role']) => {
        try {
            await updateUserRole(userId, newRole);
            setSuccess('User role updated successfully');
            loadUsers();
        } catch (error) {
            console.error('Error updating user role:', error);
            setError('Failed to update user role');
        }
    };

    const handleStatusChange = async (userId: string, isEnabled: boolean) => {
        try {
            await updateUserStatus(userId, isEnabled);
            setSuccess('User status updated successfully');
            loadUsers();
        } catch (error) {
            console.error('Error updating user status:', error);
            setError('Failed to update user status');
        }
    };

    const handleApprove = async (userId: string) => {
        try {
            await approveUser(userId);
            setSuccess('User approved successfully');
            loadUsers();
        } catch (error) {
            console.error('Error approving user:', error);
            setError('Failed to approve user');
        }
    };

    const handleReject = async (userId: string) => {
        try {
            await rejectUser(userId);
            setSuccess('User rejected successfully');
            loadUsers();
        } catch (error) {
            console.error('Error rejecting user:', error);
            setError('Failed to reject user');
        }
    };

    if (loading) {
        return (
            <Container maxWidth="lg">
                <Box sx={{ my: 4 }}>
                    <Typography>Loading users...</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{ my: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    User Management
                </Typography>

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

                <Grid container spacing={3}>
                    {users.map((user) => (
                        <Grid item xs={12} key={user.id}>
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Typography variant="h6">
                                            {user.username}
                                        </Typography>
                                        <Typography color="textSecondary">
                                            Created: {new Date(user.createdAt).toLocaleString()}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <FormControl sx={{ minWidth: 200 }}>
                                            <InputLabel>Role</InputLabel>
                                            <Select
                                                value={user.role}
                                                label="Role"
                                                onChange={(e) => handleRoleChange(user.id, e.target.value as User['role'])}
                                            >
                                                <MenuItem value="admin">Admin</MenuItem>
                                                <MenuItem value="user">User</MenuItem>
                                            </Select>
                                        </FormControl>

                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={user.isEnabled}
                                                    onChange={(e) => handleStatusChange(user.id, e.target.checked)}
                                                />
                                            }
                                            label="Enabled"
                                        />

                                        {!user.isApproved && (
                                            <Box>
                                                <Button
                                                    variant="contained"
                                                    color="success"
                                                    onClick={() => handleApprove(user.id)}
                                                    sx={{ mr: 1 }}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    onClick={() => handleReject(user.id)}
                                                >
                                                    Reject
                                                </Button>
                                            </Box>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>
        </Container>
    );
};

export default UsersPage; 