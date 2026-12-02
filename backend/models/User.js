
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["Admin", "Member"],
        default: "Member"
    },

    // Used to invalidate existing JWT tokens
    tokenVersion: {
        type: Number,
        default: 0
    }
});

const User = mongoose.model("User", userSchema);

export default User;
