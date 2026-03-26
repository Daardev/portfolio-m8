const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/sequelize');

const Venta = sequelize.define(
  'Venta',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    fecha: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    subtotal: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    iva: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    total: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'ventas',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
  }
);

module.exports = Venta;
