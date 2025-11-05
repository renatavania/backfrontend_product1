import {
  selectAll,
  select,
  insert,
  countData,
  update,
  deleteData,
} from "../models/product.js";
import commonHelper from "../helper/common.js";
import { v2 as cloudinary } from "cloudinary";

// ✅ Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

const productController = {
  // ✅ Get All Products
  getAllProducts: async (req, res) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 5;
      const offset = (page - 1) * limit;
      const sortby = req.query.sortby || "id";
      const sort = req.query.sort || "ASC";

      const result = await selectAll({ limit, offset, sort, sortby });
      const {
        rows: [count],
      } = await countData();

      const totalData = parseInt(count.count);
      const totalPage = Math.ceil(totalData / limit);

      const pagination = { currentPage: page, limit, totalData, totalPage };

      commonHelper.response(
        res,
        result.rows,
        200,
        "Get all products success",
        pagination
      );
    } catch (error) {
      console.error("❌ getAllProducts:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to get data",
        error: error.message,
      });
    }
  },

  insertProduct: async (req, res) => {
  try {
    const name = req.body.name || "";
    const stock = Number(req.body.stock) || 0;
    const price = Number(req.body.price) || 0;
    const description = req.body.description || "";

    let avatarUrls = [];

    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(
        req.files.map(file => cloudinary.uploader.upload(file.path))
      );
      avatarUrls = uploads.map(u => u.secure_url);
    }

    const { rows: [count] } = await countData();
    const id = Number(count.count) + 1;

    const data = { id, name, stock, price, description, avatar_url: JSON.stringify(avatarUrls) };
    const insertResult = await insert(data);

    commonHelper.response(res, insertResult.rows, 201, "Product created successfully");
  } catch (error) {
    console.error("❌ insertProduct error:", error);
    res.status(500).json({ status: "error", message: "Failed to create product", error: error.message });
  }
},

  // ✅ Update Product
  updateProduct: async (req, res) => {
    try {
      const id = Number(req.params.id);
      const name = req.body.name || "";
      const stock = Number(req.body.stock) || 0;
      const price = Number(req.body.price) || 0;
      const description = req.body.description || "";

      let avatarUrls = [];

      if (req.files && req.files.length > 0) {
        const uploads = await Promise.all(
          req.files.map((file) => cloudinary.uploader.upload(file.path))
        );
        avatarUrls = uploads.map((u) => u.secure_url);
      } else if (req.body.avatar_url) {
        try {
          avatarUrls = JSON.parse(req.body.avatar_url);
        } catch {
          avatarUrls = [req.body.avatar_url];
        }
      }

      const data = {
        id,
        name,
        stock,
        price,
        description,
        avatar_url: JSON.stringify(avatarUrls),
      };

      const result = await update(data);

      commonHelper.response(
        res,
        result.rows,
        200,
        "Product updated successfully"
      );
    } catch (error) {
      console.error("❌ updateProduct:", error);
      console.log("Incoming body:", req.body);
      console.log("Incoming files:", req.files);
      res.status(500).json({
        status: "error",
        message: "Failed to update product",
        error: error.message,
      });
    }
  },

  // ✅ Delete Product
  deleteProduct: async (req, res) => {
    try {
      const id = Number(req.params.id);
      const result = await deleteData(id);

      if (result.rowCount === 0) {
        return res.status(404).json({ message: "Product not found" });
      }

      commonHelper.response(
        res,
        result.rows,
        200,
        "Product deleted successfully"
      );
    } catch (error) {
      console.error("❌ deleteProduct:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to delete product",
        error: error.message,
      });
    }
  },
};

export default productController;