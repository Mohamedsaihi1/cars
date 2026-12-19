import Brand from "./Brand.js";
import Car from "./Car.js";
import Contact from "./Contact.js";

// A brand has many cars. A car belongs to one brand.
// The link is brandId on the car. It may be empty, so a car can exist before it has a brand.
Brand.hasMany(Car, {
  foreignKey: { name: "brandId", allowNull: true },
});
Car.belongsTo(Brand, {
  foreignKey: { name: "brandId", allowNull: true },
});

export { Brand, Car, Contact };
