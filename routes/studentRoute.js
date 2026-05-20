import { Router } from "express";
import {
    deleteStudent,
    editStudent,
    getStudents,
    registerStudent,
    updateStudentFace
} from "../controllers/studentController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";


const studentRoutes = Router();

studentRoutes.get('/', protect, authorize("admin", "invigilator"), getStudents);
studentRoutes.post('/register', protect, authorize("admin"), registerStudent);
studentRoutes.put('/:id/face', protect, authorize("admin"), updateStudentFace);
studentRoutes.put('/:id', protect, authorize("admin"), editStudent);
studentRoutes.delete('/:id', protect, authorize("admin"), deleteStudent);

export default studentRoutes;
