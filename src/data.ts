import Dexie, { type EntityTable } from 'dexie'

export type Role = 'Administrator' | 'Principal' | 'Teacher'

export type User = {
  id: number
  name: string
  email: string
  password: string
  role: Role
  active: boolean
}

export type Student = {
  id: number
  admissionNumber: string
  rollNumber: string
  name: string
  classId: number
  sectionId: number
  gender: 'Male' | 'Female'
  guardianName: string
  guardianPhone: string
  status: 'Active' | 'Inactive'
}

export type Teacher = {
  id: number
  employeeNumber: string
  name: string
  email: string
  phone: string
  subject: string
  status: 'Active' | 'Inactive'
}

export type SchoolClass = {
  id: number
  name: string
  numericLevel: number
}

export type Section = {
  id: number
  name: string
  classId: number
  classTeacherId?: number
  capacity: number
}

export type Subject = {
  id: number
  name: string
  code: string
  classId: number
}

export type SchoolProfile = {
  id: number
  name: string
  address: string
  phone: string
  email: string
  academicYear: string
}

class SchoolDatabase extends Dexie {
  users!: EntityTable<User, 'id'>
  students!: EntityTable<Student, 'id'>
  teachers!: EntityTable<Teacher, 'id'>
  classes!: EntityTable<SchoolClass, 'id'>
  sections!: EntityTable<Section, 'id'>
  subjects!: EntityTable<Subject, 'id'>
  schoolProfile!: EntityTable<SchoolProfile, 'id'>

  constructor() {
    super('SchoolManagementDemo')
    this.version(1).stores({
      users: '++id,email,role,active',
      students: '++id,admissionNumber,rollNumber,name,classId,sectionId,status',
      teachers: '++id,employeeNumber,name,email,status',
      classes: '++id,name,numericLevel',
      sections: '++id,name,classId,classTeacherId',
      subjects: '++id,name,code,classId',
      schoolProfile: '++id',
    })
  }
}

export const db = new SchoolDatabase()

export async function seedDatabase() {
  if (await db.users.count()) return

  await db.users.bulkAdd([
    { id: 1, name: 'Ayesha Khan', email: 'admin@school.demo', password: 'Admin@123', role: 'Administrator', active: true },
    { id: 2, name: 'Muhammad Tariq', email: 'principal@school.demo', password: 'Principal@123', role: 'Principal', active: true },
    { id: 3, name: 'Sara Ahmed', email: 'teacher@school.demo', password: 'Teacher@123', role: 'Teacher', active: true },
  ])
  await db.schoolProfile.add({
    id: 1,
    name: 'Green Valley School',
    address: 'Main Education Road, Lahore',
    phone: '+92 42 111 222 333',
    email: 'office@greenvalley.edu',
    academicYear: '2026-2027',
  })
  await db.classes.bulkAdd([
    { id: 1, name: 'Grade 8', numericLevel: 8 },
    { id: 2, name: 'Grade 9', numericLevel: 9 },
    { id: 3, name: 'Grade 10', numericLevel: 10 },
  ])
  await db.sections.bulkAdd([
    { id: 1, name: 'A', classId: 1, classTeacherId: 3, capacity: 35 },
    { id: 2, name: 'B', classId: 1, capacity: 35 },
    { id: 3, name: 'A', classId: 2, capacity: 35 },
    { id: 4, name: 'B', classId: 2, capacity: 35 },
    { id: 5, name: 'A', classId: 3, capacity: 35 },
  ])
  await db.subjects.bulkAdd([
    { id: 1, name: 'Mathematics', code: 'MATH', classId: 1 },
    { id: 2, name: 'English', code: 'ENG', classId: 1 },
    { id: 3, name: 'Science', code: 'SCI', classId: 1 },
    { id: 4, name: 'Mathematics', code: 'MATH', classId: 2 },
    { id: 5, name: 'Physics', code: 'PHY', classId: 2 },
  ])
  await db.teachers.bulkAdd([
    { id: 1, employeeNumber: 'EMP-001', name: 'Sara Ahmed', email: 'teacher@school.demo', phone: '+92 300 1000001', subject: 'Mathematics', status: 'Active' },
    { id: 2, employeeNumber: 'EMP-002', name: 'Usman Ali', email: 'usman@school.demo', phone: '+92 300 1000002', subject: 'Science', status: 'Active' },
    { id: 3, employeeNumber: 'EMP-003', name: 'Fatima Noor', email: 'fatima@school.demo', phone: '+92 300 1000003', subject: 'English', status: 'Active' },
  ])
  await db.students.bulkAdd([
    { id: 1, admissionNumber: 'STU-1001', rollNumber: '1', name: 'Ali Hassan', classId: 1, sectionId: 1, gender: 'Male', guardianName: 'Hassan Javed', guardianPhone: '+92 301 1111111', status: 'Active' },
    { id: 2, admissionNumber: 'STU-1002', rollNumber: '2', name: 'Amina Zahra', classId: 1, sectionId: 1, gender: 'Female', guardianName: 'Zahra Malik', guardianPhone: '+92 301 1111112', status: 'Active' },
    { id: 3, admissionNumber: 'STU-1003', rollNumber: '3', name: 'Hamza Raza', classId: 2, sectionId: 3, gender: 'Male', guardianName: 'Raza Khan', guardianPhone: '+92 301 1111113', status: 'Active' },
    { id: 4, admissionNumber: 'STU-1004', rollNumber: '4', name: 'Maryam Iqbal', classId: 2, sectionId: 3, gender: 'Female', guardianName: 'Iqbal Shah', guardianPhone: '+92 301 1111114', status: 'Active' },
    { id: 5, admissionNumber: 'STU-1005', rollNumber: '5', name: 'Omar Farooq', classId: 3, sectionId: 5, gender: 'Male', guardianName: 'Farooq Ahmed', guardianPhone: '+92 301 1111115', status: 'Active' },
  ])
}
