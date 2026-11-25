import { Schema, model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { InternalServerError } from "../../errors/errors.js";

class ProductDao {
  #productModel;

  constructor(productModel) {
    this.#productModel = productModel;
  }

  async getProducts(limit, page, sort, query) {
    try {
      let searchCriteria = {};
      if (query) {
        const filters = query.split(",");
        filters.forEach((filter) => {
          const [key, value] = filter.split(":");
          searchCriteria[key] = value;
        });
      }
      const paginationOptions = {
        limit: limit ?? 10,
        page: page ?? 1,
        sort: { price: sort ?? "asc" },
        lean: true,
      };
      const res = await productModel.paginate(
        searchCriteria,
        paginationOptions
      );
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  async getProductById(pid) {
    try {
      const res = await productModel.findById(pid).lean();
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  async postProduct(data) {
    try {
      const res = await productModel.create({
        title: data.title,
        description: data.description,
        code: data.code,
        price: data.price,
        status: data.status,
        stock: data.stock,
        category: data.category,
        thumbnails: data.thumbnails,
      });
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  async putProduct(pid, data) {
    try {
      const res = await productModel
        .findByIdAndUpdate(pid, data, { new: true, runValidators: true })
        .lean();
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  // Atomically takes `quantity` units out of stock. Returns null when there
  // isn't enough stock, so two concurrent purchases can't oversell.
  async decrementStock(pid, quantity) {
    try {
      const res = await productModel
        .findOneAndUpdate(
          { _id: pid, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { new: true }
        )
        .lean();
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  async incrementStock(pid, quantity) {
    try {
      const res = await productModel
        .findByIdAndUpdate(pid, { $inc: { stock: quantity } }, { new: true })
        .lean();
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }

  async deleteProductById(pid) {
    try {
      const res = await productModel.findByIdAndDelete(pid).lean();
      return res;
    } catch (err) {
      throw new InternalServerError(err.message);
    }
  }
}

const productsCollection = "products";

const productSchema = new Schema(
  {
    title: String,
    description: String,
    code: String,
    price: {
      type: Number,
      min: 0,
    },
    status: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      min: 0,
    },
    category: String,
    thumbnails: {
      type: Array,
      default: [],
    },
  },
  {
    versionKey: false,
  }
);

productSchema.plugin(mongoosePaginate);
export const productModel = model(productsCollection, productSchema);

export const mongoProductDao = new ProductDao(productModel);
