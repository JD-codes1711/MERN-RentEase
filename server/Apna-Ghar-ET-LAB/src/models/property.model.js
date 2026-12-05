const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        uri: {
            type: String,
            required: true
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        }
    },
    { _id: false }
);

const propertySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            enum: ["PG", "Hostel", "Apartment", "House"],
            required: true
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        address: {
            type: String,
            default: "",
            trim: true
        },
        price: {
            type: Number,
            required: true
        },
        deposit: {
            type: Number,
            default: 0
        },
        security: {
            type: Number,
            default: 0
        },
        occupancy: {
            type: String,
            default: "Single"
        },
        gender: {
            type: String,
            enum: ["Any", "Male", "Female"],
            default: "Any"
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        amenities: {
            type: [String],
            default: []
        },
        images: {
            type: [imageSchema],
            default: []
        },
        availableRooms: {
            type: Number,
            default: 1
        },
        furnished: {
            type: String,
            default: "Fully Furnished"
        },
        status: {
            type: String,
            enum: ["Available", "Occupied", "Draft"],
            default: "Available"
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        }
    },
    { timestamps: true }
);

propertySchema.virtual("owner").get(function () {
    return this.ownerId;
});

propertySchema.virtual("rent").get(function () {
    return this.price;
});

propertySchema.set("toJSON", { virtuals: true });
propertySchema.set("toObject", { virtuals: true });

const property = mongoose.model("property", propertySchema);
module.exports = property;
