<script setup>
import { onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '../stores/app'

const store = useAppStore()
const { courses, loading } = storeToRefs(store)
const form = reactive({ courseId: '', name: '' })
const message = ref('')
const error = ref('')

onMounted(() => store.loadCourses().catch((err) => { error.value = err.message }))

async function addCourse() {
  message.value = ''
  error.value = ''
  try {
    await store.addCourse({ ...form })
    Object.assign(form, { courseId: '', name: '' })
    message.value = 'Course added successfully.'
  } catch (err) {
    error.value = err.message
  }
}

async function removeCourse(course) {
  if (!confirm(`Delete ${course.name}? This will also remove its enrollments.`)) return
  message.value = ''
  error.value = ''
  try {
    await store.deleteCourse(course._id)
    message.value = 'Course deleted successfully.'
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <section>
    <h1>Courses</h1>
    <p v-if="message" class="notice success" role="status">{{ message }}</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>
    <form class="card form-card" @submit.prevent="addCourse">
      <h2>Add a Course</h2>
      <label>Course ID<input v-model="form.courseId" required /></label>
      <label>Course Name<input v-model="form.name" required /></label>
      <button type="submit">Add Course</button>
    </form>
    <div class="card">
      <h2>Courses List</h2>
      <p v-if="loading">Loading courses...</p>
      <p v-else-if="courses.length === 0" class="empty">No courses found.</p>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Course ID</th><th>Course Name</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="course in courses" :key="course._id">
              <td>{{ course.courseId }}</td><td>{{ course.name }}</td>
              <td><button class="danger" type="button" @click="removeCourse(course)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
