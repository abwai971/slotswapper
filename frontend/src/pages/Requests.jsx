import React, { useContext, useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Stack, Button, Chip, Divider, Alert
} from '@mui/material';
import { AuthContext } from '../auth/AuthContext';
import { apiFetch } from '../api';

function RequestCard({ r, incoming, onRespond }) {
  const who = incoming ? r.requester?.name : r.responder?.name;
  const statusColor =
    r.status === 'PENDING' ? 'warning' :
    r.status === 'ACCEPTED' ? 'success' :
    'error';

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={1}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle2">
            {incoming ? 'From' : 'To'}: <b>{who ?? '—'}</b>
          </Typography>
          <Chip label={r.status} color={statusColor} variant="outlined" />
        </Stack>

        <div>
          <Typography variant="caption" color="text.secondary">They offer:</Typography>
          <Typography variant="body2">{r.mySlot?.title || '—'}</Typography>
          {r.mySlot?.startTime && (
            <Typography variant="caption" color="text.secondary">
              {new Date(r.mySlot.startTime).toLocaleString()}
            </Typography>
          )}
        </div>

        <div>
          <Typography variant="caption" color="text.secondary">They want:</Typography>
          <Typography variant="body2">{r.theirSlot?.title || '—'}</Typography>
          {r.theirSlot?.startTime && (
            <Typography variant="caption" color="text.secondary">
              {new Date(r.theirSlot.startTime).toLocaleString()}
            </Typography>
          )}
        </div>

        {incoming && r.status === 'PENDING' && (
          <>
            <Divider sx={{ my: 1 }} />
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button size="small" variant="contained" color="success" onClick={() => onRespond(r.id, true)}>
                Accept
              </Button>
              <Button size="small" variant="outlined" color="error" onClick={() => onRespond(r.id, false)}>
                Reject
              </Button>
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
}

export default function Requests() {
  const { token } = useContext(AuthContext);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  async function load() {
    setLoading(true);
    setMsg(null); setErr(null);
    try {
      const data = await apiFetch('/requests/me', token);
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    } catch (e) {
      setErr(e?.error || 'Failed to load requests.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function respond(id, accept) {
    setMsg(null); setErr(null);
    try {
      await apiFetch(`/swap-response/${id}`, token, { method: 'POST', body: JSON.stringify({ accept }) });
      setMsg(accept ? 'Request accepted.' : 'Request rejected.');
      await load();
    } catch (e) {
      setErr(e?.error || 'Action failed.');
    }
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>Requests</Typography>

      {msg && <Alert severity="success" sx={{ mb: 2 }}>{msg}</Alert>}
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

      {loading ? (
        <Paper sx={{ p: 2 }}>Loading…</Paper>
      ) : (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>Incoming</Typography>
            <Stack spacing={2}>
              {incoming.length === 0
                ? <Paper sx={{ p: 2, color: 'text.secondary' }}>No incoming requests.</Paper>
                : incoming.map(r => (
                    <RequestCard key={r.id} r={r} incoming onRespond={respond} />
                  ))}
            </Stack>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>Outgoing</Typography>
            <Stack spacing={2}>
              {outgoing.length === 0
                ? <Paper sx={{ p: 2, color: 'text.secondary' }}>No outgoing requests.</Paper>
                : outgoing.map(r => (
                    <RequestCard key={r.id} r={r} incoming={false} onRespond={respond} />
                  ))}
            </Stack>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
