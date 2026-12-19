import sequelize from "../config/db.js";
import { Brand, Car } from "../models/index.js";

// READ all — each brand comes with carCount
export const getAllBrands = async (request, response) => {
  try {
    const brands = await Brand.findAll({
      attributes: {
        include: [[sequelize.fn("COUNT", sequelize.col("Cars.id")), "carCount"]],
      },
      include: [{ model: Car, attributes: [] }],
      group: ["Brand.id"],
      order: [["name", "ASC"]],
    });
    return response.status(200).json(brands);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// READ one — with its cars
export const getBrandById = async (request, response) => {
  try {
    const brand = await Brand.findByPk(request.params.id, { include: Car });
    if (!brand) {
      return response.status(404).json({ message: "Brand not found" });
    }
    return response.status(200).json(brand);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// CREATE
export const createBrand = async (request, response) => {
  try {
    const name = request.body.name?.trim();
    if (!name) {
      return response.status(400).json({ message: "Name is required" });
    }
    const brand = await Brand.create({ name, country: request.body.country?.trim() || null });
    return response.status(201).json(brand);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// UPDATE
export const updateBrand = async (request, response) => {
  try {
    const brand = await Brand.findByPk(request.params.id);
    if (!brand) {
      return response.status(404).json({ message: "Brand not found" });
    }
    const name = request.body.name?.trim();
    if (!name) {
      return response.status(400).json({ message: "Name is required" });
    }
    await brand.update({ name, country: request.body.country?.trim() || null });
    return response.status(200).json(brand);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};

// DELETE — the brand's cars are kept, without a brand
export const deleteBrand = async (request, response) => {
  try {
    const brand = await Brand.findByPk(request.params.id);
    if (!brand) {
      return response.status(404).json({ message: "Brand not found" });
    }
    await Car.update({ brandId: null }, { where: { brandId: brand.id } });
    await brand.destroy();
    return response.status(200).json({ message: "Brand deleted successfully" });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};
