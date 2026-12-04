import { useCallback, useEffect, useState } from "react";
import "./App.css";

import {
  loginUser,
  registerUser,
  getInstitutions,
  submitVerification,
  getMyVerifications,
  getVerificationDetails,
  getVerificationHistory,
  updateVerification,
  uploadVerificationDocuments,
  downloadVerificationDocument,
  getVerificationDocument,
  getAdminVerifications,
  getAdminVerificationDetails,
  startVerificationReview,
  approveVerification,
  rejectVerification,
  requestMoreInformation,
} from "./services/api";

// ---------------- HELPERS ----------------

const unwrap = (r) => r?.data ?? r ?? {};
const getId = (x) => x?._id || x?.id;

const getName = (x) =>
  x?.personalDetails?.fullName ||
  x?.userId?.fullName ||
  x?.user?.fullName ||
  "Applicant";

const getEmail = (x) =>
  x?.contactDetails?.email ||
  x?.userId?.email ||
  x?.user?.email ||
  "";

const getRegistration = (x) =>
  x?.professionalDetails?.registrationId || "";

// Registration/student ID validation
// Allows letters, numbers and common separators.
// Rejects values containing only special characters.
const isValidRegistrationId = (value) =>
  /^[A-Za-z0-9][A-Za-z0-9./_-]*$/.test(
    String(value || "").trim()
  );

const getCollege = (x) =>
  x?.academicDetails?.collegeNameSnapshot ||
  x?.academicDetails?.collegeId?.name ||
  "—";

const DOCUMENT_TYPES = [
  { value: "IDENTITY", label: "Identity Proof" },
  { value: "MEDICAL_DEGREE", label: "Medical Degree / Certificate" },
  { value: "REGISTRATION_CERTIFICATE", label: "Registration Certificate" },
  { value: "STUDENT_ID", label: "Student ID" },
  { value: "OTHER", label: "Other Document" },
];

const SPECIALIZATIONS = [
  "General Medicine",
  "General Surgery",
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Dermatology",
  "Obstetrics & Gynecology",
  "Ophthalmology",
  "Psychiatry",
  "Radiology",
  "Anesthesiology",
  "Emergency Medicine",
  "Other",
];

function Status({ value }) {
  return (
    <span className={`status ${String(value).toLowerCase()}`}>
      {value?.replaceAll("_", " ") || "NOT VERIFIED"}
    </span>
  );
}

// ---------------- DOCUMENT DOWNLOAD ----------------

async function downloadDocument(verificationId, doc, token) {
  const blob = await downloadVerificationDocument(
    verificationId,
    getId(doc),
    token
  );

  const url = window.URL.createObjectURL(blob);
  const link = window.document.createElement("a");

  link.href = url;
  link.download = doc.originalName || "verification-document";

  window.document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}

// ---------------- DOCUMENT LIST ----------------

function DocumentList({ request, token, onError }) {
  const documents = request?.submittedDocuments || [];
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview?.url) {
        window.URL.revokeObjectURL(preview.url);
      }
    };
  }, [preview]);

  async function handlePreview(doc) {
    try {
      setPreviewLoading(true);
      onError("");

      const blob = await getVerificationDocument(
        getId(request),
        getId(doc),
        token
      );

      const url = window.URL.createObjectURL(blob);

      setPreview({
        url,
        mimeType: doc.mimeType,
        name: doc.originalName,
      });
    } catch (error) {
      onError(error.message);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleDownload(doc) {
    try {
      await downloadDocument(getId(request), doc, token);
    } catch (error) {
      onError(error.message);
    }
  }

  return (
    <section className="document-section">
      <h3>Verification Documents</h3>

      {documents.length === 0 ? (
        <p>No documents uploaded yet.</p>
      ) : (
        <div className="document-list">
          {documents.map((doc) => (
            <div className="document-item" key={getId(doc)}>
              <div>
                <strong>{doc.originalName}</strong>
                <p>
                  {DOCUMENT_TYPES.find(
                    (type) => type.value === doc.documentType
                  )?.label || "Other Document"}
                  {" · "}
                  {doc.size
                    ? `${(doc.size / (1024 * 1024)).toFixed(2)} MB`
                    : ""}
                </p>
              </div>

              <div className="document-actions">
                <button
                  type="button"
                  onClick={() => handlePreview(doc)}
                  disabled={previewLoading}
                >
                  {previewLoading ? "Loading..." : "Preview"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload(doc)}
                >
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div className="document-preview">
          <div className="section-heading">
            <h3>{preview.name}</h3>
            <button
              type="button"
              onClick={() => setPreview(null)}
            >
              Close Preview
            </button>
          </div>

          {preview.mimeType === "application/pdf" ? (
            <iframe
              src={preview.url}
              title={`Preview of ${preview.name}`}
              className="document-preview-frame"
            />
          ) : ["image/jpeg", "image/png"].includes(preview.mimeType) ? (
            <div className="document-image-preview">
              <img src={preview.url} alt={preview.name} />
            </div>
          ) : (
            <p>This document format cannot be previewed.</p>
          )}
        </div>
      )}
    </section>
  );
}



// ---------------- DOCUMENT UPLOAD FORM ----------------

function DocumentUploadForm({
  files,
  setFiles,
  documentType,
  setDocumentType,
  onUpload,
  loading,
  buttonText = "Upload Documents",
  submitOnParent = false,
  availableTypes = DOCUMENT_TYPES,
}) {
  function handleFiles(e) {
    const selectedFiles = Array.from(e.target.files || []);
    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];

    if (selectedFiles.length > 5) {
      alert("You can upload a maximum of 5 documents at a time.");
      e.target.value = "";
      setFiles([]);
      return;
    }

    const invalidFile = selectedFiles.find((file) => {
      const extension = file.name
        .substring(file.name.lastIndexOf("."))
        .toLowerCase();

      return (
        !allowedExtensions.includes(extension) ||
        file.size > 5 * 1024 * 1024
      );
    });

    if (invalidFile) {
      alert(
        "Only PDF, JPG, JPEG and PNG files up to 5 MB each are allowed."
      );
      e.target.value = "";
      setFiles([]);
      return;
    }

    setFiles(selectedFiles);
  }

  return (
    <div className="document-upload">
      <h3>Verification Documents</h3>

     <p className="info">
       Document upload is optional.
     </p>
  

      <label>
        Document Type
        <select
          value={documentType}
          onChange={(e) => setDocumentType(e.target.value)}
        >
          {availableTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Select Documents
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          multiple
          onChange={handleFiles}
        />
      </label>

      <small>
        PDF, JPG, JPEG or PNG. Maximum 5 files, 5 MB per file.
      </small>

      {files.length > 0 && (
        <div className="selected-files">
          <strong>Selected files:</strong>

          {files.map((file, index) => (
            <p key={`${file.name}-${index}`}>
              {file.name} — {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          ))}
        </div>
      )}

      {!submitOnParent && (
        <button
          type="button"
          className="primary"
          disabled={loading || files.length === 0}
          onClick={onUpload}
        >
          {loading ? "Uploading..." : buttonText}
        </button>
      )}
    </div>
  );
}



// ---------------- AUTHENTICATION ----------------

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response =
        mode === "login"
          ? await loginUser({ email, password })
          : await registerUser({ fullName, email, password });

      const data = unwrap(response);
      const token = data.token || response.token || data.accessToken;
      const user = data.user || response.user || {};

      if (!token) {
        throw new Error("Authentication token was not returned.");
      }

      localStorage.setItem("medverify_token", token);
      localStorage.setItem("medverify_user", JSON.stringify(user));

      onLogin(user, token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="brand">✚ MedVerify</div>

      <div className="auth-card">
        <h1>{mode === "login" ? "Welcome Back" : "Create Account"}</h1>
        <p>Medical Verification Portal</p>

        <div className="tabs">
          <button type="button" onClick={() => setMode("login")}>
            Login
          </button>
          <button type="button" onClick={() => setMode("register")}>
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Full Name
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              minLength="8"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="primary" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Register"}
          </button>
        </form>

        <small>
          New registrations create standard applicant accounts.
          Admin and Reviewer accounts must be assigned securely.
        </small>
      </div>
    </div>
  );
}

// ---------------- HEADER ----------------

function Header({ user, logout }) {
  return (
    <header className="header">
      <h2>✚ MedVerify</h2>

      <div>
        <span>{user?.fullName || user?.email}</span>
        <span className="role">{user?.role || "USER"}</span>
        <button onClick={logout}>Logout</button>
      </div>
    </header>
  );
}

// ---------------- APPLICANT PORTAL ----------------

function Applicant({ user, token }) {
  const [page, setPage] = useState("home");
  const [requests, setRequests] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [files, setFiles] = useState([]);
  const [documentType, setDocumentType] = useState(
    "REGISTRATION_CERTIFICATE"
  );

  const emptyForm = {
    verificationType: "DOCTOR",
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: "",
    registrationId: "",
    collegeId: "",
    course: "",
    specialization: "",
    otherSpecialization: "",
    graduationYear: "",
    registrationAuthority: "",
    hospitalName: "",
  };

  const [form, setForm] = useState(emptyForm);

  const change = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const loadData = useCallback(async () => {
    setError("");

    try {
      const [mine, institutionData] = await Promise.all([
        getMyVerifications(token),
        getInstitutions(),
      ]);

      const mineData = unwrap(mine);
      const instData = unwrap(institutionData);

      console.log("Institution API response:", institutionData);
      console.log("Unwrapped institution data:", instData);

      setRequests(
        Array.isArray(mineData)
          ? mineData
          : mineData.requests || []
      );

      setInstitutions(
        Array.isArray(instData)
          ? instData
          : instData.institutions || []
      );
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function submitApplication(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const nextFieldErrors = {};

    if (!isValidRegistrationId(form.registrationId)) {
      nextFieldErrors.registrationId =
        "Enter a valid ID using letters, numbers, and optional / - _ or . separators.";
    }

    setFieldErrors(nextFieldErrors);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    if (form.verificationType === "MEDICAL_STUDENT") {
      const year = Number(form.graduationYear);

      if (
        !form.graduationYear ||
        !Number.isInteger(year) ||
        year < 1900 ||
        year > 2100
      ) {
        setError(
          "Graduation year must be a whole number between 1900 and 2100."
        );
        return;
      }
    }
      if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
        setError("Enter a valid 10-digit Indian mobile number.");
        return;
      }
    setLoading(true);

    try {
       if (
        form.verificationType === "DOCTOR" &&
        form.specialization === "Other" &&
        !form.otherSpecialization.trim()
     ) {
        setError("Please specify your specialization.");
        setLoading(false);
        return;
      }
 
      const payload = {
        verificationType: form.verificationType,

        personalDetails: {
          fullName: form.fullName.trim(),
        },

        academicDetails: {
          collegeId: form.collegeId,
          course: form.course.trim(),
          ...(form.verificationType === "MEDICAL_STUDENT"
            ? { graduationYear: Number(form.graduationYear) }
            : {}),
        },

        professionalDetails: {
          registrationId: form.registrationId.trim(),
          ...(form.verificationType === "DOCTOR"
  ? {
      ...(form.specialization
        ? {
            specialization:
              form.specialization === "Other"
                ? form.otherSpecialization.trim()
                : form.specialization,
          }
        : {}),
    }
  : {}),

          ...(form.verificationType === "DOCTOR"
            ? {
                registrationAuthority:
                  form.registrationAuthority.trim(),

                ...(form.hospitalName.trim()
                  ? { hospitalName: form.hospitalName.trim() }
                  : {}),
              }
            : {}),
        },

        contactDetails: {
          email: form.email.trim(),
          phone: form.phone.trim(),
        },
      };

      const response = await submitVerification(
        payload,
        [],
        [],
        token
      );
      const data = unwrap(response);
      const createdRequest = data.request || data;
      const requestId = getId(createdRequest);

      let successMessage =
        response.message || "Application submitted successfully.";

      if (files.length > 0) {
        if (!requestId) {
          successMessage +=
            " The application was submitted, but its ID was not returned. Upload documents from application details.";
        } else {
          try {
            await uploadVerificationDocuments(
              requestId,
              files,
              documentType,
              token
            );

            successMessage += " Documents uploaded successfully.";
          } catch (uploadError) {
            successMessage +=
              ` Document upload failed: ${uploadError.message}. ` +
              "You can retry from application details.";
          }
        }
      }

      setMessage(successMessage);
      setFiles([]);
      setDocumentType("OTHER");
      setForm(emptyForm);
      setFieldErrors({});
      setPage("home");

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function openDetails(item) {
    setSelected(item);
    setPage("details");
    setError("");
    setMessage("");
    setFiles([]);

    try {
      const [details, audit] = await Promise.all([
        getVerificationDetails(getId(item), token),
        getVerificationHistory(getId(item), token),
      ]);

      const d = unwrap(details);
      const h = unwrap(audit);

      setSelected(d.request || d);
      setHistory(Array.isArray(h) ? h : h.history || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function resubmit(e) {
    e.preventDefault();

    if (
      form.registrationId &&
      !isValidRegistrationId(form.registrationId)
    ) {
      setError("Please enter a valid Registration / Student ID.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        personalDetails: {
          fullName: form.fullName || selected.personalDetails?.fullName,
        },

        academicDetails: {
          collegeId:
            form.collegeId ||
            selected.academicDetails?.collegeId?._id ||
            selected.academicDetails?.collegeId,

          course: form.course || selected.academicDetails?.course,

          ...(form.graduationYear
            ? { graduationYear: Number(form.graduationYear) }
            : {}),
        },

        professionalDetails: {
          registrationId:
            form.registrationId || getRegistration(selected),
        },
      };

      await updateVerification(getId(selected), payload, token);

      setMessage("Information resubmitted successfully.");
      setPage("home");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function uploadAdditionalDocuments() {
    if (!selected || files.length === 0) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await uploadVerificationDocuments(
        getId(selected),
        files,
        documentType,
        token
      );

      setMessage("Documents uploaded successfully.");
      setFiles([]);

      const response = await getVerificationDetails(
        getId(selected),
        token
      );

      const data = unwrap(response);
      setSelected(data.request || data);

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const colleges = institutions.filter((i) =>
    ["COLLEGE", "UNIVERSITY"].includes(
      String(i.type || "").toUpperCase()
    )
  );

  const medicalCouncils = institutions.filter(
    (i) =>
      String(i.type || "").toUpperCase() === "MEDICAL_COUNCIL"
  );

  return (
    <>
      <main className="container">
        <div className="heading">
          <div>
            <h1>Applicant Dashboard</h1>
            <p>Manage your medical verification applications.</p>
          </div>

          <button
            className="primary"
            onClick={() => {
              setForm(emptyForm);
              setFiles([]);
              setDocumentType("OTHER");
              setMessage("");
              setError("");
              setFieldErrors({});
              setPage("new");
            }}
          >
            + New Application
          </button>
        </div>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {page === "home" && (
          <section className="card">
            <div className="section-heading">
              <h2>My Applications</h2>
              <button onClick={loadData}>Refresh</button>
            </div>

            {requests.length === 0 ? (
              <p>No applications submitted yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Institution</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {requests.map((item) => (
                      <tr key={getId(item)}>
                        <td>{getName(item)}</td>
                        <td>{item.verificationType}</td>
                        <td>{getCollege(item)}</td>
                        <td>
                          <Status value={item.status} />
                        </td>
                        <td>
                          <button onClick={() => openDetails(item)}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {page === "new" && (
          <section className="card">
            <div className="section-heading">
              <h2>Verification Application</h2>
              <button onClick={() => setPage("home")}>Back</button>
            </div>

            <form className="form-grid" onSubmit={submitApplication}>
              <label className="wide">
                Verification Type
                <select
  value={form.verificationType}
  onChange={(e) => {
    const verificationType = e.target.value;

    change("verificationType", verificationType);

    setDocumentType(
      verificationType === "DOCTOR"
        ? "REGISTRATION_CERTIFICATE"
        : "STUDENT_ID"
    );

    setFiles([]);
  }}
>
  <option value="DOCTOR">Doctor</option>
  <option value="MEDICAL_STUDENT">Medical Student</option>
</select>
              </label>

              <label>
                Full Name *
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => change("fullName", e.target.value)}
                />
              </label>

              <label>
                Email *
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => change("email", e.target.value)}
                />
              </label>

              <label>
                Phone
                <input
                   type="tel"
                   inputMode="numeric"
                   maxLength={10}
                   value={form.phone}
                   placeholder="Enter 10-digit mobile number"
                   onchange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      change("phone", value);
                    }}
                  />

                 {form.phone.length > 0 && !/^[6-9]\d{9}$/.test(form.phone) && (
                   <small className="error">
                     Enter a valid 10-digit Indian mobile number.
                  </small>
                 )}
               </label>
              <label>
                Registration / Student ID *
                <input
                  required
                  value={form.registrationId}
                  aria-invalid={Boolean(fieldErrors.registrationId)}
                  aria-describedby={
                    fieldErrors.registrationId
                      ? "registration-id-error"
                      : undefined
                  }
                  onChange={(e) => {
                    const value = e.target.value;

                    change("registrationId", value);

                    setFieldErrors((previous) => ({
                      ...previous,
                      registrationId:
                        value.trim() && !isValidRegistrationId(value)
                          ? "Use letters and/or numbers. Only / - _ and . are allowed as separators."
                          : "",
                    }));
                  }}
                />

                {fieldErrors.registrationId && (
                  <small
                    id="registration-id-error"
                    className="error"
                    role="alert"
                  >
                    {fieldErrors.registrationId}
                  </small>
                )}
              </label>

              <label className="wide">
                Medical College / University *
                <select
                  required
                  value={form.collegeId}
                  onChange={(e) =>
                    change("collegeId", e.target.value)
                  }
                >
                  <option value="">
                    Select Medical College / University
                  </option>

                  {colleges.map((i) => (
                    <option key={i._id} value={i._id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Course / Degree *
                <input
                  required
                  value={form.course}
                  onChange={(e) => change("course", e.target.value)}
                />
              </label>

              {form.verificationType === "MEDICAL_STUDENT" && (
               <label>
                 Expected Graduation Year *
                <input
                  type="number"
                  min="1900"
                  max="2100"
                  step="1"
                  required
                  value={form.graduationYear}
                  placeholder="Enter graduation year"
                  onChange={(e) => {
                    change("graduationYear", e.target.value);
                    setError("");
                 }}
               />

               {form.graduationYear &&
                 (
                   !Number.isInteger(Number(form.graduationYear)) ||
                   Number(form.graduationYear) < 1900 ||
                   Number(form.graduationYear) > 2100
                 ) && (
                   <small className="error">
                     Graduation year must be a whole number between 1900 and 2100.
                   </small>
                 )}
             </label>
            )}

              {form.verificationType === "DOCTOR" && (
                <>
                  <label>
  Specialization (Optional)
  <select
    value={form.specialization}
    onChange={(e) => change("specialization", e.target.value)}
  >
    <option value="">Select Specialization</option>
    {SPECIALIZATIONS.map((specialization) => (
      <option key={specialization} value={specialization}>
        {specialization}
      </option>
    ))}
  </select>
</label>

{form.specialization === "Other" && (
  <label>
    Specify Specialization
    <input
      value={form.otherSpecialization}
      onChange={(e) => change("otherSpecialization", e.target.value)}
      placeholder="Enter your specialization"
    />
  </label>
)}
                  <label>
                    Medical Council *
                    <select
                      required
                      value={form.registrationAuthority}
                      onChange={(e) =>
                        change("registrationAuthority", e.target.value)
                      }
                    >
                      <option value="">Select Medical Council</option>

                      {medicalCouncils.map((council) => (
                        <option
                          key={council._id}
                          value={council.name}
                        >
                          {council.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Hospital / Workplace (Optional)
                    <input
                      value={form.hospitalName}
                      onChange={(e) =>
                        change("hospitalName", e.target.value)
                      }
                      placeholder="Enter hospital name"
                    />
                  </label>
                </>
              )}

             <div className="wide">
                <DocumentUploadForm
                  files={files}
                  setFiles={setFiles}
                  documentType={documentType}
                  setDocumentType={setDocumentType}
                  loading={loading}
                  submitOnParent
                  availableTypes={DOCUMENT_TYPES}
                />
               <small>Document upload is optional. You can submit your application without attaching documents.</small>
          </div>
              <div className="wide">
                <button className="primary" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </section>
        )}

        {page === "details" && selected && (
          <section className="card">
            <div className="section-heading">
              <h2>Application Details</h2>
              <button onClick={() => setPage("home")}>Back</button>
            </div>

            <Status value={selected.status} />

            <div className="details-grid">
              <p><b>Name:</b> {getName(selected)}</p>
              <p><b>Email:</b> {getEmail(selected)}</p>
              <p>
                <b>Registration ID:</b> {getRegistration(selected)}
              </p>
              <p><b>Institution:</b> {getCollege(selected)}</p>
              <p>
                <b>Course:</b> {selected.academicDetails?.course}
              </p>
              <p>
                <b>Reviewer Comment:</b>{" "}
                {selected.reviewerComment || "—"}
              </p>
            </div>

            <DocumentList
              request={selected}
              token={token}
              onError={setError}
            />

            {["PENDING", "NEEDS_MORE_INFO"].includes(selected.status) && (
              <DocumentUploadForm
                files={files}
                setFiles={setFiles}
                documentType={documentType}
                setDocumentType={setDocumentType}
                onUpload={uploadAdditionalDocuments}
                loading={loading}
              />
            )}

            {selected.status === "NEEDS_MORE_INFO" && (
              <form className="form-grid" onSubmit={resubmit}>
                <h3 className="wide">Update Requested Information</h3>

                <label>
                  Full Name
                  <input
                    value={form.fullName || getName(selected)}
                    onChange={(e) =>
                      change("fullName", e.target.value)
                    }
                  />
                </label>

                <label>
                  Registration ID
                  <input
                    value={
                      form.registrationId || getRegistration(selected)
                    }
                    onChange={(e) =>
                      change("registrationId", e.target.value)
                    }
                  />
                </label>

                <label>
                  Course
                  <input
                    value={
                      form.course ||
                      selected.academicDetails?.course ||
                      ""
                    }
                    onChange={(e) => change("course", e.target.value)}
                  />
                </label>

                {selected.verificationType === "MEDICAL_STUDENT" && (
                  <label>
                    Graduation Year
                    <input
                      type="number"
                      value={
                        form.graduationYear ||
                        selected.academicDetails?.graduationYear ||
                        ""
                      }
                      onChange={(e) =>
                        change("graduationYear", e.target.value)
                      }
                    />
                  </label>
                )}

                <button
                  className="primary wide"
                  disabled={loading}
                >
                  Resubmit Information
                </button>
              </form>
            )}

            <h3>Verification History</h3>

            {history.map((h) => (
              <p key={h._id}>
                <b>{h.action}</b> — {h.reason} —{" "}
                {h.createdAt
                  ? new Date(h.createdAt).toLocaleString()
                  : ""}
              </p>
            ))}
          </section>
        )}
      </main>
    </>
  );
}

// ---------------- ADMIN / REVIEWER PORTAL ----------------


function Staff({ user, token }) {
  const [items, setItems] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    PENDING: 0,
    UNDER_REVIEW: 0,
    NEEDS_MORE_INFO: 0,
    VERIFIED: 0,
    REJECTED: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);

  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load institutions for the filter dropdown
  const loadInstitutions = useCallback(async () => {
    try {
      const response = await getInstitutions();
      const data = unwrap(response);

      setInstitutions(
        Array.isArray(data)
          ? data
          : data.institutions || []
      );
    } catch (err) {
      console.error("Institution loading failed:", err.message);
    }
  }, []);

  // Load reviewer queue with filters and pagination
  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters = {
        status,
        verificationType: type,
        collegeId,
        search,
        fromDate,
        toDate,
        page: pagination.page,
        limit: pagination.limit,
      };

      const response = await getAdminVerifications(filters, token);
      const data = unwrap(response);

      setItems(
        Array.isArray(data)
          ? data
          : data.requests || []
      );

      setCounts(
        data.counts || {
          total: 0,
          PENDING: 0,
          UNDER_REVIEW: 0,
          NEEDS_MORE_INFO: 0,
          VERIFIED: 0,
          REJECTED: 0,
        }
      );

      if (data.pagination) {
        setPagination((previous) => ({
          ...previous,
          ...data.pagination,
        }));
      }
    } catch (err) {
      setError(err.message || "Unable to load reviewer queue.");
    } finally {
      setLoading(false);
    }
  }, [
    status,
    type,
    collegeId,
    search,
    fromDate,
    toDate,
    pagination.page,
    pagination.limit,
    token,
  ]);

  useEffect(() => {
    loadInstitutions();
  }, [loadInstitutions]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  // Reset pagination when filters change
  function changeFilter(setter, value) {
    setter(value);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  async function openRequest(item) {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminVerificationDetails(
        getId(item),
        token
      );

      const data = unwrap(response);

      setSelected(data.request || data);
      setHistory(data.history || []);
      setReason("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function review(action) {
    if (!selected) return;

    if (
      ["reject", "info"].includes(action) &&
      !reason.trim()
    ) {
      setError("Please provide a reason.");
      return;
    }

    if (
      ["reject", "info"].includes(action) &&
      reason.trim().length > 1000
    ) {
      setError("Reason cannot exceed 1000 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const id = getId(selected);

      if (action === "start") {
        await startVerificationReview(id, token);
      }

      if (action === "approve") {
        await approveVerification(id, token);
      }

      if (action === "reject") {
        await rejectVerification(id, reason.trim(), token);
      }

      if (action === "info") {
        await requestMoreInformation(id, reason.trim(), token);
      }

      setSelected(null);
      setHistory([]);
      setReason("");

      await loadQueue();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const statuses = [
    "PENDING",
    "UNDER_REVIEW",
    "NEEDS_MORE_INFO",
    "VERIFIED",
    "REJECTED",
  ];

  const totalPages = Math.max(
    1,
    pagination.totalPages || 1
  );

  return (
    <main className="container">
      <div className="heading">
        <div>
          <h1>
            {user.role === "ADMIN"
              ? "Admin Dashboard"
              : "Reviewer Dashboard"}
          </h1>
          <p>Manage medical verification requests.</p>
        </div>

        <button onClick={loadQueue} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {/* SUMMARY CARDS */}
      <section className="card">
        <h2>Verification Summary</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(130px, 1fr))",
            gap: "12px",
          }}
        >
          {[
            { label: "Total Requests", value: counts.total },
            { label: "Pending", value: counts.PENDING },
            { label: "Under Review", value: counts.UNDER_REVIEW },
            { label: "Needs More Info", value: counts.NEEDS_MORE_INFO },
            { label: "Verified", value: counts.VERIFIED },
            { label: "Rejected", value: counts.REJECTED },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: "16px 10px",
                border: "1px solid #e4ebef",
                borderRadius: "10px",
                textAlign: "center",
                background: "#f9fcfc",
              }}
            >
              <p
                style={{
                  margin: "0 0 8px",
                  color: "#778894",
                  fontSize: "12px",
                }}
              >
                {item.label}
              </p>

              <h2 style={{ margin: 0, color: "#087b83" }}>
                {item.value ?? 0}
              </h2>
            </div>
          ))}
        </div>
      </section>

      {/* FILTERS AND QUEUE */}
      <section className="card">
        <h2>Verification Queue</h2>

        <div className="filters">
          <input
            placeholder="Search applicant, email or registration ID"
            value={search}
            onChange={(e) =>
              changeFilter(setSearch, e.target.value)
            }
          />

          <select
            value={status}
            onChange={(e) =>
              changeFilter(setStatus, e.target.value)
            }
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) =>
              changeFilter(setType, e.target.value)
            }
          >
            <option value="">All Types</option>
            <option value="DOCTOR">Doctor</option>
            <option value="MEDICAL_STUDENT">
              Medical Student
            </option>
          </select>

          <select
            value={collegeId}
            onChange={(e) =>
              changeFilter(setCollegeId, e.target.value)
            }
          >
            <option value="">All Institutions</option>

            {institutions
              .filter((institution) =>
                ["COLLEGE", "UNIVERSITY"].includes(
                  String(institution.type || "").toUpperCase()
                )
              )
              .map((institution) => (
                <option
                  key={institution._id}
                  value={institution._id}
                >
                  {institution.name}
                </option>
              ))}
          </select>

          <label>
            From Date
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) =>
                changeFilter(setFromDate, e.target.value)
              }
            />
          </label>

          <label>
            To Date
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) =>
                changeFilter(setToDate, e.target.value)
              }
            />
          </label>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "15px",
          }}
        >
          <button
            onClick={() => {
              setStatus("");
              setType("");
              setCollegeId("");
              setSearch("");
              setFromDate("");
              setToDate("");
              setPagination((previous) => ({
                ...previous,
                page: 1,
              }));
            }}
          >
            Clear Filters
          </button>

          <label style={{ margin: 0, minWidth: "130px" }}>
            Rows per page
            <select
              value={pagination.limit}
              onChange={(e) =>
                setPagination((previous) => ({
                  ...previous,
                  page: 1,
                  limit: Number(e.target.value),
                }))
              }
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
        </div>

        {loading && <p>Loading verification requests...</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Type</th>
                <th>Institution</th>
                <th>Registration ID</th>
                <th>Status</th>
                <th>Submitted Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    No verification requests found.
                  </td>
                </tr>
              )}

              {items.map((item) => (
                <tr key={getId(item)}>
                  <td>{getName(item)}</td>
                  <td>{item.verificationType?.replaceAll("_", " ")}</td>
                  <td>{getCollege(item)}</td>
                  <td>{getRegistration(item)}</td>
                  <td>
                    <Status value={item.status} />
                  </td>
                  <td>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <button
                      disabled={loading}
                      onClick={() => openRequest(item)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px",
          }}
        >
          <span style={{ fontSize: "13px", color: "#778894" }}>
            Page {pagination.page} of {totalPages}
            {" · "}
            {pagination.total ?? 0} requests
          </span>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              disabled={loading || pagination.page <= 1}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page - 1,
                }))
              }
            >
              Previous
            </button>

            <button
              disabled={loading || pagination.page >= totalPages}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page + 1,
                }))
              }
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* REVIEW DETAILS */}
      {selected && (
        <section className="card">
          <div className="section-heading">
            <h2>Review Application</h2>

            <button
              onClick={() => {
                setSelected(null);
                setHistory([]);
                setReason("");
              }}
            >
              Close
            </button>
          </div>

          <Status value={selected.status} />

          <div className="details-grid">
            <p><b>Name:</b> {getName(selected)}</p>
            <p><b>Email:</b> {getEmail(selected)}</p>
            <p>
              <b>Registration ID:</b> {getRegistration(selected)}
            </p>
            <p><b>Institution:</b> {getCollege(selected)}</p>
            <p>
              <b>Course:</b>{" "}
              {selected.academicDetails?.course || "—"}
            </p>
            {selected.verificationType === "DOCTOR" && (
  <p>
    <b>Specialization:</b>{" "}
    {selected.professionalDetails?.specialization || "—"}
  </p>
)}
            <p>
              <b>Submitted:</b>{" "}
              {selected.createdAt
                ? new Date(selected.createdAt).toLocaleString()
                : "—"}
            </p>
          </div>

          <DocumentList
            request={selected}
            token={token}
            onError={setError}
          />

          <label>
            Reviewer Comment / Reason
            <textarea
              rows="3"
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter a reason for rejection or additional information..."
            />
          </label>

          <div className="review-actions">
            {selected.status === "PENDING" && (
              <button
                disabled={loading}
                onClick={() => review("start")}
              >
                Start Review
              </button>
            )}

            {selected.status === "UNDER_REVIEW" && (
              <>
                <button
                  className="primary"
                  disabled={loading}
                  onClick={() => review("approve")}
                >
                  Approve / Verify
                </button>

                <button
                  disabled={loading}
                  onClick={() => review("reject")}
                >
                  Reject
                </button>

                <button
                  disabled={loading}
                  onClick={() => review("info")}
                >
                  Request Information
                </button>
              </>
            )}
          </div>

          <h3>Audit History</h3>

          {history.length === 0 ? (
            <p>No audit history available.</p>
          ) : (
            history.map((h) => (
              <div
                key={h._id}
                style={{
                  padding: "12px",
                  marginBottom: "8px",
                  background: "#f7fbfc",
                  borderRadius: "8px",
                  border: "1px solid #e4ebef",
                }}
              >
                <b>{h.action?.replaceAll("_", " ")}</b>

                <p style={{ margin: "6px 0", fontSize: "13px" }}>
                  {h.reason || "—"}
                </p>

                <small style={{ color: "#778894" }}>
                  {h.actorUserId?.fullName
                    ? `By ${h.actorUserId.fullName} · `
                    : ""}
                  {h.createdAt
                    ? new Date(h.createdAt).toLocaleString()
                    : ""}
                </small>
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}


// ---------------- MAIN APPLICATION ----------------

export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("medverify_token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("medverify_user"));
    } catch {
      return null;
    }
  });

  function logout() {
    localStorage.removeItem("medverify_token");
    localStorage.removeItem("medverify_user");
    setToken(null);
    setUser(null);
  }

  if (!token) {
    return (
      <Auth
        onLogin={(u, t) => {
          setUser(u);
          setToken(t);
        }}
      />
    );
  }

  const role = String(user?.role || "USER").toUpperCase();

  return (
    <>
      <Header user={user} logout={logout} />

      {role === "ADMIN" || role === "REVIEWER" ? (
        <Staff user={user || { role }} token={token} />
      ) : (
        <Applicant user={user || {}} token={token} />
      )}
    </>
  );
}