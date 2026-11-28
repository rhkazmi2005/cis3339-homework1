require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true }
});

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true }
});

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
});
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors)[0].message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: 'A duplicate record already exists.' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
}

app.get('/api/students', async (req, res) => {
  try {
    const query = req.query.search
      ? { name: { $regex: req.query.search, $options: 'i' } }
      : {};
    res.json(await Student.find(query).sort({ name: 1 }));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      studentId: req.body.id ?? req.body.studentId,
      phone: req.body.phone,
      zip: req.body.zip
    });
    res.status(201).json(student);
  } catch (error) {
    sendError(res, error);
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    sendError(res, error);
  }
});

app.get('/api/courses', async (_req, res) => {
  try {
    res.json(await Course.find().sort({ courseId: 1 }));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = await Course.create({
      courseId: req.body.courseId,
      name: req.body.name
    });
    res.status(201).json(course);
  } catch (error) {
    sendError(res, error);
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    await Enrollment.deleteMany({ course: course._id });
    res.json({ message: 'Course deleted successfully.' });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/enrollments', async (req, res) => {
  try {
    const [student, course] = await Promise.all([
      Student.findById(req.body.studentId),
      Course.findById(req.body.courseId)
    ]);
    if (!student || !course) {
      return res.status(404).json({ error: 'The selected student or course no longer exists.' });
    }
    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json(await enrollment.populate([
      { path: 'student' },
      { path: 'course' }
    ]));
  } catch (error) {
    sendError(res, error);
  }
});

app.get('/api/courses/:id/students', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    res.json(enrollments.map((item) => item.student).filter(Boolean));
  } catch (error) {
    sendError(res, error);
  }
});

// Backward-compatible starter endpoints
app.post('/find-student', async (req, res) => {
  const student = await Student.findOne({ name: req.body.name });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json({ name: student.name, id: student.studentId, phone: student.phone, zip: student.zip });
});

app.post('/add-student', async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      studentId: req.body.id,
      phone: req.body.phone,
      zip: req.body.zip
    });
    res.status(201).json({ message: 'Student added successfully', student });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/delete-student', async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({ name: req.body.name });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: 'Student deleted successfully', student });
  } catch (error) {
    sendError(res, error);
  }
});

const frontendDir = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDir));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    await Promise.all([
      Student.createIndexes(),
      Course.createIndexes(),
      Enrollment.createIndexes()
    ]);
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });
