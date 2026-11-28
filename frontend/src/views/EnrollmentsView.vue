<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '../stores/app'

const store = useAppStore()
const { students, courses } = storeToRefs(store)
const studentId = ref('')
const courseId = ref('')
const rosterCourseId = ref('')
const roster = ref([])
const message = ref('')
const error = ref('')

onMounted(async () => {
  try {
    await Promise.all([store.loadStudents(), store.loadCourses()])
  } catch (err) {
    error.value = err.message
  }
})

async function enroll() {
  message.value = ''
  error.value = ''
  try {
    await store.enroll(studentId.value, courseId.value)
    message.value = 'Student enrolled successfully.'
  } catch (err) {
    error.value = err.message
  }
}

async function listStudents() {
  message.value = ''
  error.value = ''
  roster.value = []
  if (!rosterCourseId.value) return
  try {
    roster.value = await store.getCourseStudents(rosterCourseId.value)
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <section>
    <h1>Enrollments</h1>
    <p v-if="message" class="notice success" role="status">{{ message }}</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>

    <form class="card form-card" @submit.prevent="enroll">
      <h2>Enroll Student in Course</h2>
      <label>Select Student
        <select v-model="studentId" required>
          <option value="" disabled>-- Select Student --</option>
          <option v-for="student in students" :key="student._id" :value="student._id">
            {{ student.name }} ({{ student.studentId }})
          </option>
        </select>
      </label>
      <label>Select Course
        <select v-model="courseId" required>
          <option value="" disabled>-- Select Course --</option>
          <option v-for="course in courses" :key="course._id" :value="course._id">
            {{ course.name }} ({{ course.courseId }})
          </option>
        </select>
      </label>
      <button type="submit">Enroll Student</button>
    </form>

    <form class="card form-card" @submit.prevent="listStudents">
      <h2>Students in Course</h2>
      <label>Select Course
        <select v-model="rosterCourseId" required>
          <option value="" disabled>-- Select Course --</option>
          <option v-for="course in courses" :key="course._id" :value="course._id">
            {{ course.name }} ({{ course.courseId }})
          </option>
        </select>
      </label>
      <button type="submit">List Students</button>
      <p v-if="rosterCourseId && roster.length === 0" class="empty">No students enrolled.</p>
      <div v-else-if="roster.length" class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>ID</th><th>Phone</th><th>ZIP</th></tr></thead>
          <tbody>
            <tr v-for="student in roster" :key="student._id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td>
              <td>{{ student.phone }}</td><td>{{ student.zip }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </form>
  </section>
</template>
