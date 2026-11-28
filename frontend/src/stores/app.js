import { defineStore } from 'pinia'
import { ref } from 'vue'

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Request failed.')
  return data
}

export const useAppStore = defineStore('app', () => {
  const students = ref([])
  const courses = ref([])
  const loading = ref(false)

  async function loadStudents(search = '') {
    loading.value = true
    try {
      const query = search ? `?search=${encodeURIComponent(search)}` : ''
      students.value = await request(`/api/students${query}`)
    } finally {
      loading.value = false
    }
  }

  async function addStudent(form) {
    const student = await request('/api/students', {
      method: 'POST',
      body: JSON.stringify(form)
    })
    await loadStudents()
    return student
  }

  async function deleteStudent(id) {
    await request(`/api/students/${id}`, { method: 'DELETE' })
    await loadStudents()
  }

  async function loadCourses() {
    loading.value = true
    try {
      courses.value = await request('/api/courses')
    } finally {
      loading.value = false
    }
  }

  async function addCourse(form) {
    const course = await request('/api/courses', {
      method: 'POST',
      body: JSON.stringify(form)
    })
    await loadCourses()
    return course
  }

  async function deleteCourse(id) {
    await request(`/api/courses/${id}`, { method: 'DELETE' })
    await loadCourses()
  }

  async function enroll(studentId, courseId) {
    return request('/api/enrollments', {
      method: 'POST',
      body: JSON.stringify({ studentId, courseId })
    })
  }

  async function getCourseStudents(courseId) {
    return request(`/api/courses/${courseId}/students`)
  }

  return {
    students, courses, loading,
    loadStudents, addStudent, deleteStudent,
    loadCourses, addCourse, deleteCourse,
    enroll, getCourseStudents
  }
})
