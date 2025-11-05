const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './db.sqlite',
  logging: false
});

const User = require('./user')(sequelize);
const Event = require('./event')(sequelize);
const SwapRequest = require('./swapRequest')(sequelize);

// Associations
User.hasMany(Event, { foreignKey: 'userId', onDelete: 'CASCADE', hooks: true });
Event.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(SwapRequest, { foreignKey: 'requesterId', as: 'Outgoing', onDelete: 'CASCADE', hooks: true });
User.hasMany(SwapRequest, { foreignKey: 'responderId', as: 'Incoming', onDelete: 'CASCADE', hooks: true });

SwapRequest.belongsTo(User, { foreignKey: 'requesterId', as: 'requester', onDelete: 'CASCADE' });
SwapRequest.belongsTo(User, { foreignKey: 'responderId', as: 'responder', onDelete: 'CASCADE' });
SwapRequest.belongsTo(Event, { foreignKey: 'mySlotId', as: 'mySlot', onDelete: 'CASCADE' });
SwapRequest.belongsTo(Event, { foreignKey: 'theirSlotId', as: 'theirSlot', onDelete: 'CASCADE' });


module.exports = { sequelize, User, Event, SwapRequest };
