// Faculties and departments of Premier University Chittagong, collected from puc.ac.bd.
export const facultyDepartments = [
  {
    faculty: 'Faculty of Engineering',
    departments: [
      { name: 'Department of Computer Science & Engineering', code: 'CSE' },
      { name: 'Department of Electrical & Electronic Engineering', code: 'EEE' },
      { name: 'Department of Architecture', code: 'Arch' },
    ],
  },
  {
    faculty: 'Faculty of Business Studies',
    departments: [{ name: 'Department of Business Administration', code: 'BBA' }],
  },
  {
    faculty: 'Faculty of Law',
    departments: [{ name: 'Department of Law', code: 'Law' }],
  },
  {
    faculty: 'Faculty of Arts',
    departments: [
      { name: 'Department of English Language & Literature', code: 'DELL' },
      { name: 'Department of Fashion Design and Technology', code: 'FDT' },
    ],
  },
  {
    faculty: 'Faculty of Science',
    departments: [
      { name: 'Department of Mathematics', code: 'Mathematics' },
      { name: 'Department of Public Health', code: 'Public Health' },
    ],
  },
  {
    faculty: 'Faculty of Social Science',
    departments: [
      { name: 'Department of Economics', code: 'Economics' },
      { name: 'Department of Sociology and Sustainable Development', code: 'Sociology & SD' },
    ],
  },
]

export function departmentLineFor(departmentName) {
  for (const group of facultyDepartments) {
    const dept = group.departments.find((d) => d.name === departmentName)
    if (dept) return `Dept. of ${dept.code}, Premier University`
  }
  return ''
}
