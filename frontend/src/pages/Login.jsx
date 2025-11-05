import React, { useContext, useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Stack, Link, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { AuthContext } from '../auth/AuthContext';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/login', null, { method: 'POST', body: JSON.stringify(form) });
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      alert(err?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>Log in</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Access your SlotSwapper account</Typography>

        <form onSubmit={submit}>
          <Stack spacing={2}>
            <TextField label="Email" name="email" value={form.email} onChange={onChange} fullWidth />
            <TextField
              label="Password"
              name="password"
              type={showPwd ? 'text' : 'password'}
              value={form.password}
              onChange={onChange}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPwd(s => !s)}>
                      {showPwd ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Signing in…' : 'Log in'}
            </Button>
          </Stack>
        </form>

        <Typography sx={{ mt: 3 }}>
          Don’t have an account?{' '}
          <Link component={RouterLink} to="/signup" underline="hover">Sign up</Link>
        </Typography>
      </Paper>
    </Container>
  );
}
