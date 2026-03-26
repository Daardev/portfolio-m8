const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/sequelize');

const VentaItem = sequelize.define(
  'VentaItem',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    ventaId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'venta_id',
    },
    productoId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'producto_id',
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    precioUnitario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'precio_unitario',
    },
    cantidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subtotal: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'venta_items',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
  }
);

module.exports = VentaItem;
