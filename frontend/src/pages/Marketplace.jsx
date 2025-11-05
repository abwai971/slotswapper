import React, { useContext, useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Button, Stack, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, RadioGroup, FormControlLabel, Radio, Divider, Alert
} from '@mui/material';
import { AuthContext } from '../auth/AuthContext';
import { apiFetch } from '../api';

export default function Marketplace() {
  const { token } = useContext(AuthContext);
  const [slots, setSlots] = useState([]);
  const [mySwappables, setMySwappables] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(null);
  const [selectedMySlot, setSelectedMySlot] = useState('');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const others = await apiFetch('/swappable-slots', token);
      const mine = await apiFetch('/events/me', token);
      setSlots(others);
      setMySwappables(mine.filter(e => e.status === 'SWAPPABLE'));
    } catch (e) {
      setErr(e?.error || 'Failed to load marketplace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const openDialog = (slot) => { setTarget(slot); setOpen(true); };
  const closeDialog = () => { setOpen(false); setTarget(null); setSelectedMySlot(''); };

  async function sendRequest() {
    setMsg(null); setErr(null);
    if (!selectedMySlot) { setErr('Please choose one of your swappable slots.'); return; }
    try {
      await apiFetch('/swap-request', token, {
        method: 'POST',
        body: JSON.stringify({ mySlotId: Number(selectedMySlot), theirSlotId: target.id })
      });
      setMsg('Swap request sent.');
      closeDialog();
      await load();
    } catch (e) {
      setErr(e?.error || 'Request failed.');
    }
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>Marketplace</Typography>

      {msg && <Alert severity="success" sx={{ mb: 2 }}>{msg}</Alert>}
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

      {loading ? (
        <Paper sx={{ p: 2 }}>Loading…</Paper>
      ) : slots.length === 0 ? (
        <Paper sx={{ p: 2, color: 'text.secondary' }}>No swappable slots available right now.</Paper>
      ) : (
        <Grid container spacing={2}>
          {slots.map(s => (
            <Grid key={s.id} item xs={12} sm={6} md={4}>
              <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
                    {s.title}
                  </Typography>
                  <Chip label="SWAPPABLE" color="success" variant="outlined" />
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {new Date(s.startTime).toLocaleString()} → {new Date(s.endTime).toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Owner: {s.User?.name || 'Unknown'}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Button variant="contained" onClick={() => openDialog(s)}>
                  Request swap
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={closeDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Offer one of your swappable slots</DialogTitle>
        <DialogContent dividers>
          {target && (
            <Paper variant="outlined" sx={{ p: 1.5, mb: 2, bgcolor: 'grey.50' }}>
              <Typography variant="caption" color="text.secondary">Target slot</Typography>
              <Typography variant="subtitle2">{target.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(target.startTime).toLocaleString()} → {new Date(target.endTime).toLocaleString()}
              </Typography>
            </Paper>
          )}

          {mySwappables.length === 0 ? (
            <Alert severity="info">You have no swappable slots. Mark one on your Dashboard first.</Alert>
          ) : (
            <RadioGroup value={selectedMySlot} onChange={(e) => setSelectedMySlot(e.target.value)}>
              <Stack spacing={1.2}>
                {mySwappables.map(m => (
                  <Paper key={m.id} variant="outlined" sx={{ p: 1, display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      value={String(m.id)}
                      control={<Radio />}
                      label={
                        <div>
                          <Typography variant="subtitle2">{m.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(m.startTime).toLocaleString()} → {new Date(m.endTime).toLocaleString()}
                          </Typography>
                        </div>
                      }
                    />
                  </Paper>
                ))}
              </Stack>
            </RadioGroup>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button onClick={sendRequest} variant="contained" disabled={mySwappables.length === 0}>
            Send request
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
