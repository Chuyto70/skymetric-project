/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { login } from '@/lib/auth.actions';

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState('exporter');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const response = await fetch('https://api-skymetrics.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Credenciales incorrectas');
      }

      // 2. Si la API responde OK, llama al Server Action con el token
      const result = await login({ token: data.access_token });
      
      if (result?.error) {
        setError(Array.isArray(result.error) ? result.error.join(', ') : 'Error del servidor');
      }
      // La redirección se maneja dentro del Server Action
    } catch (err : any) {
      setError(err.message);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 400,
        p: { xs: 3, sm: 4 }, // Padding responsivo
        backgroundColor: 'background.paper',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
      }}
    >
      <Stack component="form" onSubmit={handleSubmit} spacing={2.5} alignItems="center">
        {/* Header con Logo y Título */}
        <Box  sx={{ mb: 2, display: 'flex', alignItems: 'center',justifyContent: 'center', gap: 1.5 }}>
          <Avatar variant='rounded' sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: '1.25rem', fontWeight: 700, borderRadius: '12px', boxShadow: "0 4px 15px rgba(30, 64, 175, 0.3)" }}>
            S
          </Avatar>
          <Typography variant="h5" component="h1" fontWeight="bold" color="primary">
            Skymetrics
          </Typography>
        </Box>

        <Typography variant="h5" color="primary.dark" fontWeight={600}>
          Welcome Back
        </Typography>

        {/* Alerta de Error */}
        {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}

        {/* Campos del Formulario */}
        <TextField name="email" label="Email Address" variant="outlined" required fullWidth />
        <TextField name="password" label="Password" type="password" variant="outlined" required fullWidth />

        {/* Selector de Rol */}
        <FormControl fullWidth required>
          <InputLabel id="role-select-label">Role</InputLabel>
          <Select
            labelId="role-select-label"
            id="role-select"
            value={role}
            label="Role"
            onChange={(e) => setRole(e.target.value)}
          >
            <MenuItem value="exporter">Exporter</MenuItem>
            <MenuItem value="forwarder">Forwarder</MenuItem>
          </Select>
        </FormControl>

        {/* Botón de Sign In */}
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', borderRadius: '8px' }}
        >
          Sign In
        </Button>

        {/* Texto de credenciales demo */}
        <Typography variant="body2" color="text.secondary" align="center" sx={{ pt: 1 }}>
          Demo credentials: any email/password combination
        </Typography>
      </Stack>
    </Box>
  );
}
