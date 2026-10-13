import React from 'react'
import './AboutPage.css'

const AboutPage = ({ fixed, onBack }) => (
  <main className="about-page no-print">
    <div className="about-card">
      <img src={fixed.aboutLogo} alt="Cover Page Maker logo" className="about-logo" />
      <h1>Cover Page Maker</h1>
      <p className="about-lede">
        A free tool that generates a print-ready cover page for lab reports, assignments,
        and other coursework at <strong>{fixed.universityName}</strong> — fill in your
        details once and download a properly formatted page every time.
      </p>

      <div className="about-section">
        <h2>What it does</h2>
        <p>
          The university's official logo, name, and branding are built in and locked, so
          every cover page stays consistent. Everything else — department, course info,
          report type, teachers, dates, and student details — is fully editable to match
          your specific submission.
        </p>
      </div>

      <div className="about-section">
        <h2>Your data stays yours</h2>
        <p>
          Nothing you type is uploaded anywhere. Your entries are saved only in this
          browser's local storage so the form remembers your details the next time you
          visit, and are cleared if you use the Reset button.
        </p>
      </div>

      <div className="about-section">
        <h2>Export options</h2>
        <ul className="about-list">
          <li>Download as a PDF, ready to attach, submit online, or print yourself</li>
          <li>Download as a PNG image</li>
          <li>Download a blank template with dotted write-on lines, for filling in by hand</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>Found a bug?</h2>
        <p>
          If something looks wrong or stops working, mail us at{' '}
          <a href="mailto:baikka.testlab@gmail.com">baikka.testlab@gmail.com</a>{' '}
          with what you were doing and what happened.
        </p>
      </div>

      <div className="about-section about-disclaimer">
        <h2>Disclaimer</h2>
        <p>
          This is an independent, student-built tool and is not owned, operated, or
          officially endorsed by {fixed.universityName}. The university's logo and name
          are used only to help students produce cover pages in the correct format, and
          do not imply any affiliation with or approval from the university.
        </p>
      </div>

      <p className="about-credit">Created by <strong>Shahriyar Nabil</strong>, a student of {fixed.universityName}.</p>

      <button className="about-back" onClick={onBack}>
        ← Back to Cover Page Maker
      </button>
    </div>

  </main>
)

export default AboutPage
