import type { NextFunction, Request, Response } from 'express';
import {
  findApplicationById,
  getStats,
  insertApplication,
  listApplications,
  removeApplicationById,
  updateApplicationById,
} from '../data/store';
import {
  isValidObjectId,
  validateApplicationPayload,
} from '../utils/validation';

export async function getApplications(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const sort = typeof req.query.sort === 'string' ? req.query.sort : undefined;

    const data = await listApplications({ search, status, sort });
    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getApplicationStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getStats();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getApplicationById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid application ID format.',
      });
      return;
    }

    const application = await findApplicationById(id);
    if (!application) {
      res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

export async function createApplication(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = validateApplicationPayload(req.body);
    if (!validation.valid || !validation.data) {
      res.status(400).json({
        success: false,
        message: 'Please correct the highlighted form errors.',
        errors: validation.errors,
      });
      return;
    }

    const created = await insertApplication(validation.data);
    res.status(201).json({
      success: true,
      message: 'Application created successfully.',
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateApplication(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid application ID format.',
      });
      return;
    }

    const validation = validateApplicationPayload(req.body);
    if (!validation.valid || !validation.data) {
      res.status(400).json({
        success: false,
        message: 'Please correct the highlighted form errors.',
        errors: validation.errors,
      });
      return;
    }

    const updated = await updateApplicationById(id, validation.data);
    if (!updated) {
      res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteApplication(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid application ID format.',
      });
      return;
    }

    const deleted = await removeApplicationById(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
}
