const Producto = require('./Producto');
const Venta = require('./Venta');
const VentaItem = require('./VentaItem');

Venta.hasMany(VentaItem, {
  as: 'items',
  foreignKey: 'ventaId',
  sourceKey: 'id',
});

VentaItem.belongsTo(Venta, {
  as: 'venta',
  foreignKey: 'ventaId',
  targetKey: 'id',
});

Producto.hasMany(VentaItem, {
  as: 'ventasItem',
  foreignKey: 'productoId',
  sourceKey: 'id',
});

VentaItem.belongsTo(Producto, {
  as: 'producto',
  foreignKey: 'productoId',
  targetKey: 'id',
});

module.exports = {
  Producto,
  Venta,
  VentaItem,
};
