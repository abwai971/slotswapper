import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Paper, Grid, TextField, Button, Stack, IconButton,
  Chip
} from '@mui/material';
import { Delete as DeleteIcon, SwapHoriz as SwapIcon, Work as BusyIcon } from '@mui/icons-material';
import { AuthContext } from '../auth/AuthContext';
import { apiFetch } from '../api';

export default function Dashboard() {
  const { token } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', startTime: '', endTime: '' });
  const [saving, setSaving] = useState(false);

  const sorted = useMemo(
    () => [...events].sort((a, b) => new Date(a.startTime) - new Date(b.startTime)),
    [events]
  );

  async function load() {
    const es = await apiFetch('/events/me', token);
    setEvents(es);
  }

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  async function createEvent(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/events', token, { method: 'POST', body: JSON.stringify(form) });
      setForm({ title: '', startTime: '', endTime: '' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(id, status) {
    await apiFetch(`/events/${id}`, token, { method: 'PUT', body: JSON.stringify({ status }) });
    await load();
  }

  async function remove(id) {
    await apiFetch(`/events/${id}`, token, { method: 'DELETE' });
    await load();
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>My Events</Typography>

      <Paper sx={{ p: 2, mb: 3 }} component="form" onSubmit={createEvent}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField label="Title" name="title" fullWidth value={form.title} onChange={handleChange} required />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label="Start"
              name="startTime"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.startTime}
              onChange={handleChange}
              required
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label="End"
              name="endTime"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.endTime}
              onChange={handleChange}
              required
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button type="submit" variant="contained" fullWidth disabled={saving} sx={{ height: '100%' }}>
              {saving ? 'Adding…' : 'Add'}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Stack spacing={2}>
        {sorted.length === 0 && (
          <Paper sx={{ p: 2, color: 'text.secondary' }}>No events yet. Create your first one above.</Paper>
        )}

        {sorted.map(e => (
          <Paper key={e.id} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 220 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{e.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(e.startTime).toLocaleString()} → {new Date(e.endTime).toLocaleString()}
              </Typography>
            </div>

            <Chip
              label={e.status}
              color={e.status === 'SWAPPABLE' ? 'success' : e.status === 'SWAP_PENDING' ? 'warning' : 'default'}
              variant="outlined"
            />

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              {e.status !== 'SWAPPABLE' && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<SwapIcon />}
                  onClick={() => setStatus(e.id, 'SWAPPABLE')}
                >
                  Make swappable
                </Button>
              )}
              {e.status !== 'BUSY' && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<BusyIcon />}
                  onClick={() => setStatus(e.id, 'BUSY')}
                >
                  Set busy
                </Button>
              )}
              <IconButton color="error" onClick={() => remove(e.id)}>
                <DeleteIcon />
              </IconButton>
            </div>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
