<script setup>
import { onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '../stores/app'

const store = useAppStore()
const { students, loading } = storeToRefs(store)
const search = ref('')
const message = ref('')
const error = ref('')
const form = reactive({ name: '', id: '', phone: '', zip: '' })

onMounted(() => store.loadStudents().catch(showError))

function showError(err) {
  error.value = err.message
  message.value = ''
}

async function searchStudents() {
  error.value = ''
  message.value = ''
  try {
    await store.loadStudents(search.value)
  } catch (err) {
    showError(err)
  }
}

async function addStudent() {
  error.value = ''
  message.value = ''
  try {
    await store.addStudent({ ...form })
    Object.assign(form, { name: '', id: '', phone: '', zip: '' })
    message.value = 'Student added successfully.'
  } catch (err) {
    showError(err)
  }
}

async function removeStudent(student) {
  if (!confirm(`Delete ${student.name}?`)) return
  try {
    await store.deleteStudent(student._id)
    message.value = 'Student deleted successfully.'
  } catch (err) {
    showError(err)
  }
}
</script>

<template>
  <section>
    <h1>Students</h1>
    <p v-if="message" class="notice success" role="status">{{ message }}</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>

    <div class="grid">
      <form class="card" @submit.prevent="searchStudents">
        <h2>Search for a Student</h2>
        <label>Student Name
          <input v-model="search" type="text" placeholder="Enter name" />
        </label>
        <button type="submit">Search</button>
      </form>

      <form class="card" @submit.prevent="addStudent">
        <h2>Add a Student</h2>
        <label>Name<input v-model="form.name" required /></label>
        <label>Student ID<input v-model="form.id" required /></label>
        <label>Phone<input v-model="form.phone" required /></label>
        <label>ZIP<input v-model="form.zip" required /></label>
        <button type="submit">Add Student</button>
      </form>
    </div>

    <div class="card">
      <h2>Student Results</h2>
      <p v-if="loading">Loading students...</p>
      <p v-else-if="students.length === 0" class="empty">No students found.</p>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>ID</th><th>Phone</th><th>ZIP</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="student in students" :key="student._id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td>
              <td>{{ student.phone }}</td><td>{{ student.zip }}</td>
              <td><button class="danger" type="button" @click="removeStudent(student)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
