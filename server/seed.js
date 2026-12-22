import bcrypt from "bcrypt";
import { Brand, Car, User } from "./models/index.js";

const brands = [
  { name: "Volkswagen", country: "Allemagne" },
  { name: "Mercedes-Benz", country: "Allemagne" },
  { name: "BMW", country: "Allemagne" },
  { name: "Audi", country: "Allemagne" },
  { name: "Toyota", country: "Japon" },
  { name: "Peugeot", country: "France" },
  { name: "Kia", country: "Corée du Sud" },
];

const cars = [
  {
    brand: "BMW", model: "X5", year: 2023, price: 320000, color: "Blanc", fuel: "Hybride",
    transmission: "Automatique", mileage: 12000,
    description: "SUV premium hybride rechargeable, intérieur cuir, toit panoramique, aides à la conduite complètes. Entretien suivi chez le concessionnaire.",
  },
  {
    brand: "Mercedes-Benz", model: "C-Class", year: 2021, price: 185000, color: "Noir", fuel: "Diesel",
    transmission: "Automatique", mileage: 48000,
    description: "Berline élégante et confortable, écran MBUX, sièges chauffants, caméra de recul. Première main, carnet d'entretien complet.",
  },
  {
    brand: "Volkswagen", model: "Golf", year: 2022, price: 98000, color: "Gris", fuel: "Essence",
    transmission: "Manuelle", mileage: 35000,
    description: "La compacte de référence : sobre, fiable et agréable à conduire. Apple CarPlay, régulateur adaptatif, jantes alliage.",
  },
  {
    brand: "Audi", model: "A3", year: 2020, price: 89000, color: "Bleu", fuel: "Essence",
    transmission: "Automatique", mileage: 60000,
    description: "Sportback au design affûté, Virtual Cockpit, phares LED. Idéale pour la ville comme pour la route.",
  },
  {
    brand: "Toyota", model: "Corolla", year: 2022, price: 82000, color: "Blanc", fuel: "Hybride",
    transmission: "Automatique", mileage: 25000,
    description: "Hybride très économique (moins de 5 L/100 km), fiabilité légendaire, garantie constructeur encore valable.",
  },
  {
    brand: "Peugeot", model: "208", year: 2023, price: 62000, color: "Rouge", fuel: "Essence",
    transmission: "Manuelle", mileage: 8000,
    description: "Citadine moderne et pétillante, i-Cockpit 3D, quasi neuve. Parfaite comme première voiture.",
  },
  {
    brand: "Kia", model: "Sportage", year: 2022, price: 115000, color: "Gris", fuel: "Diesel",
    transmission: "Automatique", mileage: 30000,
    description: "SUV familial spacieux, grand coffre, double écran incurvé, garantie 7 ans.",
  },
];

// Fills an empty database with demo brands and cars. Does nothing if cars already exist.
export const seedIfEmpty = async () => {
  if ((await Car.count()) > 0) return;

  const byName = {};
  for (const data of brands) {
    const [brand] = await Brand.findOrCreate({ where: { name: data.name }, defaults: data });
    byName[brand.name] = brand.id;
  }
  for (const { brand, ...car } of cars) {
    await Car.create({ ...car, brandId: byName[brand] });
  }
  console.log(`Seeded ${brands.length} brands and ${cars.length} cars.`);
};

// Demo accounts. Same password for all three, for testing only.
export const DEMO_PASSWORD = "password123";
const demoUsers = [
  { name: "Sami", email: "sami@garage.tn", role: "admin" },
  { name: "Amira", email: "amira@garage.tn" },
  { name: "Youssef", email: "youssef@garage.tn" },
];

// Creates the 3 demo users when there are no users yet,
// and shares the cars that have no owner between them (car 1 → Sami, car 2 → Amira, …).
export const seedUsersIfEmpty = async () => {
  if ((await User.count()) > 0) return;

  const hash = await bcrypt.hash(DEMO_PASSWORD, Number(process.env.BCRYPT_SALT_ROUNDS) || 10);
  const users = [];
  for (const data of demoUsers) {
    users.push(await User.create({ ...data, password: hash }));
  }

  const orphans = await Car.findAll({ where: { userId: null }, order: [["id", "ASC"]] });
  for (const [index, car] of orphans.entries()) {
    await car.update({ userId: users[index % users.length].id });
  }
  console.log(`Seeded ${users.length} demo users and gave them ${orphans.length} cars.`);
};
