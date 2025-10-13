import { Response } from 'express';
import Property from '../models/Property';
import { AuthRequest } from '../middleware/auth';

export const createProperty = async (req: AuthRequest, res: Response) => {
  try {
    req.body.owner = req.user!._id;
    
    if (req.files && Array.isArray(req.files)) {
      const files = req.files as Express.Multer.File[];
      req.body.images = files.map(file => file.path);
    }

    const property = await Property.create(req.body);

    res.status(201).json({
      success: true,
      data: property
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getProperties = async (req: AuthRequest, res: Response) => {
  try {
    const properties = await Property.find({ isAvailable: true })
      .populate('owner', 'name email');

    res.json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getProperty = async (req: AuthRequest, res: Response) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name email');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    res.json({
      success: true,
      data: property
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const updateProperty = async (req: AuthRequest, res: Response) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user!._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this property'
      });
    }

    // Handle image updates
    let images = property.images || [];
    
    // Keep existing images if specified
    if (req.body.existingImages) {
      const existingImages = Array.isArray(req.body.existingImages) 
        ? req.body.existingImages 
        : [req.body.existingImages];
      images = existingImages;
    }
    
    // Add new images
    if (req.files && Array.isArray(req.files)) {
      const files = req.files as Express.Multer.File[];
      const newImages = files.map(file => file.path);
      images = [...images, ...newImages];
    }
    
    req.body.images = images;

    property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: property
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteProperty = async (req: AuthRequest, res: Response) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user!._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this property'
      });
    }

    await Property.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};