import { Op } from "sequelize";
import { Brand, Car } from "../models/index.js";

// Keeps only known fields and turns empty values into null.
const clean = (body) => {
  const pick = (value) => (value === "" || value === undefined ? null : value);
  return {
    model: typeof body.model === "string" ? body.model.trim() : body.model,
    year: pick(body.year),
    price: pick(body.price),
    color: pick(body.color),
    fuel: pick(body.fuel),
    transmission: pick(body.transmission),
    mileage: pick(body.mileage),
    description: pick(body.description),
    imageUrl: pick(body.imageUrl),
    brandId: pick(body.brandId),
  };
};

const SORTS = {
  newest: [["createdAt", "DESC"]],
  price_asc: [["price", "ASC"]],
  price_desc: [["price", "DESC"]],
  year_desc: [["year", "DESC"]],
};

// READ all — supports ?search=golf&brandId=2&sort=price_asc&limit=3
export const getAllCars = async (request, response) => {
  try {
    const { search, brandId, sort, limit } = request.query;
    const where = {};
    if (brandId) where.brandId = brandId;
    if (search) {
      where[Op.or] = [
        { model: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { "$Brand.name$": { [Op.like]: `%${search}%` } },
      ];
    }
    const cars = await Car.findAll({
      where,
      include: Brand,
      order: SORTS[sort] || SORTS.newest,
      ...(limit && { limit: Number(limit), subQuery: false }),
    });
    return response.status(200).json(cars);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// READ one
export const getCarById = async (request, response) => {
  try {
    const car = await Car.findByPk(request.params.id, { include: Brand });
    if (!car) {
      return response.status(404).json({ message: "Car not found" });
    }
    return response.status(200).json(car);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// CREATE
export const createCar = async (request, response) => {
  try {
    const data = clean(request.body);
    if (!data.model) {
      return response.status(400).json({ message: "Model is required" });
    }
    const car = await Car.create(data);
    const created = await Car.findByPk(car.id, { include: Brand });
    return response.status(201).json(created);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// UPDATE
export const updateCar = async (request, response) => {
  try {
    const car = await Car.findByPk(request.params.id);
    if (!car) {
      return response.status(404).json({ message: "Car not found" });
    }
    const data = clean(request.body);
    if (!data.model) {
      return response.status(400).json({ message: "Model is required" });
    }
    await car.update(data);
    const updated = await Car.findByPk(car.id, { include: Brand });
    return response.status(200).json(updated);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// DELETE
export const deleteCar = async (request, response) => {
  try {
    const car = await Car.findByPk(request.params.id);
    if (!car) {
      return response.status(404).json({ message: "Car not found" });
    }
    await car.destroy();
    return response.status(200).json({ message: "Car deleted successfully" });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};
