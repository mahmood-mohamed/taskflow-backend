import mongoose from "mongoose"
import { priorityEnum, statusEnum } from "../../utils/enum/index.js";

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        required: true,
        minLength: 3,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    priority: {
        type: String,
        enum: {values: Object.values(priorityEnum), message: `invalid priority must be ${Object.values(priorityEnum).join(", ")}`},
        default: "low",
    },
    status: {
        type: String,
        enum: {values: Object.values(statusEnum), message: `invalid status must be ${Object.values(statusEnum).join(", ")}`},
        default: "todo"
    },
    tags: {
        type: [String],
        default: [],
        set: (tags) => tags.map(tag => tag.trim().toLowerCase()),
    },
    dueDate: {
        type: Date,
        validate: {
            validator: function (value) {
                if (!value) return true;

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                return value >= today;
            },
            message: "due date must be a valid future date"
        },
        default: null
    },
    completedAt: {
        type: Date,
        default: null
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    },
}, {timestamps: true});

//create index
taskSchema.index({ user: 1, isDeleted: 1, status: 1, priority: 1, tags: 1 });
taskSchema.index({
    title: "text",
    description: "text",
});
// middleware to set completedAt when completed is updated
taskSchema.pre("save", async function() {
    if (this.isModified("status")) {
        this.completedAt = this.status === "done" ? new Date() : null;
    }
    if (this.isModified("isDeleted")) {
        this.deletedAt = this.isDeleted ? new Date() : null;
    }
});

export const TaskModel = mongoose.model("Task", taskSchema);
