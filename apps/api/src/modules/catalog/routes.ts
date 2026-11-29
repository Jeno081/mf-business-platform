import { Router } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import {
  attachProductImage,
  deleteProductImageFromProduct,
  setPrimaryProductImage,
  updateProductImage,
} from '../images/service';
import { attachImageSchema, imageParamsSchema, updateImageSchema } from '../images/schemas';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import { emitCatalogUpdated } from '../../lib/chat-realtime';
import {
  adminProductListQuerySchema,
  createProductSchema,
  productIdSchema,
  productListQuerySchema,
  productSlugSchema,
  stockAdjustmentSchema,
  updateProductSchema,
} from './schemas';
import {
  adjustStock,
  adminGetProduct,
  adminListProducts,
  archiveProduct,
  createProduct,
  getProductBySlug,
  getRelatedProducts,
  listBrands,
  listCategories,
  listProducts,
  updateProduct,
} from './service';

export const catalogRouter = Router();

catalogRouter.get(
  '/products',
  asyncHandler(async (req, res) => {
    const query = productListQuerySchema.parse(req.query);
    res.json(await listProducts(query));
  }),
);

catalogRouter.get(
  '/products/:slug/related',
  asyncHandler(async (req, res) => {
    const { slug } = productSlugSchema.parse(req.params);
    res.json({ data: await getRelatedProducts(slug) });
  }),
);

catalogRouter.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = productSlugSchema.parse(req.params);
    res.json({ data: await getProductBySlug(slug) });
  }),
);

catalogRouter.get(
  '/brands',
  asyncHandler(async (_req, res) => {
    res.json({ data: await listBrands() });
  }),
);

catalogRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    res.json({ data: await listCategories() });
  }),
);

export const adminCatalogRouter = Router();

adminCatalogRouter.use(requireAuth, requireAdmin);

adminCatalogRouter.get(
  '/products',
  asyncHandler(async (req, res) => {
    const query = adminProductListQuerySchema.parse(req.query);
    res.json(await adminListProducts(query));
  }),
);

adminCatalogRouter.post(
  '/products',
  asyncHandler(async (req, res) => {
    const input = createProductSchema.parse(req.body);
    const product = await createProduct(input, req.auth!.userId);
    emitCatalogUpdated(product.id);
    res.status(201).json({ data: product });
  }),
);

adminCatalogRouter.get(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    res.json({ data: await adminGetProduct(id) });
  }),
);

adminCatalogRouter.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const input = updateProductSchema.parse(req.body);
    const product = await updateProduct(id, input, req.auth!.userId);
    emitCatalogUpdated(id);
    res.json({ data: product });
  }),
);

adminCatalogRouter.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    await archiveProduct(id, req.auth!.userId);
    emitCatalogUpdated(id);
    res.status(204).send();
  }),
);

adminCatalogRouter.patch(
  '/variants/:id/stock',
  asyncHandler(async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const input = stockAdjustmentSchema.parse(req.body);
    const result = await adjustStock(id, input, req.auth!.userId);
    emitCatalogUpdated(id);
    res.json({ data: result });
  }),
);

adminCatalogRouter.post(
  '/products/:id/images',
  asyncHandler(async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const input = attachImageSchema.parse(req.body);
    const result = await attachProductImage(id, input);
    emitCatalogUpdated(id);
    res.status(201).json({ data: result });
  }),
);

adminCatalogRouter.patch(
  '/products/:id/images/:imageId',
  asyncHandler(async (req, res) => {
    const { id, imageId } = imageParamsSchema.parse(req.params);
    const input = updateImageSchema.parse(req.body);
    const result = await updateProductImage(id, imageId, input);
    emitCatalogUpdated(id);
    res.json({ data: result });
  }),
);

adminCatalogRouter.post(
  '/products/:id/images/:imageId/primary',
  asyncHandler(async (req, res) => {
    const { id, imageId } = imageParamsSchema.parse(req.params);
    const result = await setPrimaryProductImage(id, imageId);
    emitCatalogUpdated(id);
    res.json({ data: result });
  }),
);

adminCatalogRouter.delete(
  '/products/:id/images/:imageId',
  asyncHandler(async (req, res) => {
    const { id, imageId } = imageParamsSchema.parse(req.params);
    const result = await deleteProductImageFromProduct(id, imageId);
    emitCatalogUpdated(id);
    res.json({ data: result });
  }),
);
