const express = require('express');
const { sequelize, Event, SwapRequest, User } = require('../models');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');
const router = express.Router();

/* Marketplace */
router.get('/swappable-slots', auth, async (req, res) => {
  const slots = await Event.findAll({
    where: { status: 'SWAPPABLE', userId: { [Op.ne]: req.user.id } },
    include: [{ model: User, attributes: ['id','name','email'] }]
  });
  res.json(slots);
});

/* Create swap request */
router.post('/swap-request', auth, async (req, res) => {
  const { mySlotId, theirSlotId } = req.body || {};
  if (!mySlotId || !theirSlotId) return res.status(400).json({ error: 'mySlotId and theirSlotId required' });

  const t = await sequelize.transaction();
  try {
    const my = await Event.findByPk(mySlotId, { transaction: t, lock: t.LOCK.UPDATE });
    const their = await Event.findByPk(theirSlotId, { transaction: t, lock: t.LOCK.UPDATE });

    if (!my || !their) { await t.rollback(); return res.status(404).json({ error: 'Slot(s) not found' }); }
    if (my.userId !== req.user.id) { await t.rollback(); return res.status(403).json({ error: 'Not owner of mySlot' }); }
    if (my.status !== 'SWAPPABLE' || their.status !== 'SWAPPABLE') {
      await t.rollback(); return res.status(400).json({ error: 'Both slots must be SWAPPABLE' });
    }

    const sr = await SwapRequest.create({
      requesterId: req.user.id,
      responderId: their.userId,
      mySlotId: my.id,
      theirSlotId: their.id,
      status: 'PENDING'
    }, { transaction: t });

    await my.update({ status: 'SWAP_PENDING' }, { transaction: t });
    await their.update({ status: 'SWAP_PENDING' }, { transaction: t });

    await t.commit();
    res.json(sr);
  } catch (e) {
    await t.rollback();
    res.status(500).json({ error: 'Server error' });
  }
});

/* Respond to swap */
router.post('/swap-response/:requestId', auth, async (req, res) => {
  const { accept } = req.body || {};
  const sr = await SwapRequest.findByPk(req.params.requestId);
  if (!sr) return res.status(404).json({ error: 'Request not found' });
  if (sr.responderId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (sr.status !== 'PENDING') return res.status(400).json({ error: 'Request not pending' });

  const t = await sequelize.transaction();
  try {
    const my = await Event.findByPk(sr.mySlotId, { transaction: t, lock: t.LOCK.UPDATE });
    const their = await Event.findByPk(sr.theirSlotId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!my || !their) { await t.rollback(); return res.status(404).json({ error: 'Slots not found' }); }

    if (!accept) {
      await sr.update({ status: 'REJECTED' }, { transaction: t });
      await my.update({ status: 'SWAPPABLE' }, { transaction: t });
      await their.update({ status: 'SWAPPABLE' }, { transaction: t });
      await t.commit();
      return res.json({ success: true, status: 'REJECTED' });
    }

    // accept -> swap owners and set BUSY
    await my.update({ userId: sr.responderId, status: 'BUSY' }, { transaction: t });
    await their.update({ userId: sr.requesterId, status: 'BUSY' }, { transaction: t });
    await sr.update({ status: 'ACCEPTED' }, { transaction: t });

    await t.commit();
    res.json({ success: true, status: 'ACCEPTED' });
  } catch (e) {
    await t.rollback();
    res.status(500).json({ error: 'Server error' });
  }
});

/* View my requests (incoming/outgoing) */
router.get('/requests/me', auth, async (req, res) => {
  const incoming = await SwapRequest.findAll({
    where: { responderId: req.user.id },
    include: [
      { model: User, as: 'requester', attributes: ['id','name','email'] },
      { model: Event, as: 'mySlot' },
      { model: Event, as: 'theirSlot' }
    ],
    order: [['createdAt','DESC']]
  });
  const outgoing = await SwapRequest.findAll({
    where: { requesterId: req.user.id },
    include: [
      { model: User, as: 'responder', attributes: ['id','name','email'] },
      { model: Event, as: 'mySlot' },
      { model: Event, as: 'theirSlot' }
    ],
    order: [['createdAt','DESC']]
  });
  res.json({ incoming, outgoing });
});

module.exports = router;
