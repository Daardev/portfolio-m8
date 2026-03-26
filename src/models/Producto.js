const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/sequelize');

const Producto = sequelize.define(
  'Producto',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    precio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    img: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    galeria: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    descripcionLarga: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
      field: 'descripcion_larga',
    },
  },
  {
    tableName: 'productos',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
  }
);

module.exports = Producto;
