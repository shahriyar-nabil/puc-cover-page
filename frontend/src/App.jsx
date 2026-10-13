import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import CoverPageForm from './components/CoverPageForm.jsx'
// html2canvas and jspdf are deliberately NOT imported statically: they are
// heavy (~700KB) and only needed at export time, so they load on demand
// inside capturePdf / handleDownloadImage (see below).
import CoverPagePreview from './components/CoverPagePreview.jsx'
import AboutPage from './components/AboutPage.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import { facultyDepartments, departmentLineFor } from './data/departments.js'
import { makeTeacher } from './data/teachers.js'
import './App.css'

const STORAGE_KEY = 'cover-page-maker-data'
const QUALITY_KEY = 'cover-page-maker-quality'

// Fixed branding — sourced from the university's official site (puc.ac.bd).
// These are not editable by students; every cover page carries the same
// official logo, university name, and accent color.
// Asset URLs respect vite's base so the app also works under a subpath
// (e.g. GitHub Pages project sites), not just domain roots.
const asset = (name) => `${import.meta.env.BASE_URL}${name}`
const FIXED = {
  logo: asset('puc_logo.png'),
  aboutLogo: asset('logo.png'),
  universityName: 'Premier University Chittagong',
  accentColor: '#0b3d91',
}

const DEFAULT_DEPARTMENT = 'Department of Computer Science & Engineering'

const makeBlankData = () => ({
  department: DEFAULT_DEPARTMENT,
  reportType: 'Lab Report',
  courseCode: '',
  courseTitle: '',
  showReportNo: true,
  reportNo: '',
  reportName: '',
  submittedTo: [makeTeacher()],
  submittedToDept: departmentLineFor(DEFAULT_DEPARTMENT),
  showDates: true,
  dateOfPerformance: '',
  dateOfSubmission: '',
  studentName: '',
  studentId: '',
  semester: '',
  section: '',
  batch: '',
  showRemark: true,
  remark: '',
})

const KNOWN_DEPARTMENTS = facultyDepartments.flatMap((g) => g.departments.map((d) => d.name))

const STRING_KEYS = [
  'reportType', 'courseCode', 'courseTitle', 'reportNo', 'reportName',
  'submittedToDept', 'dateOfPerformance', 'dateOfSubmission', 'studentName',
  'studentId', 'semester', 'section', 'batch', 'remark',
]
const BOOL_KEYS = ['showReportNo', 'showDates', 'showRemark']

// localStorage may hold data from an older schema or a hand-edited value;
// never trust its shape, only its content.
function normalizeData(raw) {
  const blank = makeBlankData()
  if (!raw || typeof raw !== 'object') return blank
  const out = { ...blank }
  for (const k of STRING_KEYS) {
    if (typeof raw[k] === 'string') out[k] = raw[k]
  }
  for (const k of BOOL_KEYS) {
    if (typeof raw[k] === 'boolean') out[k] = raw[k]
  }
  if (KNOWN_DEPARTMENTS.includes(raw.department)) out.department = raw.department
  if (Array.isArray(raw.submittedTo) && raw.submittedTo.length > 0) {
    out.submittedTo = raw.submittedTo.map((t) => ({
      ...makeTeacher(),
      name: typeof t?.name === 'string' ? t.name : '',
      designation: typeof t?.designation === 'string' ? t.designation : '',
    }))
  } else if (typeof raw.submittedToName === 'string' || typeof raw.submittedToDesignation === 'string') {
    // Migrate the pre-array single-teacher schema.
    out.submittedTo = [{
      ...makeTeacher(),
      name: raw.submittedToName || '',
      designation: raw.submittedToDesignation || '',
    }]
  }
  return out
}

const QUALITY_LEVELS = [
  { label: 'Good', value: 'good', scale: 2, format: 'image/jpeg', jpegQuality: 0.5, desc: 'Smaller file' },
  { label: 'High', value: 'high', scale: 2, format: 'image/jpeg', jpegQuality: 0.8, desc: 'Balanced size & quality' },
  { label: 'Best', value: 'best', scale: 2, format: 'image/png', jpegQuality: 1, desc: 'Largest, lossless' },
]
const QUALITY_MAP = Object.fromEntries(QUALITY_LEVELS.map((q) => [q.value, q]))

// Display dates are free-typed as dd/mm/yyyy, so validate them as real
// calendar dates instead of trusting whatever digits were entered.
const parseDisplayDate = (value) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((value || '').trim())
  if (!m) return null
  const d = Number(m[1])
  const mo = Number(m[2])
  const y = Number(m[3])
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null
  const dt = new Date(y, mo - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null
}
const isValidDisplayDate = (value) => parseDisplayDate(value) !== null

// A4 in CSS px: CSS defines 1in = 96px, so 1mm = 96/25.4 px exactly.
const MM_TO_PX = 96 / 25.4
const PAGE_WIDTH_PX = 210 * MM_TO_PX
const PAGE_HEIGHT_PX = 297 * MM_TO_PX

function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? normalizeData(JSON.parse(saved)) : makeBlankData()
    } catch {
      return makeBlankData()
    }
  })
  const previewRef = useRef(null)
  const exportRef = useRef(null)
  const scaleWrapRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [view, setView] = useState('maker')
  const [blankMode, setBlankMode] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const [dialog, setDialog] = useState(null)
  // Which export is running ('pdf' | 'png' | 'blank' | null). While set, the
  // header buttons are disabled so double-clicks can't fire duplicate exports.
  const [exporting, setExporting] = useState(null)
  // Bumped on Reset so CoverPageForm remounts and its internal UI state
  // (custom-section / custom-report-type mode) re-initialises from the fresh
  // blank data instead of going stale.
  const [formKey, setFormKey] = useState(0)
  const [quality, setQuality] = useState(() => {
    try {
      return QUALITY_MAP[localStorage.getItem(QUALITY_KEY)]?.value || 'high'
    } catch {
      return 'high'
    }
  })
  const previewData = { ...data, ...FIXED }

  const askConfirm = (opts) => new Promise((resolve) => setDialog({ ...opts, resolve }))

  const closeDialog = (result) => {
    dialog?.resolve(result)
    setDialog(null)
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    localStorage.setItem(QUALITY_KEY, quality)
  }, [quality])

  useLayoutEffect(() => {
    const el = scaleWrapRef.current
    if (!el) return
    const update = () => {
      const available = el.clientWidth
      setScale(available < PAGE_WIDTH_PX ? Math.max(available / PAGE_WIDTH_PX, 0.25) : 1)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [view])

  // The page is a fixed A4 with overflow hidden, so extra teachers or a long
  // remark silently disappear from exports — warn instead of letting that happen.
  // Content height can also shift after this effect runs (webfonts swapping,
  // the logo finishing loading), so re-check on those too, not just on data.
  useLayoutEffect(() => {
    const el = previewRef.current
    if (!el) return
    let cancelled = false
    const check = () => {
      if (!cancelled) setOverflowing(el.scrollHeight > el.clientHeight + 4)
    }
    check()
    const raf = requestAnimationFrame(() => requestAnimationFrame(check))
    const img = el.querySelector('img')
    img?.addEventListener('load', check)
    document.fonts?.ready.then(check).catch(() => {})
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      img?.removeEventListener('load', check)
    }
  }, [data, view])

  const handleReset = async () => {
    const ok = await askConfirm({
      title: 'Reset all fields?',
      message: 'This clears everything you have typed and returns the form to a blank template. It cannot be undone.',
      confirmLabel: 'Reset everything',
      danger: true,
    })
    if (ok) {
      setData(makeBlankData())
      setFormKey((k) => k + 1)
    }
  }

  const showAlert = (title, message) =>
    setDialog({ title, message, confirmLabel: 'OK', alert: true })

  const missingFields = () => {
    const missing = []
    if (!data.courseCode.trim()) missing.push('Course Code')
    if (!data.courseTitle.trim()) missing.push('Course Title')
    data.submittedTo.forEach((t, i) => {
      if (!t.name.trim()) missing.push(data.submittedTo.length > 1 ? `Teacher ${i + 1} Name` : 'Teacher Name')
    })
    if (data.showDates) {
      if (!data.dateOfPerformance.trim()) {
        missing.push('Date of Performance')
      } else if (!isValidDisplayDate(data.dateOfPerformance)) {
        missing.push('Date of Performance (invalid date)')
      }
      if (!data.dateOfSubmission.trim()) {
        missing.push('Date of Submission')
      } else if (!isValidDisplayDate(data.dateOfSubmission)) {
        missing.push('Date of Submission (invalid date)')
      }
    }
    if (!data.studentName.trim()) missing.push('Name')
    if (!data.studentId.trim()) missing.push('ID')
    if (!data.semester) missing.push('Semester')
    if (!data.section.trim()) missing.push('Section')
    return missing
  }

  const confirmIfIncomplete = () => {
    const missing = missingFields()
    if (missing.length === 0) return Promise.resolve(true)
    return askConfirm({
      title: 'Some fields are still empty',
      message: 'These fields have not been filled in yet. You can continue, but they will appear blank on the cover page.',
      items: missing,
      confirmLabel: 'Continue anyway',
    })
  }

  // Capture/print always read from the dedicated off-screen export node
  // (exportRef), which is never touched by the on-screen responsive scale
  // transform. Toggling that scale right before capture used to race with
  // html2canvas's own layout measurement — especially on slower mobile
  // devices — producing overlapping, mis-measured text in the output.
  // The heavy libraries load on demand so the first page visit stays light.
  const renderExportCanvas = async () => {
    if (!exportRef.current) throw new Error('Export preview is not ready yet.')
    const q = QUALITY_MAP[quality]
    const { default: html2canvas } = await import('html2canvas')
    return html2canvas(exportRef.current, { scale: q.scale, useCORS: true })
  }

  const canvasToDataUrl = (canvas) => {
    const q = QUALITY_MAP[quality]
    return q.format === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', q.jpegQuality)
  }

  const capturePdf = async (filename) => {
    const canvas = await renderExportCanvas()
    const q = QUALITY_MAP[quality]
    const fmt = q.format === 'image/png' ? 'PNG' : 'JPEG'
    const { default: jsPDF } = await import('jspdf')
    const pdf = new jsPDF('p', 'mm', 'a4')
    pdf.addImage(canvasToDataUrl(canvas), fmt, 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight())
    pdf.save(filename)
  }

  const handleDownloadImage = async () => {
    if (exporting) return
    if (!(await confirmIfIncomplete())) return
    setExporting('png')
    try {
      const canvas = await renderExportCanvas()
      const ext = QUALITY_MAP[quality].format === 'image/png' ? 'png' : 'jpg'
      const link = document.createElement('a')
      link.download = `cover-page.${ext}`
      link.href = canvasToDataUrl(canvas)
      link.click()
    } catch (err) {
      console.error('PNG export failed:', err)
      showAlert('PNG export failed', 'Something went wrong while creating the image. Please try again — if it keeps failing, reload the page and retry.')
    } finally {
      setExporting(null)
    }
  }

  const handleDownloadPdf = async () => {
    if (exporting) return
    if (!(await confirmIfIncomplete())) return
    setExporting('pdf')
    try {
      await capturePdf('cover-page.pdf')
    } catch (err) {
      console.error('PDF export failed:', err)
      showAlert('PDF export failed', 'Something went wrong while creating the PDF. Please try again — if it keeps failing, reload the page and retry.')
    } finally {
      setExporting(null)
    }
  }

  // Prints just the cover page: print CSS hides the form/header/footer and
  // resets the on-screen zoom so the A4 page prints at full size.
  const handlePrint = async () => {
    if (exporting) return
    if (!(await confirmIfIncomplete())) return
    window.print()
  }

  // Renders the page with empty dotted lines instead of typed values, so
  // students can print it and fill in the details by hand.
  const handleDownloadBlankPdf = async () => {
    if (exporting) return
    setExporting('blank')
    setBlankMode(true)
    // Let the export node re-render in blank mode before capturing it.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    try {
      await capturePdf('cover-page-blank-template.pdf')
    } catch (err) {
      console.error('Blank template export failed:', err)
      showAlert('Export failed', 'Something went wrong while creating the blank template. Please try again.')
    } finally {
      setBlankMode(false)
      setExporting(null)
    }
  }

  return (
    <div className="app">
      <header className="app-header no-print">
        <div className="app-header-inner">
          <div className="app-header-left">
            <div className="app-brand">
              <span className="app-logo-dot" />
              <span className="app-brand-name">Cover Page Maker</span>
            </div>
            <nav className="app-nav">
              <button
                className={`app-nav-link ${view === 'maker' ? 'active' : ''}`}
                onClick={() => setView('maker')}
              >
                Maker
              </button>
              <button
                className={`app-nav-link ${view === 'about' ? 'active' : ''}`}
                onClick={() => setView('about')}
              >
                About
              </button>
            </nav>
          </div>
          {view === 'maker' && (
            <div className="app-header-right">
              <div className="app-quality">
                <span className="app-quality-label">Quality</span>
                <div className="app-quality-group">
                  {QUALITY_LEVELS.map((q) => (
                    <button
                      key={q.value}
                      className={`app-quality-btn ${quality === q.value ? 'active' : ''}`}
                      onClick={() => setQuality(q.value)}
                      title={q.desc}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="app-actions">
                <button
                  onClick={handleDownloadBlankPdf}
                  disabled={!!exporting}
                  title="Download an empty cover page with dotted lines, to print and fill in by hand"
                >
                  {exporting === 'blank' ? 'Working…' : 'Blank'}
                </button>
                <button onClick={handleDownloadImage} disabled={!!exporting}>
                  {exporting === 'png' ? 'Working…' : 'PNG'}
                </button>
                <button onClick={handlePrint} disabled={!!exporting} title="Print just the cover page">
                  Print
                </button>
                <button onClick={handleDownloadPdf} className="primary" disabled={!!exporting}>
                  {exporting === 'pdf' ? 'Working…' : 'PDF'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {view === 'about' ? (
        <AboutPage fixed={FIXED} onBack={() => setView('maker')} />
      ) : (
        <>
          <main className="app-main">
            <section className="app-form-panel no-print">
              <CoverPageForm key={formKey} data={data} fixed={FIXED} onChange={setData} onReset={handleReset} />
            </section>
            {overflowing && (
              <div className="app-overflow-warning no-print" role="alert">
                ⚠ The content is taller than one page and will be cut off in downloads.
                Remove a teacher or shorten the remark to fit.
              </div>
            )}
            <section className="app-preview-panel" ref={scaleWrapRef}>
              <div
                className="app-preview-scale-box"
                style={{ width: PAGE_WIDTH_PX * scale, height: PAGE_HEIGHT_PX * scale }}
              >
                <div
                  className="app-preview-scale-inner"
                  style={{ transform: `scale(${scale})`, width: PAGE_WIDTH_PX, height: PAGE_HEIGHT_PX }}
                >
                  <CoverPagePreview data={previewData} ref={previewRef} />
                </div>
              </div>
            </section>
          </main>

          <footer className="app-footer no-print">
            <p className="app-footer-line">
              Fill in the form above and the cover page below updates instantly. Nothing is uploaded — your details stay saved in this browser only.
            </p>
            <div className="app-footer-credit">
              <span className="app-footer-credit-dot" aria-hidden="true" />
              <span>
                Created by <strong>Shahriyar Nabil</strong>, a student of <strong>{FIXED.universityName}</strong>
              </span>
            </div>
            <p className="app-footer-contact">
              Found a bug or an issue? Mail us at{' '}
              <a href="mailto:baikka.testlab@gmail.com">baikka.testlab@gmail.com</a>
            </p>
          </footer>
        </>
      )}

      <ConfirmDialog
        open={!!dialog}
        title={dialog?.title}
        message={dialog?.message}
        items={dialog?.items}
        confirmLabel={dialog?.confirmLabel}
        danger={dialog?.danger}
        alert={dialog?.alert}
        onConfirm={() => closeDialog(true)}
        onCancel={() => closeDialog(false)}
      />

      {/* Always full-scale, off-screen. Used for PDF/PNG capture so exports
          never depend on the on-screen responsive zoom-to-fit — that
          decoupling is what fixes the mobile export bug. */}
      <div className="app-export-node" aria-hidden="true">
        <CoverPagePreview data={previewData} blank={blankMode} ref={exportRef} />
      </div>
    </div>
  )
}

export default App
