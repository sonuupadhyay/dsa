import type { NextFunction, Request, Response } from 'express';
import {
  getFullCustomerProfile,
  getProfileCompletion,
  updateEmploymentProfile,
  updateFinancialProfile,
  updatePersonalProfile,
} from '../services/profile.service.js';

function getCtx(req: Request) {
  return {
    requestId: req.requestId,
    ipAddress: req.ip || req.socket.remoteAddress || undefined,
  };
}

export async function getProfileController(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getFullCustomerProfile(req.user!.id);
    res.json({ success: true, requestId: req.requestId, data });
  } catch (err) {
    next(err);
  }
}

export async function updateCompositeProfileController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const ctx = getCtx(req);
    if (req.body.personal) {
      await updatePersonalProfile(req.user!.id, req.body.personal, ctx);
    }
    if (req.body.employment) {
      await updateEmploymentProfile(req.user!.id, req.body.employment, ctx);
    }
    if (req.body.financial) {
      await updateFinancialProfile(req.user!.id, req.body.financial, ctx);
    }
    const data = await getFullCustomerProfile(req.user!.id);
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Profile updated successfully.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePersonalController(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await updatePersonalProfile(req.user!.id, req.body, getCtx(req));
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Personal details saved.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateEmploymentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await updateEmploymentProfile(req.user!.id, req.body, getCtx(req));
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Employment details saved.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateFinancialController(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await updateFinancialProfile(req.user!.id, req.body, getCtx(req));
    res.json({
      success: true,
      requestId: req.requestId,
      message: 'Financial details saved.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCompletionController(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getProfileCompletion(req.user!.id);
    res.json({ success: true, requestId: req.requestId, data });
  } catch (err) {
    next(err);
  }
}
