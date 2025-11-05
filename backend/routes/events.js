const express = require('express');
const { Event } = require('../models');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/events', auth, async (req, res) => {
  const { title, startTime, endTime, status } = req.body || {};
  if (!title || !startTime || !endTime) return res.status(400).json({ error: 'title,startTime,endTime required' });
  const e = await Event.create({ title, startTime, endTime, status: status || 'BUSY', userId: req.user.id });
  res.json(e);
});

router.get('/events/me', auth, async (req, res) => {
  const events = await Event.findAll({ where: { userId: req.user.id }, order: [['startTime','ASC']] });
  res.json(events);
});

router.put('/events/:id', auth, async (req, res) => {
  const ev = await Event.findByPk(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Not found' });
  if (ev.userId !== req.user.id) return res.status(403).json({ error: 'Not owner' });
  const updated = await ev.update(req.body);
  res.json(updated);
});

router.delete('/events/:id', auth, async (req, res) => {
  const ev = await Event.findByPk(req.params.id);
  if (!ev) return res.status(404).json({ error: 'Not found' });
  if (ev.userId !== req.user.id) return res.status(403).json({ error: 'Not owner' });
  await ev.destroy();
  res.json({ success: true });
});

module.exports = router;
