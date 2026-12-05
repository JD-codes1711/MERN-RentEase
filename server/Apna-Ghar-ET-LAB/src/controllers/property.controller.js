const propertyModel = require("../models/property.model");
const {uploadFile} = require("../services/storage.service");

const createProperty = async (req,res)=>{
    const {title, description, location, price, amenities, availableRooms, status} = req.body;
    try{
        if(!req.files || req.files.length === 0){
            return res.status(400).json({ message: "At least one image is required" });
        }

        // Upload all files to ImageKit and construct the array of image objects
        const uploadedImages = await Promise.all(
            req.files.map(async (file) => {
            const result = await uploadFile(file);
            return {
                title,
                uri: result.url,
                ownerId
            };
        })
    );
};

const populateOwner = (query) => query.populate("ownerId", ownerSelect);

const createProperty = async (req, res) => {
    try {
        const payload = buildPropertyPayload(req.body, req.user._id);
        const missing = validatePropertyPayload(payload);

        if (missing.length > 0) {
            return res.status(400).json({
                message: `Missing required fields: ${missing.join(", ")}`
            });
        }

        const uploadedImages = await uploadImages(req.files, payload.title, req.user._id);

        const property = await propertyModel.create({
            ...payload,
            images: uploadedImages
        });

        const populatedProperty = await populateOwner(propertyModel.findById(property._id));

        return res.status(201).json({
            message: "Property created successfully",
            property: populatedProperty
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in property creation",
            error: err.message
        });
    }
}

const updatePropertyById = async (req,res)=>{
    const id = req.params.id;

    try {
        const property = await propertyModel.findById(id);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (property.ownerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Forbidden: You are not allowed to update this property"
            });
        }

        const updateData = buildPropertyPayload(req.body, req.user._id, { partial: true });
        delete updateData.ownerId;

        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined || updateData[key] === "") {
                delete updateData[key];
            }
        });

        if (req.files && req.files.length > 0) {
            const uploadedImages = await uploadImages(
                req.files,
                updateData.title || property.title,
                req.user._id
            );
            updateData.images = uploadedImages;
        }

        const updatedProperty = await populateOwner(
            propertyModel.findByIdAndUpdate(id, updateData, {
                new: true,
                runValidators: true
            })
        );

        return res.status(200).json({
            message: "Property updated successfully",
            property: updatedProperty,
            updatedProperty
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in property update",
            error: err.message
        });
    }
};

async function getAllProperties(req, res) {
    try {
        const properties = await populateOwner(
            propertyModel.find({ status: { $ne: "Draft" } }).sort({ createdAt: -1 })
        );

        return res.status(200).json({
            message: "Properties fetched successfully",
            properties
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in fetching properties",
            error: err.message
        });
    }
}

async function getMyProperties(req, res) {
    try {
        const properties = await populateOwner(
            propertyModel.find({ ownerId: req.user._id }).sort({ createdAt: -1 })
        );

        return res.status(200).json({
            message: "Owner properties fetched successfully",
            properties
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in fetching owner properties",
            error: err.message
        });
    }
}

async function getAllPropertiesById(req, res) {
    try {
        const id = req.params.id;
        const property = await populateOwner(propertyModel.findById(id));

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        return res.status(200).json({
            message: "Property fetched successfully",
            property
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in fetching property",
            error: err.message
        });
    }
}

async function deletePropertyById(req, res) {
    try {
        const id = req.params.id;
        const property = await propertyModel.findById(id);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (property.ownerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Forbidden: You are not allowed to delete this property"
            });
        }

        await propertyModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Property deleted successfully",
            property
        });
    } catch (err) {
        return res.status(500).json({
            message: "Error in deleting property",
            error: err.message
        });
    }
}

module.exports = {
    createProperty,
    getAllProperties,
    getAllPropertiesById,
    getMyProperties,
    updatePropertyById,
    deletePropertyById
};
