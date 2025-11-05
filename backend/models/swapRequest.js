const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SwapRequest = sequelize.define('SwapRequest', {
    status: { type: DataTypes.ENUM('PENDING','ACCEPTED','REJECTED'), defaultValue: 'PENDING' }
  });
  return SwapRequest;
};
