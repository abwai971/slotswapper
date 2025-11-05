const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Event = sequelize.define('Event', {
    title: { type: DataTypes.STRING, allowNull:false },
    startTime: { type: DataTypes.DATE, allowNull:false },
    endTime: { type: DataTypes.DATE, allowNull:false },
    status: { type: DataTypes.ENUM('BUSY','SWAPPABLE','SWAP_PENDING'), defaultValue: 'BUSY' }
  });
  return Event;
};
