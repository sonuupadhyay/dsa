import { Router } from 'express';
import { z } from 'zod';
import { LoanCategory } from '../models/LoanCategory.js';
import { LoanProduct } from '../models/LoanProduct.js';
import { Faq } from '../models/Faq.js';
import { ContactInquiry } from '../models/ContactInquiry.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/appError.js';

const router = Router();

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await LoanCategory.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ success: true, requestId: req.requestId, data: categories });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = { isActive: true, isApproved: true };
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.categorySlug = req.query.category.trim().toLowerCase();
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const safe = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { shortDescription: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
      ];
    }

    let sortSpec: Record<string, 1 | -1> = { sortOrder: 1, name: 1 };
    if (req.query.sort === 'name_asc') sortSpec = { name: 1 };
    if (req.query.sort === 'name_desc') sortSpec = { name: -1 };

    const products = await LoanProduct.find(filter).sort(sortSpec).lean();
    res.setHeader('Cache-Control', 'no-cache');
    res.json({
      success: true,
      requestId: req.requestId,
      meta: { total: products.length },
      data: products,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await LoanProduct.findOne({
      slug: req.params.slug.toLowerCase(),
      isActive: true,
      isApproved: true,
    }).lean();
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Loan product not found.');
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ success: true, requestId: req.requestId, data: product });
  } catch (err) {
    next(err);
  }
});

router.get('/faqs', async (req, res, next) => {
  try {
    const faqs = await Faq.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ success: true, requestId: req.requestId, data: faqs });
  } catch (err) {
    next(err);
  }
});

const contactSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2, 'Full name is required.').max(120),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    email: z.string().trim().email('Enter a valid email address.'),
    subject: z.string().trim().min(3, 'Subject is required.').max(160),
    message: z.string().trim().min(10, 'Please enter a brief message (min 10 characters).').max(2000),
  }),
});

router.post('/contact', validate(contactSchema), async (req, res, next) => {
  try {
    const inquiry = await ContactInquiry.create(req.body);
    res.status(201).json({
      success: true,
      requestId: req.requestId,
      message: 'Thank you! Your inquiry has been received by the NSC team.',
      data: { id: inquiry._id, status: inquiry.status },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
