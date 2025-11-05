import express from "express";
import productController from "../controllers/productController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", productController.getAllProducts);
router.post("/", upload.array("avatar_url", 5), productController.insertProduct);
router.put("/:id", upload.array("avatar_url", 5), productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

export default router;
