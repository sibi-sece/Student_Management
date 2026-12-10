import Student from '../model/Student.js'
import { uploadToCloudinary } from '../utils/uploadToCloudinary.js'
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import logger from '../utils/logger.js'



export const registerStudent = async (req, res, next) => {
    try {const hashedPassword = await bcrypt.hash(req.body.password, 10);
         const student = await Student.create({
            name: req.body.name,
            email: req.body.email,
            department: req.body.department,
            age: req.body.age,
            password: hashedPassword,
            role: "admin" // Set role to "admin" for registered students
        });
        res.status(201).json({ message: "Student registered successfully", student });
    } catch (error) {
        next(error);
    }
};

export const getAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find();
        logger.info("ALL STUDENTS FETCHED SUCCESSFULLY")
        res.status(200).json(students);
    } catch (error) { 
        next(error);
    }
}

export const createStudent = async (req, res, next) => {
   try{
        let imageUrl = req.body.imageUrl || '';
        let imagePublicId = req.body.imagePublicId || '';
        if(req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
            imagePublicId = result.public_id;
        }
        const student = await Student.create({
                name: req.body.name,
                email: req.body.email,
                department: req.body.department,
                age: req.body.age,
                password: await bcrypt.hash(req.body.password, 10),
                imageurl: imageUrl,
                impagePublicId: imagePublicId})
                logger.info("Student added",{studentId: student.id});
        res.status(201).json({message:"Student created successfully",student})
        if(!student){return res.status(400).json({message:"Student not created"})}
    }catch(error){next(error)}
}
export const getStudentById = async (req, res, next) => {
    try {const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json(student);
    } catch (error) {
        next(error);
    }
}

export const updateStudentById = async (req, res, next) => {
    try {const student = await Student.findByIdAndUpdate(req.params.id, req.body,{new:true,runvalidators:true});
        logger.info("Student updated",{studentId: student.id});
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json(student);
    } catch (error) {
        next(error);
    }
}

export const deleteStudentById = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        logger.info("Student deleted",{studentId: student.id});
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({ message: "Student deleted successfully" });
    } catch (error) {
        next(error);
    }
}

export const loginStudent = async (req, res, next) => {
    try {
        const student = await Student.findOne({
            email: req.body.email,
        }).select("+password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        logger.info("Student logged in successfully", {
            studentId: student.id,
            email: student.email
        });

        const isMatch = await bcrypt.compare(
            req.body.password,
            student.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password",
            });
        }

        const token = jwt.sign(
            {
                id: student._id,
                name: student.name,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d",
            }
        );

        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
        });

    } catch (error) {
        console.error("Login error:", error);
        next(error);
    }
};


// export const getProfile = async (req, res) => {
//   try {
//     const student = await Student.findById(req);

//   }catch(error){
//     res.status(500).json({ message: "Failed to fetch profile", error: error.message });
// }


export const getProfile = async (req, res, next) => {
    res.set("Cache-Control", "no-store");

    try {
        const student = await Student.findById(req.user.id)
            .select("name email department age imageurl role");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            student
        });

    } catch (error) {
        next(error);
    }
};


export const logoutStudent = (req, res) => {
    const isProduction = process.env.NODE_ENV === "production";

    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};
