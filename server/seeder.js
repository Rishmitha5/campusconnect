import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB, closeDB } from './src/config/db.js';

// Import Mongoose Models
import User from './src/models/User.js';
import Role from './src/models/Role.js';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Subject from './src/models/Subject.js';
import Semester from './src/models/Semester.js';
import AcademicYear from './src/models/AcademicYear.js';
import Section from './src/models/Section.js';
import Faculty from './src/models/Faculty.js';
import Student from './src/models/Student.js';
import Attendance from './src/models/Attendance.js';
import Marks from './src/models/Marks.js';
import Note from './src/models/Note.js';
import Assignment from './src/models/Assignment.js';
import AssignmentSubmission from './src/models/AssignmentSubmission.js';
import Quiz from './src/models/Quiz.js';
import QuizQuestion from './src/models/QuizQuestion.js';
import QuizAttempt from './src/models/QuizAttempt.js';
import Notification from './src/models/Notification.js';
import Timetable from './src/models/Timetable.js';
import ActivityLog from './src/models/ActivityLog.js';

// Helper to hash password
function hashPassword(password) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}

// Date helpers
const getPastDate = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const getFutureDate = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

async function seed() {
  try {
    // 1. Connect to Database
    await connectDB();
    console.log("Starting database seeding with Mongoose models...");

    // 2. Clear Existing Data
    console.log("Clearing all existing collections...");
    await Promise.all([
      User.deleteMany({}),
      Role.deleteMany({}),
      Department.deleteMany({}),
      Course.deleteMany({}),
      Subject.deleteMany({}),
      Semester.deleteMany({}),
      AcademicYear.deleteMany({}),
      Section.deleteMany({}),
      Faculty.deleteMany({}),
      Student.deleteMany({}),
      Attendance.deleteMany({}),
      Marks.deleteMany({}),
      Note.deleteMany({}),
      Assignment.deleteMany({}),
      AssignmentSubmission.deleteMany({}),
      Quiz.deleteMany({}),
      QuizQuestion.deleteMany({}),
      QuizAttempt.deleteMany({}),
      Notification.deleteMany({}),
      Timetable.deleteMany({}),
      ActivityLog.deleteMany({})
    ]);
    console.log("All collections cleared.");

    // 3. Seed Roles
    console.log("Seeding roles...");
    const roles = await Role.insertMany([
      { name: "admin", display_name: "Administrator", description: "Full system access" },
      { name: "faculty", display_name: "Faculty Member", description: "Academic and grading management" },
      { name: "student", display_name: "Student", description: "Access to courses, grades, notes and quizzes" }
    ]);

    // 4. Seed Admin User
    console.log("Seeding Admin user...");
    const adminUser = await User.create({
      email: "admin@campusconnect.com",
      username: "admin",
      hashed_password: hashPassword("Admin@123"),
      first_name: "Admin",
      last_name: "User",
      role: "admin",
      is_active: true,
      status: "active"
    });

    // 5. Seed Departments
    console.log("Seeding departments...");
    const deptCse = await Department.create({ name: "Computer Science & Engineering", code: "CSE", head_of_department: "Dr. Alan Turing" });
    const deptEce = await Department.create({ name: "Electronics & Communication", code: "ECE", head_of_department: "Dr. Nikola Tesla" });
    const deptMe = await Department.create({ name: "Mechanical Engineering", code: "ME", head_of_department: "Dr. Henry Ford" });

    // 6. Seed Academic Years & Semesters
    console.log("Seeding academic year and semesters...");
    const ay = await AcademicYear.create({ name: "2024-25", is_current: true });

    const sem1 = await Semester.create({ name: "Semester 1 - 2024-25", semester_number: 1, academic_year_id: ay._id, is_current: true, status: "ongoing" });
    const sem2 = await Semester.create({ name: "Semester 2 - 2024-25", semester_number: 2, academic_year_id: ay._id, is_current: false, status: "upcoming" });

    // 7. Seed Courses
    console.log("Seeding courses...");
    const courseCse = await Course.create({ name: "B.Tech Computer Science & Engineering", code: "BTECH-CSE", department_id: deptCse._id, department_name: deptCse.name, duration_years: 4, total_semesters: 8 });
    const courseEce = await Course.create({ name: "B.Tech Electronics & Communication", code: "BTECH-ECE", department_id: deptEce._id, department_name: deptEce.name, duration_years: 4, total_semesters: 8 });

    // 8. Seed Sections
    console.log("Seeding sections...");
    const secCseA = await Section.create({ name: "CSE-A", year: 1, course_id: courseCse._id, course_name: courseCse.name, department_id: deptCse._id, max_students: 60 });
    const secCseB = await Section.create({ name: "CSE-B", year: 1, course_id: courseCse._id, course_name: courseCse.name, department_id: deptCse._id, max_students: 60 });
    const secEceA = await Section.create({ name: "ECE-A", year: 1, course_id: courseEce._id, course_name: courseEce.name, department_id: deptEce._id, max_students: 60 });

    // 9. Seed Faculty Members
    console.log("Seeding faculty members...");
    const facultyData = [
      { email: "jane.doe@campusconnect.com", username: "jane_doe", first_name: "Jane", last_name: "Doe", emp_id: "FAC_CSE01", deptId: deptCse._id, deptName: deptCse.name },
      { email: "robert.w@campusconnect.com", username: "robert_w", first_name: "Robert", last_name: "Williams", emp_id: "FAC_ECE01", deptId: deptEce._id, deptName: deptEce.name },
      { email: "albert.e@campusconnect.com", username: "albert_e", first_name: "Albert", last_name: "Einstein", emp_id: "FAC_ME01", deptId: deptMe._id, deptName: deptMe.name },
    ];

    const faculties = [];
    for (const f of facultyData) {
      const u = await User.create({
        email: f.email,
        username: f.username,
        hashed_password: hashPassword("Faculty@123"),
        first_name: f.first_name,
        last_name: f.last_name,
        role: "faculty",
        is_active: true,
        status: "active"
      });

      const fac = await Faculty.create({
        user_id: u._id,
        employee_id: f.emp_id,
        department_id: f.deptId,
        department_name: f.deptName,
        designation: "Assistant Professor",
        qualification: "Ph.D, M.Tech",
        experience_years: 6.5,
        first_name: f.first_name,
        last_name: f.last_name,
        email: f.email
      });
      faculties.push(fac);
    }
    const [facultyCse, facultyEce, facultyMe] = faculties;

    // 10. Seed Subjects
    console.log("Seeding subjects...");
    const subjDs = await Subject.create({ name: "Data Structures & Algorithms", code: "CS301", course_id: courseCse._id, course_name: courseCse.name, department_id: deptCse._id, semester_id: sem1._id, semester_number: 1, subject_type: "theory", credits: 4, max_marks: 100.0, passing_marks: 40.0, faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}` });
    const subjDb = await Subject.create({ name: "Database Management Systems", code: "CS302", course_id: courseCse._id, course_name: courseCse.name, department_id: deptCse._id, semester_id: sem1._id, semester_number: 1, subject_type: "theory", credits: 4, max_marks: 100.0, passing_marks: 40.0, faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}` });
    const subjBe = await Subject.create({ name: "Basic Electronics", code: "EC101", course_id: courseEce._id, course_name: courseEce.name, department_id: deptEce._id, semester_id: sem1._id, semester_number: 1, subject_type: "theory", credits: 3, max_marks: 100.0, passing_marks: 40.0, faculty_id: facultyEce._id, faculty_name: `${facultyEce.first_name} ${facultyEce.last_name}` });
    const subjMath = await Subject.create({ name: "Engineering Mathematics I", code: "MA101", course_id: courseCse._id, course_name: courseCse.name, department_id: deptCse._id, semester_id: sem1._id, semester_number: 1, subject_type: "theory", credits: 4, max_marks: 100.0, passing_marks: 40.0, faculty_id: facultyMe._id, faculty_name: `${facultyMe.first_name} ${facultyMe.last_name}` });

    // 11. Seed Students
    console.log("Seeding students...");
    const studentsData = [
      { email: "alice@campusconnect.com", username: "alice", first_name: "Alice", last_name: "Cooper", roll: "STU_CSE_01", secId: secCseA._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "bob@campusconnect.com", username: "bob", first_name: "Bob", last_name: "Marley", roll: "STU_CSE_02", secId: secCseA._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "charlie@campusconnect.com", username: "charlie", first_name: "Charlie", last_name: "Puth", roll: "STU_CSE_03", secId: secCseA._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "david@campusconnect.com", username: "david", first_name: "David", last_name: "Gilmour", roll: "STU_CSE_04", secId: secCseA._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "emma@campusconnect.com", username: "emma", first_name: "Emma", last_name: "Watson", roll: "STU_CSE_05", secId: secCseA._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "frank@campusconnect.com", username: "frank", first_name: "Frank", last_name: "Sinatra", roll: "STU_CSE_06", secId: secCseB._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "grace@campusconnect.com", username: "grace", first_name: "Grace", last_name: "Hopper", roll: "STU_CSE_07", secId: secCseB._id, courseId: courseCse._id, courseName: courseCse.name, deptId: deptCse._id, deptName: deptCse.name },
      { email: "ian@campusconnect.com", username: "ian", first_name: "Ian", last_name: "McKellen", roll: "STU_ECE_01", secId: secEceA._id, courseId: courseEce._id, courseName: courseEce.name, deptId: deptEce._id, deptName: deptEce.name },
      { email: "julia@campusconnect.com", username: "julia", first_name: "Julia", last_name: "Roberts", roll: "STU_ECE_02", secId: secEceA._id, courseId: courseEce._id, courseName: courseEce.name, deptId: deptEce._id, deptName: deptEce.name },
      { email: "julia@campusconnect.com", username: "julia", first_name: "Julia", last_name: "Roberts", roll: "STU_ECE_02", secId: secEceA._id, courseId: courseEce._id, courseName: courseEce.name, deptId: deptEce._id, deptName: deptEce.name },
    ];

    const students = [];
    for (const sd of studentsData) {
      const u = await User.create({
        email: sd.email,
        username: sd.username,
        hashed_password: hashPassword("Student@123"),
        first_name: sd.first_name,
        last_name: sd.last_name,
        role: "student",
        is_active: true,
        status: "active"
      });

      const s = await Student.create({
        user_id: u._id,
        roll_number: sd.roll,
        department_id: sd.deptId,
        department_name: sd.deptName,
        course_id: sd.courseId,
        course_name: sd.courseName,
        current_semester: 1,
        current_year: 1,
        section_id: sd.secId,
        first_name: sd.first_name,
        last_name: sd.last_name,
        email: sd.email
      });
      students.push(s);
    }

    const cseAStudents = students.filter(s => s.roll_number.startsWith("STU_CSE_01") || s.roll_number.startsWith("STU_CSE_02") || s.roll_number.startsWith("STU_CSE_03") || s.roll_number.startsWith("STU_CSE_04") || s.roll_number.startsWith("STU_CSE_05"));

    // 12. Seed Timetable Schedule
    console.log("Seeding timetable schedule...");
    await Timetable.insertMany([
      { section_id: secCseA._id, section_name: "CSE-A", subject_id: subjDs._id, subject_name: "Data Structures & Algorithms", subject_code: "CS301", faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`, day_of_week: "Monday", start_time: "09:00", end_time: "10:00", room: "Room 101", semester_id: sem1._id },
      { section_id: secCseA._id, section_name: "CSE-A", subject_id: subjDb._id, subject_name: "Database Management Systems", subject_code: "CS302", faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`, day_of_week: "Monday", start_time: "10:00", end_time: "11:00", room: "Room 101", semester_id: sem1._id },
      { section_id: secCseA._id, section_name: "CSE-A", subject_id: subjMath._id, subject_name: "Engineering Mathematics I", subject_code: "MA101", faculty_id: facultyMe._id, faculty_name: `${facultyMe.first_name} ${facultyMe.last_name}`, day_of_week: "Tuesday", start_time: "09:00", end_time: "10:00", room: "Room 102", semester_id: sem1._id },
      { section_id: secCseB._id, section_name: "CSE-B", subject_id: subjDs._id, subject_name: "Data Structures & Algorithms", subject_code: "CS301", faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`, day_of_week: "Wednesday", start_time: "11:00", end_time: "12:00", room: "Room 103", semester_id: sem1._id },
      { section_id: secEceA._id, section_name: "ECE-A", subject_id: subjBe._id, subject_name: "Basic Electronics", subject_code: "EC101", faculty_id: facultyEce._id, faculty_name: `${facultyEce.first_name} ${facultyEce.last_name}`, day_of_week: "Monday", start_time: "11:00", end_time: "12:00", room: "Lab 1", semester_id: sem1._id }
    ]);

    // 13. Seed Attendance History (Last 5 days)
    console.log("Seeding attendance records...");
    for (let i = 1; i <= 5; i++) {
      const attDate = getPastDate(i);
      if (attDate.getDay() === 0) continue; // Skip Sunday

      const records = cseAStudents.map((s, idx) => ({
        student_id: s._id,
        status: (idx + i) % 5 !== 0 ? "present" : "absent"
      }));

      const present = records.filter(r => r.status === "present").length;
      const absent = records.length - present;

      await Attendance.create({
        subject_id: subjDs._id,
        subject_name: "Data Structures & Algorithms",
        subject_code: "CS301",
        section_id: secCseA._id,
        faculty_id: facultyCse._id,
        date: attDate,
        records: records,
        total_students: records.length,
        present_count: present,
        absent_count: absent
      });
    }

    // 14. Seed Exam Marks
    console.log("Seeding exam marks...");
    for (let idx = 0; idx < cseAStudents.length; idx++) {
      const s = cseAStudents[idx];
      await Marks.create({
        student_id: s._id,
        subject_id: subjDs._id,
        subject_name: "Data Structures & Algorithms",
        subject_code: "CS301",
        faculty_id: facultyCse._id,
        exam_type: "mid_semester",
        marks_obtained: 75.0 + (idx * 3) % 20,
        max_marks: 100.0,
        passing_marks: 40.0,
        grade: idx % 2 === 0 ? "A" : "B+",
        is_published: true
      });
      await Marks.create({
        student_id: s._id,
        subject_id: subjDb._id,
        subject_name: "Database Management Systems",
        subject_code: "CS302",
        faculty_id: facultyCse._id,
        exam_type: "mid_semester",
        marks_obtained: 80.0 + (idx * 2) % 15,
        max_marks: 100.0,
        passing_marks: 40.0,
        grade: idx % 3 === 0 ? "O" : "A+",
        is_published: true
      });
    }

    // 15. Seed Study Notes
    console.log("Seeding study notes...");
    await Note.insertMany([
      { title: "Lecture 1 - Introduction to Arrays & Linked Lists", description: "Covers basic memory layout, complexity, and CRUD operations on linear data structures.", note_type: "lecture_notes", subject_id: subjDs._id, subject_name: "Data Structures & Algorithms", faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`, file_path: "uploads/notes/ds_lec1.pdf", file_name: "DSA_Lecture_1.pdf", file_size: 1048576, file_type: "application/pdf" },
      { title: "Lecture 2 - Stacks and Queues Implementation", description: "Detailed code guide for building circular queues and static stacks.", note_type: "lecture_notes", subject_id: subjDs._id, subject_name: "Data Structures & Algorithms", faculty_id: facultyCse._id, faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`, file_path: "uploads/notes/ds_lec2.pdf", file_name: "DSA_Lecture_2.pdf", file_size: 512000, file_type: "application/pdf" }
    ]);

    // 16. Seed Homework Assignments
    console.log("Seeding homework assignments...");
    const assign = await Assignment.create({
      title: "DSA Assignment 1 - Binary Search Tree Implementation",
      description: "Write a complete C++/Java program to implement a BST with insert, search, delete and traversal methods. Submit raw source files.",
      subject_id: subjDs._id,
      subject_name: "Data Structures & Algorithms",
      faculty_id: facultyCse._id,
      faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`,
      due_date: getFutureDate(5),
      max_marks: 10.0,
      submissions_count: 2
    });

    await AssignmentSubmission.create({
      assignment_id: assign._id,
      student_id: cseAStudents[0]._id,
      student_roll: cseAStudents[0].roll_number,
      student_name: `${cseAStudents[0].first_name} ${cseAStudents[0].last_name}`,
      file_path: "uploads/assignments/sub1.zip",
      file_name: "BST_Alice.zip",
      file_size: 4096,
      status: "graded",
      marks_obtained: 9.5,
      feedback: "Excellent BST implementation! Code is neat.",
      graded_at: new Date()
    });
    await AssignmentSubmission.create({
      assignment_id: assign._id,
      student_id: cseAStudents[1]._id,
      student_roll: cseAStudents[1].roll_number,
      student_name: `${cseAStudents[1].first_name} ${cseAStudents[1].last_name}`,
      file_path: "uploads/assignments/sub2.zip",
      file_name: "BST_Bob.zip",
      file_size: 5012,
      status: "submitted"
    });

    // 17. Seed Quizzes
    console.log("Seeding quizzes...");
    const quiz = await Quiz.create({
      title: "Weekly Quiz 1 - Algorithms Basics",
      description: "Quick test on Big-O analysis and search algorithms.",
      subject_id: subjDs._id,
      faculty_id: facultyCse._id,
      faculty_name: `${facultyCse.first_name} ${facultyCse.last_name}`,
      duration_minutes: 15,
      question_count: 2,
      total_marks: 10.0,
      attempt_count: 1,
      is_published: true
    });

    const q1 = await QuizQuestion.create({ quiz_id: quiz._id, question_text: "What is the worst-case time complexity of Quick Sort?", options: { "A": "O(N log N)", "B": "O(N^2)", "C": "O(N)", "D": "O(1)" }, correct_answer: "B", explanation: "In the worst case, Quick Sort splits into subproblems of size 0 and N-1, leading to O(N^2) complexity.", marks: 5.0, order: 1 });
    const q2 = await QuizQuestion.create({ quiz_id: quiz._id, question_text: "Which of these is a stable sorting algorithm?", options: { "A": "Merge Sort", "B": "Heap Sort", "C": "Quick Sort", "D": "Selection Sort" }, correct_answer: "A", explanation: "Merge Sort preserves the relative order of equal elements, making it stable.", marks: 5.0, order: 2 });

    const quizAnswers = {};
    quizAnswers[q1._id.toString()] = "B";
    quizAnswers[q2._id.toString()] = "A";

    await QuizAttempt.create({
      quiz_id: quiz._id,
      student_id: cseAStudents[0]._id,
      student_name: `${cseAStudents[0].first_name} ${cseAStudents[0].last_name}`,
      answers: quizAnswers,
      score: 10.0,
      is_completed: true,
      submitted_at: new Date()
    });

    // 18. Seed Welcome Notifications
    console.log("Seeding welcome notifications...");
    const notificationTargets = [adminUser, ...cseAStudents];
    await Notification.insertMany(notificationTargets.map(u => ({
      user_id: u._id,
      title: "Welcome to CampusConnect!",
      message: "Welcome to your new ERP panel. You can check academic schedules, grades, and study notes here.",
      notification_type: "info",
      category: "general"
    })));

    console.log("\n" + "=".repeat(50));
    console.log("SUCCESS: CampusConnect ERP database seeded successfully via Mongoose!");
    console.log("=".repeat(50));
    console.log("Dev Credentials for testing:");
    console.log("   - Admin Logins:    admin@campusconnect.com / Admin@123");
    console.log("   - Faculty Logins: jane.doe@campusconnect.com / Faculty@123 (CSE Dept)");
    console.log("                     robert.w@campusconnect.com / Faculty@123 (ECE Dept)");
    console.log("   - Student Logins: alice@campusconnect.com / Student@123 (CSE Section A)");
    console.log("                     frank@campusconnect.com / Student@123 (CSE Section B)");
    console.log("                     ian@campusconnect.com / Student@123 (ECE Section A)");
    console.log("=".repeat(50) + "\n");

  } catch (err) {
    console.error("An error occurred while seeding the database:", err);
  } finally {
    await closeDB();
    console.log("Database connection closed.");
  }
}

seed();
