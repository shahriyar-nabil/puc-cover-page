import React, { forwardRef } from 'react'
import './CoverPagePreview.css'

// Dates are stored as display strings (dd/mm/yyyy). Very old saved data may
// still hold native yyyy-mm-dd values, so translate those; anything else
// passes through untouched.
const formatDate = (value) => {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value
}

const Row = ({ label, value, placeholder }) => (
  <div className="cp-row">
    <span className="cp-row-label">{label}</span>
    <span className="cp-row-colon">:</span>
    <span className={`cp-row-value ${!value ? 'cp-empty' : ''}`}>
      {value || placeholder || ''}
    </span>
  </div>
)

// Two empty underlines in blank mode, matching the printed reference layout.
const BLANK_TEACHERS = [{ id: 'blank-1' }, { id: 'blank-2' }]

const CoverPagePreview = forwardRef(function CoverPagePreview({ data, blank = false, id }, ref) {
  const {
    logo,
    universityName,
    department,
    reportType,
    courseCode,
    courseTitle,
    showReportNo,
    reportNo,
    reportName,
    submittedTo,
    submittedToDept,
    showDates,
    dateOfPerformance,
    dateOfSubmission,
    studentName,
    studentId,
    semester,
    section,
    batch,
    showRemark,
    remark,
    accentColor,
  } = data

  // In blank mode every hand-writable value becomes an nbsp so the row keeps
  // its text height and the dotted write-on line renders in the right place.
  const v = (value) => (blank ? ' ' : value)

  return (
    <div
      className={`cp-page ${blank ? 'cp-blank' : ''}`}
      style={{ '--accent': accentColor }}
      ref={ref}
      id={id}
    >
      <div className="cp-border">
        <span className="cp-corner cp-corner-tl" />
        <span className="cp-corner cp-corner-tr" />
        <span className="cp-corner cp-corner-bl" />
        <span className="cp-corner cp-corner-br" />

        <div className="cp-content">
          <div className="cp-header">
            {logo && <img src={logo} alt="Premier University Chittagong logo" className="cp-logo" />}
            <h1 className="cp-university">{universityName || 'Your University Name'}</h1>
            {department && <h2 className="cp-department">{department}</h2>}
            {reportType && <h3 className="cp-report-type">{reportType}</h3>}
          </div>

          <div className="cp-body">
            <Row label="Course Code" value={v(courseCode)} />
            <Row label="Course Title" value={v(courseTitle)} />

            {showReportNo && (
              <>
                <div className="cp-gap" />
                <Row label={`${reportType || 'Report'} No`} value={v(reportNo)} />
                <Row label={`${reportType || 'Report'} Name`} value={v(reportName)} />
              </>
            )}

            <div className="cp-gap" />
            <div className="cp-row">
              <span className="cp-row-label">Submitted To</span>
              <span className="cp-row-colon">:</span>
              <div className="cp-submitted-to">
                {(blank ? BLANK_TEACHERS : submittedTo).map((teacher) => (
                  <div key={teacher.id} className="cp-underline-value">
                    {blank ? ' ' : [teacher.name, teacher.designation].filter(Boolean).join(', ')}
                  </div>
                ))}
              </div>
            </div>
            {(blank || submittedToDept) && (
              <div className="cp-dept-line">
                {blank ? <span className="cp-write-line cp-dept-write-line" /> : submittedToDept}
              </div>
            )}

            {showDates && (
              <>
                <div className="cp-gap" />
                <Row label="Date of Performance" value={v(formatDate(dateOfPerformance))} />
                <Row label="Date of Submission" value={v(formatDate(dateOfSubmission))} />
              </>
            )}

            <div className="cp-gap" />
            <div className="cp-submitted-by-label">Submitted By:-</div>
            <Row label="Name" value={v(studentName)} />
            <Row label="ID" value={v(studentId)} />

            <div className="cp-triple-row">
              <span>Semester: {blank ? <span className="cp-write-line" /> : semester || '__'}</span>
              <span>Section: {blank ? <span className="cp-write-line" /> : section || '__'}</span>
              <span>Batch: {blank ? <span className="cp-write-line" /> : batch || '__'}</span>
            </div>

            {showRemark && (
              <div className="cp-remark-row">
                <span className="cp-row-label">Remark</span>
                <span className="cp-row-colon">:</span>
                <div className="cp-remark-box">{blank ? '' : remark}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

export default CoverPagePreview
