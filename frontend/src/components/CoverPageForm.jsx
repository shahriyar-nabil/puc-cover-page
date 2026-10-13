import React, { useId, useState } from 'react'
import { facultyDepartments, departmentLineFor } from '../data/departments.js'
import { makeTeacher } from '../data/teachers.js'
import './CoverPageForm.css'

// A <label> that directly wraps its control makes the whole label box —
// including padding, gaps, and the text itself — activate that control on
// tap. On mobile that means tapping near (not on) a date/select field can
// pop its native picker open unexpectedly. Splitting the label (via
// htmlFor/id) from a plain, non-interactive wrapper div fixes that: only
// the actual control responds to taps, while the label text still focuses
// it for accessibility.
const Field = ({ label, id, ...props }) => {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className="cf-field">
      <label htmlFor={fieldId}>{label}</label>
      <input id={fieldId} {...props} />
    </div>
  )
}

const SelectField = ({ label, id, children, value, onChange, className }) => {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className={`cf-field ${className || ''}`}>
      <label htmlFor={fieldId}>{label}</label>
      <div className="cf-select-wrap">
        <select id={fieldId} value={value} onChange={onChange}>
          {children}
        </select>
        <svg className="cf-select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  )
}

// Typing digits builds a dd/mm/yyyy display value; the invisible native
// date input overlaid on top of it opens the platform's calendar picker
// without taking over the field's visible formatting.
const formatTyped = (raw) => {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  const d = digits.slice(0, 2)
  const m = digits.slice(2, 4)
  const y = digits.slice(4, 8)
  return [d, m, y].filter(Boolean).join('/')
}

const displayToNative = (display) => {
  const [d, m, y] = display.split('/')
  if (!d || !m || !y || y.length < 4) return ''
  return `${y}-${m}-${d}`
}

const nativeToDisplay = (native) => {
  const [y, m, d] = native.split('-')
  if (!y || !m || !d) return ''
  return `${d}/${m}/${y}`
}

const DateField = ({ label, value, onChange }) => {
  const fieldId = useId()
  return (
    <div className="cf-field">
      <label htmlFor={fieldId}>{label}</label>
      <div className="cf-date-wrap">
        <input
          id={fieldId}
          type="text"
          inputMode="numeric"
          placeholder="dd/mm/yyyy"
          maxLength={10}
          value={value}
          onChange={(e) => onChange(formatTyped(e.target.value))}
        />
        <input
          type="date"
          className="cf-date-native-overlay"
          aria-label={`Open calendar for ${label}`}
          value={displayToNative(value)}
          onChange={(e) => onChange(e.target.value ? nativeToDisplay(e.target.value) : '')}
        />
        <span className="cf-date-icon-visual" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </span>
      </div>
    </div>
  )
}

const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}

const SEMESTERS = Array.from({ length: 8 }, (_, i) => ordinal(i + 1))
const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F']
const REPORT_TYPES = [
  'Lab Report',
  'Assignment',
  'Term Paper',
  'Project Report',
  'Case Study',
  'Internship Report',
  'Presentation',
  'Tutorial',
  'Class Test',
  'Quiz',
  'Viva Voce',
  'Thesis / Dissertation',
]

const CoverPageForm = ({ data, fixed, onChange, onReset }) => {
  const [customSection, setCustomSection] = useState(
    !!data.section && !SECTIONS.includes(data.section)
  )
  const [customReportType, setCustomReportType] = useState(
    !!data.reportType && !REPORT_TYPES.includes(data.reportType)
  )
  const reportLabel = data.reportType || 'Report'

  const departmentId = useId()
  const reportTypeId = useId()
  const semesterId = useId()
  const sectionId = useId()
  const remarkId = useId()

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    onChange({ ...data, [key]: value })
  }

  const updateTeacher = (index, key, value) => {
    const submittedTo = data.submittedTo.map((t, i) => (i === index ? { ...t, [key]: value } : t))
    onChange({ ...data, submittedTo })
  }

  const addTeacher = () => {
    onChange({ ...data, submittedTo: [...data.submittedTo, makeTeacher()] })
  }

  const removeTeacher = (index) => {
    onChange({ ...data, submittedTo: data.submittedTo.filter((_, i) => i !== index) })
  }

  const handleSectionSelect = (e) => {
    const val = e.target.value
    if (val === '__custom__') {
      setCustomSection(true)
      onChange({ ...data, section: '' })
    } else {
      setCustomSection(false)
      onChange({ ...data, section: val })
    }
  }

  const handleReportTypeSelect = (e) => {
    const val = e.target.value
    if (val === '__custom__') {
      setCustomReportType(true)
      onChange({ ...data, reportType: '' })
    } else {
      setCustomReportType(false)
      onChange({ ...data, reportType: val })
    }
  }

  const handleDepartmentChange = (e) => {
    const department = e.target.value
    // Only auto-fill the department line if the student hasn't customized it —
    // a manual edit must survive a department switch.
    const isUntouched = !data.submittedToDept || data.submittedToDept === departmentLineFor(data.department)
    onChange({
      ...data,
      department,
      submittedToDept: isUntouched ? departmentLineFor(department) : data.submittedToDept,
    })
  }

  return (
    <div className="cf-form">
      <h2 className="cf-heading">Cover Page Details</h2>

      <div className="cf-section">
        <h3>University (Fixed)</h3>
        <div className="cf-fixed">
          <img src={fixed.logo} alt="University logo" className="cf-fixed-logo" />
          <div>
            <div className="cf-fixed-name">{fixed.universityName}</div>
            <div className="cf-fixed-hint">Logo, name, and accent color are fixed and cannot be changed.</div>
          </div>
          <span className="cf-fixed-swatch" style={{ background: fixed.accentColor }} />
        </div>
        <SelectField label="Department" id={departmentId} value={data.department} onChange={handleDepartmentChange}>
          <option value="" disabled>Select a department</option>
          {facultyDepartments.map((group) => (
            <optgroup key={group.faculty} label={group.faculty}>
              {group.departments.map((dept) => (
                <option key={dept.name} value={dept.name}>{dept.name}</option>
              ))}
            </optgroup>
          ))}
        </SelectField>
        <SelectField label="Report Type" id={reportTypeId} value={customReportType ? '__custom__' : data.reportType} onChange={handleReportTypeSelect}>
          <option value="" disabled>Select</option>
          {REPORT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
          <option value="__custom__">Custom…</option>
        </SelectField>
        {customReportType && (
          <input type="text" value={data.reportType} onChange={set('reportType')} placeholder="Enter report type" className="cf-custom-input" />
        )}
      </div>

      <div className="cf-section">
        <h3>Course Info</h3>
        <Field label="Course Code *" value={data.courseCode} onChange={set('courseCode')} placeholder="e.g. CSE 1102" />
        <Field label="Course Title *" value={data.courseTitle} onChange={set('courseTitle')} placeholder="e.g. Structured Programming Lab" />
      </div>

      <div className="cf-section">
        <label className="cf-toggle">
          <input type="checkbox" checked={data.showReportNo} onChange={set('showReportNo')} />
          <span className="cf-toggle-track">
            <span className="cf-toggle-thumb" />
          </span>
          <span className="cf-toggle-label-text">Include {reportLabel} No / Name</span>
        </label>
        {data.showReportNo && (
          <div className="cf-toggle-panel">
            <Field label={`${reportLabel} No`} value={data.reportNo} onChange={set('reportNo')} placeholder="e.g. 05" />
            <Field label={`${reportLabel} Name`} value={data.reportName} onChange={set('reportName')} placeholder="e.g. Sorting Algorithms" />
          </div>
        )}
      </div>

      <div className="cf-section">
        <h3>Submitted To</h3>
        {data.submittedTo.map((teacher, i) => (
          <div key={teacher.id ?? i} className="cf-teacher-row">
            <div className="cf-teacher-fields">
              <Field
                label={`Teacher ${i + 1} Name *`}
                value={teacher.name}
                onChange={(e) => updateTeacher(i, 'name', e.target.value)}
                placeholder="e.g. Dr. John Doe"
              />
              <Field
                label="Designation"
                value={teacher.designation}
                onChange={(e) => updateTeacher(i, 'designation', e.target.value)}
                placeholder="e.g. Assistant Professor"
              />
            </div>
            {data.submittedTo.length > 1 && (
              <button type="button" className="cf-teacher-remove" onClick={() => removeTeacher(i)} aria-label="Remove teacher">
                ✕
              </button>
            )}
          </div>
        ))}
        <button type="button" className="cf-add-teacher" onClick={addTeacher}>
          + Add another teacher
        </button>
        <Field
          label="Department Line (auto-filled, editable)"
          value={data.submittedToDept}
          onChange={set('submittedToDept')}
          placeholder="e.g. Dept. of CSE, Premier University"
        />
      </div>

      <div className="cf-section">
        <label className="cf-toggle">
          <input type="checkbox" checked={data.showDates} onChange={set('showDates')} />
          <span className="cf-toggle-track">
            <span className="cf-toggle-thumb" />
          </span>
          <span className="cf-toggle-label-text">Include Dates</span>
        </label>
        {data.showDates && (
          <div className="cf-dates-panel">
            <DateField
              label="Date of Performance *"
              value={data.dateOfPerformance}
              onChange={(v) => onChange({ ...data, dateOfPerformance: v })}
            />
            <div className="cf-dates-arrow" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </div>
            <DateField
              label="Date of Submission *"
              value={data.dateOfSubmission}
              onChange={(v) => onChange({ ...data, dateOfSubmission: v })}
            />
          </div>
        )}
      </div>

      <div className="cf-section">
        <h3>Submitted By</h3>
        <Field label="Name *" value={data.studentName} onChange={set('studentName')} placeholder="Your Name" />
        <Field label="ID *" value={data.studentId} onChange={set('studentId')} placeholder="Your Student ID" />
        <div className="cf-row3">
          <SelectField label="Semester *" id={semesterId} value={data.semester} onChange={set('semester')}>
            <option value="" disabled>Select</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>{sem}</option>
            ))}
          </SelectField>
          <div className="cf-field">
            <label htmlFor={sectionId}>Section *</label>
            <div className="cf-select-wrap">
              <select id={sectionId} value={customSection ? '__custom__' : data.section} onChange={handleSectionSelect}>
                <option value="" disabled>Select</option>
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
                <option value="__custom__">Custom…</option>
              </select>
              <svg className="cf-select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
            {customSection && (
              <input type="text" value={data.section} onChange={set('section')} placeholder="Enter section" className="cf-custom-input" />
            )}
          </div>
          <Field label="Batch" value={data.batch} onChange={set('batch')} placeholder="49th" />
        </div>
      </div>

      <div className="cf-section">
        <label className="cf-toggle">
          <input type="checkbox" checked={data.showRemark} onChange={set('showRemark')} />
          <span className="cf-toggle-track">
            <span className="cf-toggle-thumb" />
          </span>
          <span className="cf-toggle-label-text">Include Remark Box</span>
        </label>
        {data.showRemark && (
          <div className="cf-toggle-panel">
            <div className="cf-field">
              <label htmlFor={remarkId}>Remark</label>
              <textarea id={remarkId} rows={3} value={data.remark} onChange={set('remark')} />
            </div>
          </div>
        )}
      </div>

      <button className="cf-reset" type="button" onClick={onReset}>
        Reset All Fields
      </button>
    </div>
  )
}

export default CoverPageForm
