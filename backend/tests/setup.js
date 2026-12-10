import mongoose from "mongoose";
import Student from "../model/Student.js";

const testDatabase = `sms_test_${process.pid}_${Date.now()}`;

export const connectTestDB = async () => {
    await mongoose.connect(`mongodb://127.0.0.1:27017/${testDatabase}`);
    await Student.init();
};

export const clearTestDB = async () => {
    await Student.deleteMany({});
};

export const closeTestDB = async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
};

