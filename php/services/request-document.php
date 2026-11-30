<?php
global $conn, $userId;
?>
<style>
    .doc-request-container {
        display: flex;
        flex-direction: column;
        gap: 25px;
    }

    .info-banner {
        background: #f5f5f5;
        border-left: 4px solid var(--primary-orange, #555555);
        padding: 16px 20px;
        border-radius: 8px;
        color: #555555;
        font-size: 0.95rem;
        line-height: 1.5;
    }

    .doc-grid-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 30px;
        align-items: flex-start;
    }

    .service-form-card {
        background: #ffffff;
        border: 1px solid #e1e4e8;
        border-radius: 10px;
        padding: 25px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    .doc-preview-card {
        background: #ffffff;
        border: 1.5px solid #eeeeee;
        border-radius: 10px;
        padding: 25px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
        position: sticky;
        top: 20px;
    }

    .doc-preview-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding-bottom: 15px;
        margin-bottom: 15px;
        border-bottom: 1px solid #f0f0f0;
    }

    .doc-preview-icon {
        font-size: 2rem;
        width: 48px;
        height: 48px;
        background: #eeeeee;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .doc-preview-title {
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--primary-orange, #555555);
        margin: 0;
    }

    .badge-fee {
        display: inline-block;
        background: #e8f5e9;
        color: #2e7d32;
        font-weight: 700;
        font-size: 0.85rem;
        padding: 4px 10px;
        border-radius: 20px;
        margin-top: 4px;
    }

    .badge-fee.free {
        background: #e3f2fd;
        color: #0277bd;
    }

    .req-list {
        list-style: none;
        padding: 0;
        margin: 12px 0;
    }

    .req-list li {
        padding: 6px 0;
        font-size: 0.9rem;
        color: #444;
        display: flex;
        align-items: flex-start;
        gap: 8px;
    }

    .req-list li::before {
        content: "✓";
        color: #28a745;
        font-weight: bold;
    }

    .meta-box {
        background: #fcfcfc;
        border: 1px solid #ebebeb;
        border-radius: 8px;
        padding: 12px 16px;
        margin-top: 15px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        font-size: 0.85rem;
    }

    .meta-box-item strong {
        display: block;
        color: #888;
        font-size: 0.75rem;
        text-transform: uppercase;
        margin-bottom: 2px;
    }

    .meta-box-item span {
        font-weight: 600;
        color: #333;
    }

    .purpose-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
    }

    .purpose-tag {
        background: #f0f2f5;
        border: 1px solid #d0d7de;
        border-radius: 12px;
        padding: 3px 10px;
        font-size: 0.78rem;
        color: #444;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .purpose-tag:hover {
        background: var(--primary-orange, #555555);
        color: white;
        border-color: var(--primary-orange, #555555);
    }

    .form-group {
        margin-bottom: 18px;
    }

    .inline-document-details {
        margin: 2px 0 18px;
        padding: 16px;
        border: 1px solid #ffe0b2;
        border-radius: 10px;
        background: #fffaf5;
    }

    .inline-document-heading {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid #f3dfc5;
    }

    .inline-document-heading > span:first-child {
        font-size: 1.7rem;
    }

    .inline-document-heading h3 {
        margin: 0 0 4px;
        color: var(--primary-orange, #555555);
        font-size: 1.05rem;
    }

    .inline-document-details p {
        margin: 12px 0;
        color: #555;
        font-size: 0.9rem;
        line-height: 1.5;
    }

    .inline-document-details h4 {
        margin: 0 0 6px;
        color: #1a1a1a;
        font-size: 0.9rem;
    }

    .inline-document-details .req-list {
        margin: 6px 0 10px;
    }

    .inline-document-meta {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        padding-top: 10px;
        border-top: 1px solid #f3dfc5;
        font-size: 0.82rem;
    }

    .inline-document-meta span {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .inline-document-meta strong {
        color: #888;
        font-size: 0.7rem;
        text-transform: uppercase;
    }

    .inline-document-meta b {
        color: #333;
    }

    .form-group label {
        display: block;
        font-weight: 600;
        color: #333;
        margin-bottom: 6px;
        font-size: 0.92rem;
    }

    .form-group select,
    .form-group input,
    .form-group textarea {
        width: 100%;
        padding: 10px 14px;
        border: 1.5px solid #d0d7de;
        border-radius: 6px;
        font-size: 0.95rem;
        font-family: inherit;
        transition: border 0.2s ease;
    }

    .form-group select:focus,
    .form-group input:focus,
    .form-group textarea:focus {
        outline: none;
        border-color: var(--primary-orange, #555555);
        box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.12);
    }

    .file-upload-wrapper {
        border: 2px dashed #d0d7de;
        padding: 15px;
        border-radius: 8px;
        text-align: center;
        background: #fafbfc;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .file-upload-wrapper:hover {
        border-color: var(--primary-orange, #555555);
        background: #fffbf7;
    }

    .file-upload-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px;
        align-items: stretch;
    }

    .request-camera-button {
        border: 1px solid var(--primary-orange, #555555);
        border-radius: 8px;
        padding: 10px 16px;
        background: #fff;
        color: var(--primary-orange, #555555);
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
    }

    .request-camera-button:hover {
        background: #fff1df;
    }

    .request-id-camera-panel {
        margin-top: 10px;
        padding: 12px;
        border: 1px solid #f3d8ab;
        border-radius: 10px;
        background: #fffaf5;
    }

    .request-id-camera-panel video {
        display: block;
        width: 100%;
        max-height: 320px;
        aspect-ratio: 4 / 3;
        object-fit: cover;
        border-radius: 8px;
        background: #111827;
    }

    .btn-submit-request {
        background: var(--primary-orange, #555555);
        color: white;
        border: none;
        padding: 12px 28px;
        font-size: 1rem;
        font-weight: 700;
        border-radius: 6px;
        cursor: pointer;
        width: 100%;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }

    .btn-submit-request:hover {
        background: var(--dark-orange, #424242);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    @media (max-width: 860px) {
        .doc-grid-layout {
            grid-template-columns: 1fr;
        }

        .doc-preview-card {
            position: static;
        }
    }

    @media (max-width: 600px) {
        .service-form-card,
        .doc-preview-card,
        .track-search-card {
            padding: 16px;
        }

        .meta-box {
            grid-template-columns: 1fr;
        }

        .form-row {
            display: block !important;
        }

        .file-upload-row {
            grid-template-columns: 1fr;
        }

        .request-camera-button {
            width: 100%;
            min-height: 44px;
        }
    }

    .identity-gate-box {
        background: #fffaf5;
        border: 1px solid #f3d8ab;
        border-radius: 12px;
        padding: 16px;
        margin-top: 12px;
    }

    .request-identity-check h4 {
        margin: 0 0 6px;
        color: #c65d13;
    }

    .request-verification-instructions {
        margin: 0 0 12px;
        color: #5b6472;
        font-size: 0.9rem;
        line-height: 1.5;
    }

    .request-video-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 4 / 3;
        min-height: 360px;
        background: #121b20;
        border-radius: 8px;
        overflow: hidden;
        margin-bottom: 10px;
    }

    .request-video-wrap video {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        background: #111827;
    }

    .request-face-guide {
        position: absolute;
        top: 50%;
        left: 50%;
        width: min(70%, 280px);
        aspect-ratio: 1;
        border: 2px solid rgba(255, 255, 255, 0.85);
        border-radius: 50%;
        transform: translate(-50%, -50%);
        pointer-events: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .request-verification-group:has(#requestVerificationStatus.error) .request-face-guide {
        border-color: #dc2626;
        box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.22);
    }

    .request-verification-group:has(#requestVerificationStatus.verified) .request-face-guide {
        animation: request-face-guide-verified 1s ease-out forwards;
    }

    @keyframes request-face-guide-verified {
        0%, 82% {
            border-color: #16a34a;
            box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.24);
        }
        100% {
            border-color: rgba(255, 255, 255, 0.85);
            box-shadow: none;
        }
    }

    .request-liveness-challenge {
        margin: 10px 0 0;
        padding: 10px 12px;
        background: #16242d;
        border-radius: 8px;
        color: #fff;
        font-weight: 700;
        line-height: 1.4;
    }

    .request-face-match-indicator {
        display: grid;
        grid-template-columns: 1fr auto;
        align-items: center;
        gap: 6px 12px;
        margin-top: 12px;
        color: #475569;
        font-size: 0.86rem;
    }

    .request-face-match-indicator progress {
        grid-column: 1 / -1;
        width: 100%;
        height: 12px;
        accent-color: #16a34a;
    }

    .request-face-match-indicator progress.below-threshold {
        accent-color: #dc2626;
    }

    .request-face-match-indicator output {
        font-weight: 700;
    }

    .request-face-match-indicator small {
        grid-column: 1 / -1;
        line-height: 1.4;
    }

    .request-orientation-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
        color: #475569;
        font-size: 0.85rem;
    }

    .request-orientation-controls button {
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        color: #334155;
        padding: 5px 9px;
        cursor: pointer;
    }

    .request-orientation-controls button.active {
        background: #16242d;
        border-color: #16242d;
        color: #fff;
    }

    .request-verification-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 10px;
         margin-top: 10px;
    }

    .request-verification-actions button {
        min-height: 42px;
        padding: 10px 16px;
        border-radius: 8px;
        font-weight: 700;
    }

    .request-verification-actions button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .request-verification-status {
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        color: #475569;
        padding: 10px 12px;
        line-height: 1.5;
        min-height: 44px;
    }

    .request-verification-status.success {
        background: rgba(34, 197, 94, 0.08);
        border-color: rgba(34, 197, 94, 0.3);
        color: #166534;
    }

    .request-verification-status.success::before {
        content: "✓";
        display: inline-grid;
        width: 20px;
        height: 20px;
        margin-right: 8px;
        border-radius: 50%;
        background: #16a34a;
        color: #fff;
        font-size: 0.8rem;
        line-height: 1;
        place-items: center;
        vertical-align: middle;
    }

    .request-verification-status.verified {
        background: #ecfdf3;
        border-color: #86efac;
        color: #166534;
        font-weight: 700;
    }

    .request-verification-status.error {
        background: rgba(239, 68, 68, 0.08);
        border-color: rgba(239, 68, 68, 0.25);
        color: #991b1b;
    }

    @media (max-width: 700px) {
        .identity-gate-box {
            padding: 12px;
        }

        .request-video-wrap {
            min-height: 280px;
        }

        .request-verification-actions {
            display: grid;
            grid-template-columns: 1fr;
        }

        .request-verification-actions button {
            width: 100% !important;
        }

        .request-orientation-controls {
            justify-content: center;
        }

        .request-id-fields {
            grid-template-columns: 1fr;
        }

        .inline-document-meta {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 480px) {
        .service-form-card {
            padding: 14px 12px;
        }

        .inline-document-details {
            padding: 13px;
        }

        .request-video-wrap {
            min-height: 250px;
        }

        .request-liveness-challenge {
            font-size: 0.86rem;
        }
    }
</style>

<script src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
<form id="docRequestForm" method="post" enctype="multipart/form-data" novalidate>
                <input type="hidden" name="action" value="submit_request">
                <input type="hidden" id="selectedDocName" name="doc_name" value="">
                <input type="hidden" id="selectedFeeAmount" name="fee_amount" value="0">

                <div class="form-group">
                    <label for="docSelect">Select Document to Request *</label>
                    <select id="docSelect" name="doc_type" required>
                        <option value="">-- Choose a Barangay Document --</option>
                        <optgroup label="Clearances & Certifications">
                            <option value="barangay-clearance" selected>Barangay Clearance</option>
                            <option value="certificate-of-residency">Certificate of Residency</option>
                            <option value="certificate-of-indigency">Certificate of Indigency</option>
                            <option value="good-moral">Certificate of Good Moral Character</option>
                            <option value="low-income">Certificate of Low Income</option>
                            <option value="cohabitation">Certificate of Cohabitation (Live-In)</option>
                            <option value="guardianship">Certificate of Guardianship</option>
                            <option value="solo-parent">Solo Parent Endorsement / Certification</option>
                        </optgroup>
                        <optgroup label="Employment & Identification">
                            <option value="first-time-jobseeker">First Time Jobseeker Certificate (RA 11261 - Free)</option>
                            <option value="barangay-id">Barangay Resident ID Card</option>
                        </optgroup>
                        <optgroup label="Business & Construction Permits">
                            <option value="business-clearance">Barangay Business Clearance / Permit</option>
                            <option value="construction-permit">Barangay Construction / Renovation Permit</option>
                        </optgroup>
                    </select>
                </div>

                <div class="form-group">
                    <label for="docPurpose">Purpose of Request (Required)</label>
                    <input type="text" id="docPurpose" name="purpose" required placeholder="e.g. Local Employment, Bank Requirement, NBI Clearance">
                    <div class="purpose-tags">
                        <span class="purpose-tag" data-text="Local Employment">💼 Employment</span>
                        <span class="purpose-tag" data-text="Police / NBI Clearance">👮 NBI/Police</span>
                        <span class="purpose-tag" data-text="Bank Account Opening">🏦 Bank Account</span>
                        <span class="purpose-tag" data-text="School / Scholarship Enrollment">🎓 School/Scholarship</span>
                        <span class="purpose-tag" data-text="Medical / Financial Assistance">🏥 Medical Aid</span>
                        <span class="purpose-tag" data-text="Business Registration">🏢 Business Permit</span>
                    </div>
                </div>

                <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="form-group">
                        <label for="docCopies">Number of Copies</label>
                        <select id="docCopies" name="copies">
                            <option value="1">1 Original Copy</option>
                            <option value="2">2 Copies</option>
                            <option value="3">3 Copies</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="pickupPref">Preferred Processing</label>
                        <input type="text" value="Standard (1-2 Days)" disabled style="background: #f2f2f2;">
                    </div>
                </div>

                <section class="inline-document-details" aria-live="polite">
                    <div class="inline-document-heading">
                        <span id="inlinePreviewIcon">🛡️</span>
                        <div>
                            <h3 id="inlinePreviewTitle">Barangay Clearance</h3>
                            <span class="badge-fee" id="inlinePreviewFee">Fee: ₱50.00</span>
                        </div>
                    </div>
                    <p id="inlinePreviewDesc">Certifies that the resident is of good standing with no pending blotter or derogatory complaints filed within the barangay.</p>
                    <h4>📋 Requirements to Bring / Prepare:</h4>
                    <ul class="req-list" id="inlinePreviewReqList">
                        <li>1 Valid Government-issued ID (National ID, Driver's License, Passport, etc.)</li>
                        <li>Community Tax Certificate (Cedula) for the current year</li>
                        <li>Proof of Barangay Residency (Utility bill, lease agreement, or Purok endorsement)</li>
                    </ul>
                    <div class="inline-document-meta">
                        <span><strong>Estimated Time</strong><b id="inlinePreviewTime">1 - 2 Business Days</b></span>
                        <span><strong>Validity Period</strong><b id="inlinePreviewValidity">6 Months</b></span>
                    </div>
                </section>

                <div class="form-group">
                    <label for="docAttachment">Supporting Document / Valid ID Upload (Required)</label>
                    <div class="file-upload-row">
                        <div class="file-upload-wrapper" onclick="document.getElementById('docAttachment').click();">
                        <input type="file" id="docAttachment" name="attachment" accept=".jpg,.jpeg,.png,image/jpeg,image/png" required style="display: none;">
                        <span id="fileUploadLabel">📎 Click to attach Valid ID or Proof of Residency (Max 10MB)</span>
                        </div>
                        <button type="button" class="request-camera-button" id="startIdCaptureBtn">Take picture</button>
                        <input type="file" id="mobileRequestIdInput" accept="image/*" capture="environment" hidden>
                    </div>
                    <div class="request-id-camera-panel" id="requestIdCameraPanel" hidden>
                        <video id="requestIdCaptureVideo" autoplay muted playsinline aria-label="Camera preview for supporting ID"></video>
                        <div class="request-orientation-controls" aria-label="ID camera orientation">
                            <span>ID camera view:</span>
                            <button type="button" class="active" data-request-id-orientation="normal">Normal</button>
                            <button type="button" data-request-id-orientation="mirrored">Mirror Camera</button>
                        </div>
                        <div class="request-verification-actions">
                            <button type="button" class="iv-btn" id="captureRequestIdBtn">Capture ID</button>
                            <button type="button" class="iv-ghost-btn" id="cancelRequestIdBtn">Cancel</button>
                        </div>
                    </div>
                </div>

                <div class="form-group request-verification-group">
                    <div class="identity-gate-box request-identity-check">
                        <div id="requestVerificationStatus" class="request-verification-status">Identity Verification Required</div>
                        <h4>Face Recognition</h4>
                        <p class="request-verification-instructions">The server-side identity-verification system compares your live face with the photo on the front of your ID saved during registration and checks for possible presentation attacks. Live frames are processed for verification and are not saved by the AI service.</p>
                        <p class="request-verification-instructions">Face the camera in good lighting, keep your face centered in the guide, and follow the movement prompts. Supporting documents above are for the selected service and are not used for face verification. You can stop the camera at any time.</p>
                        <div class="request-video-wrap">
                            <video id="requestVerificationVideo" autoplay muted playsinline aria-label="Live face camera preview"></video>
                            <div class="request-face-guide" aria-hidden="true"></div>
                        </div>
                        <p id="requestLivenessChallenge" class="request-liveness-challenge">Start the camera to compare your live face with the front ID saved during registration.</p>

                        <div class="request-verification-actions">
                            <button type="button" id="startRequestIdentityCameraBtn" class="btn btn-secondary">Start live camera</button>
                            <button type="button" id="verifyRequestFaceBtn" class="btn btn-primary" disabled>Start Liveness Check</button>
                            <button type="button" id="stopRequestIdentityCameraBtn" class="btn btn-secondary" aria-label="Turn off the live face camera">Stop camera</button>
                            <button type="button" id="retryRequestVerificationBtn" class="btn btn-secondary">Retry Verification</button>
                        </div>
                        <div class="request-orientation-controls" aria-label="Camera orientation">
                            <span>Processing orientation:</span>
                            <button type="button" class="active" data-request-orientation="normal">Normal</button>
                            <button type="button" data-request-orientation="mirrored">Mirror Camera</button>
                        </div>
                        <div class="request-face-match-indicator" aria-live="polite">
                            <label for="requestFaceMatchProgress">Estimated face match</label>
                            <progress id="requestFaceMatchProgress" max="100" value="0"></progress>
                            <output id="requestFaceMatchScore">Not checked</output>
                            <small>Calculated by the server-side face matcher. This is an estimated indicator, not a calibrated probability; 80% or higher passes.</small>
                        </div>
                    </div>
                    <input type="hidden" id="requestIdentityVerified" name="request_identity_verified" value="0">
                    <input type="hidden" id="requestVerificationSessionId" name="verification_session_id" value="">
                </div>

                <div class="form-group">
                    <label for="docNotes">Additional Notes / Remarks (Optional)</label>
                    <textarea id="docNotes" name="notes" rows="3" placeholder="Specify any other instructions or urgent details..."></textarea>
                </div>

                <button type="submit" class="btn-submit-request" id="submitDocBtn" disabled>
                    <span>Complete Face Verification First</span>
                </button>
            </form>
        </div>

    </div>
</div>

<script>
// Document Requirements & Details Data Dictionary
const barangayDocsData = {
    'barangay-clearance': {
        icon: '🛡️',
        title: 'Barangay Clearance',
        fee: 'Fee: ₱50.00',
        feeAmount: 50,
        isFree: false,
        desc: 'Certifies that the resident is of good standing with no pending blotter or derogatory complaints filed within the barangay.',
        time: '1 - 2 Business Days',
        validity: '6 Months',
        requirements: [
            '1 Valid Government-issued ID (National ID, Driver\'s License, Passport, etc.)',
            'Community Tax Certificate (Cedula) for the current year',
            'Proof of Barangay Residency (Utility bill, lease agreement, or Purok endorsement)'
        ]
    },
    'certificate-of-residency': {
        icon: '🏠',
        title: 'Certificate of Residency',
        fee: 'Fee: ₱50.00',
        feeAmount: 50,
        isFree: false,
        desc: 'Official certification confirming that an individual is a verified, bonafide resident living within Barangay San Rafael I.',
        time: '1 - 2 Business Days',
        validity: '6 Months',
        requirements: [
            '1 Valid Government-issued ID with current address',
            'Proof of Billing (Meralco, PrimeWater, Internet under applicant or landlord name)',
            'Minimum 6 months continuous residency in the barangay'
        ]
    },
    'certificate-of-indigency': {
        icon: '🤝',
        title: 'Certificate of Indigency',
        fee: 'FREE (Exempted)',
        feeAmount: 0,
        isFree: true,
        desc: 'Issued to financially underprivileged residents to avail of government social services, medical assistance, legal aid (PAO), or burial subsidies.',
        time: '1 - 2 Business Days',
        validity: '3 - 6 Months',
        requirements: [
            '1 Valid Government-issued ID or School ID',
            'Certificate of No Income or Proof of Financial Hardship',
            'Purok Leader / Barangay Kagawad Endorsement',
            'Hospital bill / Social Worker referral letter (if for medical aid)'
        ]
    },
    'good-moral': {
        icon: '⭐',
        title: 'Certificate of Good Moral Character',
        fee: 'Fee: ₱50.00',
        feeAmount: 50,
        isFree: false,
        desc: 'Certifies that the applicant is a law-abiding citizen with good community standing, commonly requested for school transfer, board exams, or government positions.',
        time: '1 - 2 Business Days',
        validity: '6 Months',
        requirements: [
            '1 Valid Government-issued ID',
            'Barangay Clearance or Cedula',
            'Proof of Residency'
        ]
    },
    'low-income': {
        icon: '📊',
        title: 'Certificate of Low Income',
        fee: 'FREE / ₱50.00',
        feeAmount: 0,
        isFree: true,
        desc: 'Certifies that the family or individual earns below the minimum income bracket, used for scholarships, 4Ps, social pensions, or public utility subsidies.',
        time: '1 - 2 Business Days',
        validity: '6 Months',
        requirements: [
            '1 Valid ID of applicant',
            'Payslip / Certificate of Low Compensation or Affidavit of Low Income',
            'Proof of Barangay Residency'
        ]
    },
    'cohabitation': {
        icon: '💍',
        title: 'Certificate of Cohabitation (Live-In)',
        fee: 'Fee: ₱100.00',
        feeAmount: 100,
        isFree: false,
        desc: 'Certifies that a couple has been living together as husband and wife without legal impediment, used for PhilHealth dependents, mass wedding, or insurance beneficiary.',
        time: '2 - 3 Business Days',
        validity: '6 Months',
        requirements: [
            'Valid IDs of both partners',
            'Birth Certificates of common children (if applicable)',
            'Joint Affidavit of Cohabitation signed by two (2) disinterested witnesses living in the same purok',
            'Proof of shared address'
        ]
    },
    'guardianship': {
        icon: '👶',
        title: 'Certificate of Guardianship',
        fee: 'Fee: ₱50.00',
        feeAmount: 50,
        isFree: false,
        desc: 'Certifies that a resident is the legal or appointed custodian/guardian of a minor or dependent.',
        time: '1 - 2 Business Days',
        validity: '6 Months',
        requirements: [
            'Valid ID of Guardian',
            'Birth Certificate of minor / dependent',
            'Affidavit of Guardianship or Authorization from parents (if working abroad / OFW)'
        ]
    },
    'solo-parent': {
        icon: '👨‍👧',
        title: 'Solo Parent Endorsement / Certification',
        fee: 'FREE (Exempted)',
        feeAmount: 0,
        isFree: true,
        desc: 'Required by the City/Municipal Social Welfare and Development (CSWD) for applying or renewing a Solo Parent Identification Card under RA 8972 / RA 11861.',
        time: '1 - 2 Business Days',
        validity: '1 Year',
        requirements: [
            'Valid Government ID',
            'Birth Certificate(s) of children below 18 years old',
            'Death Certificate of spouse OR Certificate of No Marriage (CENOMAR) OR Legal Separation/Abandonment document',
            'Purok Leader Certification of Solo Parent status'
        ]
    },
    'first-time-jobseeker': {
        icon: '🎓',
        title: 'First Time Jobseeker Certificate (RA 11261)',
        fee: 'FREE (By Law - RA 11261)',
        feeAmount: 0,
        isFree: true,
        desc: 'Waives all government fees for clearances (Barangay, Police, NBI, Medical) for individuals seeking their first employment in the Philippines.',
        time: '1 Business Day',
        validity: '1 Year (One-Time Availment)',
        requirements: [
            '1 Valid ID or School ID / Transcript / Diploma',
            'Signed Oath of Undertaking (provided at Barangay Office)',
            'Proof of Residency in the Barangay for at least 6 months'
        ]
    },
    'barangay-id': {
        icon: '🪪',
        title: 'Barangay Resident ID Card',
        fee: 'Fee: ₱100.00',
        feeAmount: 100,
        isFree: false,
        desc: 'Official photo ID card issued by Barangay San Rafael I serving as a valid secondary identification and official resident proof.',
        time: '2 - 3 Business Days',
        validity: '1 Year',
        requirements: [
            '1 Valid Government-issued ID or Birth Certificate',
            'Proof of Billing / Address in the Barangay',
            '2x2 ID Photo (or picture taken at Barangay Hall)'
        ]
    },
    'business-clearance': {
        icon: '🏬',
        title: 'Barangay Business Clearance / Permit',
        fee: 'Fee: ₱200.00 - ₱500.00',
        feeAmount: 200,
        isFree: false,
        desc: 'Mandatory clearance prerequisite for obtaining or renewing a Mayor\'s Business Permit, sari-sari store, eatery, commercial establishment, or online business.',
        time: '2 - 3 Business Days',
        validity: 'Annual (Until Dec 31)',
        requirements: [
            'DTI Business Name Certificate (Sole Prop) or SEC Registration (Corporation)',
            'Contract of Lease (if renting) or Land Title / Tax Declaration (if owned)',
            'Valid ID of Business Owner / Authorized Representative',
            'Previous Barangay Business Clearance (if renewing)'
        ]
    },
    'construction-permit': {
        icon: '🏗️',
        title: 'Barangay Construction / Renovation Permit',
        fee: 'Fee: ₱300.00 - ₱1,000.00',
        feeAmount: 300,
        isFree: false,
        desc: 'Required prior to building, fencing, excavation, or major house/commercial repairs within the jurisdiction of the barangay.',
        time: '3 - 5 Business Days',
        validity: 'Duration of Project',
        requirements: [
            'Building / Architectural Plan or Sketch of proposed construction',
            'Land Title (TCT) or Deed of Absolute Sale / Tax Declaration',
            'Valid Government ID of Property Owner',
            'Neighbor / Adjoining Property consent (if building on boundary line)'
        ]
    }
};

// Update preview card when document type selection changes
function updateDocPreview() {
    const select = document.getElementById('docSelect');
    const docKey = select.value;
    const data = barangayDocsData[docKey] || barangayDocsData['barangay-clearance'];

    document.getElementById('inlinePreviewIcon').textContent = data.icon;
    document.getElementById('inlinePreviewTitle').textContent = data.title;
    
    const inlineFeeBadge = document.getElementById('inlinePreviewFee');
    inlineFeeBadge.textContent = data.fee;
    inlineFeeBadge.className = data.isFree ? 'badge-fee free' : 'badge-fee';

    document.getElementById('inlinePreviewDesc').textContent = data.desc;
    document.getElementById('inlinePreviewTime').textContent = data.time;
    document.getElementById('inlinePreviewValidity').textContent = data.validity;

    const selectedDocName = document.getElementById('selectedDocName');
    const selectedFeeAmount = document.getElementById('selectedFeeAmount');
    if (selectedDocName) selectedDocName.value = data.title;
    if (selectedFeeAmount) selectedFeeAmount.value = data.feeAmount;

    // Render Requirements List
    const inlineReqList = document.getElementById('inlinePreviewReqList');
    inlineReqList.innerHTML = '';
    data.requirements.forEach(req => {
        const li = document.createElement('li');
        li.textContent = req;
        inlineReqList.appendChild(li);
    });
}

document.getElementById('docSelect').addEventListener('change', updateDocPreview);

function loadSavedDocumentSettings() {
    const formData = new FormData();
    formData.append('action', 'get_document_types');

    fetch('handle-service.php', { method: 'POST', body: formData })
        .then(response => response.json())
        .then(data => {
            if (!data.success || !Array.isArray(data.document_types)) return;

            data.document_types.forEach(documentType => {
                const existing = barangayDocsData[documentType.code];
                if (!existing) return;

                existing.title = documentType.name || existing.title;
                existing.feeAmount = documentType.fee_amount;
                existing.isFree = documentType.is_free || documentType.fee_amount <= 0;
                existing.fee = existing.isFree
                    ? 'FREE (Exempted)'
                    : `Fee: ₱${Number(documentType.fee_amount).toFixed(2)}`;
                existing.time = documentType.processing_time || existing.time;
                existing.validity = documentType.validity || existing.validity;
                existing.desc = documentType.description || existing.desc;

                if (documentType.requirements) {
                    try {
                        const requirements = JSON.parse(documentType.requirements);
                        if (Array.isArray(requirements)) existing.requirements = requirements;
                    } catch (error) {
                        existing.requirements = documentType.requirements
                            .split(/\r?\n/)
                            .map(requirement => requirement.trim())
                            .filter(Boolean);
                    }
                }
            });

            updateDocPreview();
        })
        .catch(error => console.error('Unable to load saved document settings:', error));
}

// Quick Purpose Tag selection
document.querySelectorAll('.purpose-tag').forEach(tag => {
    tag.addEventListener('click', function() {
        document.getElementById('docPurpose').value = this.dataset.text;
    });
});

// File upload label update
document.getElementById('docAttachment').addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        document.getElementById('fileUploadLabel').textContent = '✅ Selected: ' + file.name + ' (' + (file.size / 1024 / 1024).toFixed(2) + ' MB)';
    }
});

// Initialize on page load
updateDocPreview();
loadSavedDocumentSettings();

const requestVideo = document.getElementById('requestVerificationVideo');
const requestIdInput = document.getElementById('docAttachment');
const requestIdCapturePanel = document.getElementById('requestIdCameraPanel');
const requestIdCaptureVideo = document.getElementById('requestIdCaptureVideo');
const startIdCaptureBtn = document.getElementById('startIdCaptureBtn');
const mobileRequestIdInput = document.getElementById('mobileRequestIdInput');
const captureRequestIdBtn = document.getElementById('captureRequestIdBtn');
const cancelRequestIdBtn = document.getElementById('cancelRequestIdBtn');
const requestStatusBox = document.getElementById('requestVerificationStatus');
const requestHiddenVerified = document.getElementById('requestIdentityVerified');
const requestSessionInput = document.getElementById('requestVerificationSessionId');
const submitDocBtn = document.getElementById('submitDocBtn');
const requestChallenge = document.getElementById('requestLivenessChallenge');
const requestVerifyBtn = document.getElementById('verifyRequestFaceBtn');
const requestCameraBtn = document.getElementById('startRequestIdentityCameraBtn');
const requestRetryBtn = document.getElementById('retryRequestVerificationBtn');
const requestMatchProgress = document.getElementById('requestFaceMatchProgress');
const requestMatchScore = document.getElementById('requestFaceMatchScore');
let requestStream = null;
let requestIdCaptureStream = null;
let requestFaceModelsLoaded = false;
let requestCameraOrientation = 'normal';
let requestIdCaptureOrientation = 'normal';
const requestSessionEndpoint = 'identity-verification.php';
const requestVerificationEndpoint = 'identity-ai.php';
const requestMinimumFaceDetectionConfidence = 0.5;

function updateRequestFaceMatchScore(score) {
    if (!Number.isFinite(score)) {
        requestMatchProgress.value = 0;
        requestMatchProgress.classList.remove('below-threshold');
        requestMatchScore.textContent = 'Not checked';
        return 0;
    }
    score = Math.max(0, Math.min(100, Math.round(score)));
    requestMatchProgress.value = score;
    requestMatchProgress.classList.toggle('below-threshold', score < 80);
    requestMatchScore.textContent = score + '% estimated';
    return score;
}

function getRequestFaceQualityIssue(detection, width, height, minimumAreaRatio) {
    if (!detection) return 'Face not detected. Face the camera with good lighting.';
    if (detection.detection.score < requestMinimumFaceDetectionConfidence) {
        return 'Face detection confidence is low. Improve the lighting and keep your face clear.';
    }
    const faceAreaRatio = (detection.detection.box.width * detection.detection.box.height) / (width * height);
    if (faceAreaRatio < minimumAreaRatio) {
        return 'Face is too small. Move closer to the camera and keep your face centered.';
    }
    return '';
}

function stopRequestIdCaptureCamera() {
    if (requestIdCaptureStream) {
        requestIdCaptureStream.getTracks().forEach(track => track.stop());
        requestIdCaptureStream = null;
    }
    requestIdCaptureVideo.srcObject = null;
    requestIdCapturePanel.hidden = true;
}

async function startRequestIdCaptureCamera() {
    try {
        if (!window.isSecureContext) {
            mobileRequestIdInput.click();
            return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('This browser does not support camera capture.');
        }
        requestIdCaptureStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false
        });
        requestIdCaptureVideo.srcObject = requestIdCaptureStream;
        requestIdCaptureVideo.style.transform = requestIdCaptureOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
        requestIdCapturePanel.hidden = false;
        await requestIdCaptureVideo.play();
    } catch (error) {
        console.error('Supporting ID camera failed', error);
        document.getElementById('fileUploadLabel').textContent = error.message || 'Camera access failed. Allow camera access and try again.';
    }
}

function captureRequestIdPhoto() {
    if (!requestIdCaptureVideo.videoWidth || !requestIdCaptureVideo.videoHeight) {
        document.getElementById('fileUploadLabel').textContent = 'Wait for the supporting-document camera preview before capturing.';
        return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = requestIdCaptureVideo.videoWidth;
    canvas.height = requestIdCaptureVideo.videoHeight;
    const context = canvas.getContext('2d');
    context.drawImage(requestIdCaptureVideo, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
        const file = new File([blob], 'supporting-id-capture.jpg', { type: 'image/jpeg' });
        const transfer = new DataTransfer();
        transfer.items.add(file);
        requestIdInput.files = transfer.files;
        document.getElementById('fileUploadLabel').textContent = 'Captured: supporting-id-capture.jpg';
        stopRequestIdCaptureCamera();
        requestIdInput.dispatchEvent(new Event('change', { bubbles: true }));
    }, 'image/jpeg', 0.94);
}

function useMobileRequestIdCamera() {
    mobileRequestIdInput.addEventListener('change', () => {
        const file = mobileRequestIdInput.files[0];
        if (!file) return;
        const transfer = new DataTransfer();
        transfer.items.add(file);
        requestIdInput.files = transfer.files;
        document.getElementById('fileUploadLabel').textContent = 'Captured: ' + file.name;
        requestIdInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

async function readRequestJson(response, fallbackMessage) {
    const body = await response.text();
    if (!body.trim()) throw new Error(fallbackMessage);
    try {
        return JSON.parse(body);
    } catch (error) {
        console.error('Verification endpoint returned a non-JSON response:', body.slice(0, 300));
        throw new Error(fallbackMessage);
    }
}

function setRequestVerificationMessage(message, type = 'info') {
    requestStatusBox.textContent = message;
    requestStatusBox.className = 'request-verification-status' + (type === 'success' ? ' success' : type === 'error' ? ' error' : '');
}

async function loadFaceApiIfNeeded() {
    if (window.faceapi && requestFaceModelsLoaded) return true;
    if (!window.faceapi) {
        setRequestVerificationMessage('Face detection is still loading. Please wait and try again.', 'error');
        return false;
    }

    try {
        const modelUrl = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl),
            faceapi.nets.faceLandmark68Net.loadFromUri(modelUrl)
        ]);
        requestFaceModelsLoaded = true;
        return true;
    } catch (error) {
        console.error('Face API failed to load', error);
        setRequestVerificationMessage('Face verification models could not load. Please try again.', 'error');
        return false;
    }
}

async function createRequestVerificationSession() {
    const data = new FormData();
    data.append('action', 'create_session');
    data.append('request_context', 'document_request');
    const response = await fetch(requestSessionEndpoint, { method: 'POST', body: data });
    const result = await readRequestJson(response, 'The verification session could not be created. Please try again.');
    if (!response.ok) throw new Error(result.message || 'The verification server rejected the request.');
    if (!result.success) throw new Error(result.message || 'Could not create a verification session.');
    requestSessionInput.value = result.verification_session_id;
    return result.verification_session_id;
}

async function startRequestCamera() {
    try {
        stopRequestIdCaptureCamera();
        if (!window.isSecureContext) {
            throw new Error('Live face verification requires HTTPS or localhost. Open the service through an HTTPS address to continue.');
        }
        if (!(await loadFaceApiIfNeeded())) throw new Error('Face verification models could not load. Please try again.');
        if (!requestSessionInput.value) await createRequestVerificationSession();
        requestStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        requestVideo.srcObject = requestStream;
        requestVideo.style.display = 'block';
        await requestVideo.play();
        setRequestVerificationMessage('Camera Ready. Your face is visible. Start the liveness check.', 'success');
        requestVerifyBtn.disabled = false;
        requestVerifyBtn.textContent = 'Start Liveness Check';
        requestCameraBtn.disabled = true;
    } catch (error) {
        console.error('Camera access failed', error);
        setRequestVerificationMessage(error.message || 'Camera permission is required. Allow camera access and retry.', 'error');
    }
}

function stopRequestCamera() {
    if (requestStream) {
        requestStream.getTracks().forEach(track => track.stop());
        requestStream = null;
    }
    requestVideo.srcObject = null;
    requestVideo.style.display = 'none';
    requestCameraBtn.disabled = false;
    requestVerifyBtn.disabled = true;
}

function resetRequestVerificationState() {
    stopRequestCamera();
    requestHiddenVerified.value = '0';
    submitDocBtn.disabled = true;
    submitDocBtn.innerHTML = '<span>Complete Face Verification First</span>';
    requestCameraBtn.disabled = false;
    requestVerifyBtn.disabled = true;
    requestVerifyBtn.textContent = 'Start Liveness Check';
    requestChallenge.textContent = 'Start the camera to complete server-side face recognition and presentation-attack checks.';
    updateRequestFaceMatchScore(Number.NaN);
}

async function detectLiveFace(processMirrored = false) {
    const canvas = document.createElement('canvas');
    canvas.width = requestVideo.videoWidth;
    canvas.height = requestVideo.videoHeight;
    const context = canvas.getContext('2d');
    if (processMirrored) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
    }
    context.drawImage(requestVideo, 0, 0, canvas.width, canvas.height);
    return faceapi.detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks();
}

function getRequestFaceYaw(detection) {
    const positions = detection.landmarks.positions;
    const leftEye = positions.slice(36, 42);
    const rightEye = positions.slice(42, 48);
    const eyeCenter = (
        leftEye.reduce((sum, point) => sum + point.x, 0) / leftEye.length
        + rightEye.reduce((sum, point) => sum + point.x, 0) / rightEye.length
    ) / 2;
    const eyeWidth = Math.max(
        1,
        Math.abs(
            rightEye.reduce((sum, point) => sum + point.x, 0) / rightEye.length
            - leftEye.reduce((sum, point) => sum + point.x, 0) / leftEye.length
        )
    );
    return (positions[30].x - eyeCenter) / eyeWidth;
}

function captureRequestVerificationFrame() {
    return new Promise((resolve, reject) => {
        if (!requestVideo.videoWidth || !requestVideo.videoHeight) {
            reject(new Error('The live camera is not ready. Start it and try again.'));
            return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = requestVideo.videoWidth;
        canvas.height = requestVideo.videoHeight;
        const context = canvas.getContext('2d');
        if (requestCameraOrientation === 'mirrored') {
            context.translate(canvas.width, 0);
            context.scale(-1, 1);
        }
        context.drawImage(requestVideo, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
            if (!blob) {
                reject(new Error('A live camera frame could not be captured.'));
                return;
            }
            resolve(blob);
        }, 'image/jpeg', 0.9);
    });
}

async function captureRequestVerificationFrames() {
    const frames = [];
    for (let index = 0; index < 5; index += 1) {
        frames.push(await captureRequestVerificationFrame());
        if (index < 4) await new Promise(resolve => setTimeout(resolve, 250));
    }
    return frames;
}

async function runLivenessChallenges() {
    const challenges = [
        { text: 'Liveness Challenge: Look straight at the camera', test: metrics => Math.abs(metrics.yaw) < 0.12 },
        { text: 'Liveness Challenge: Turn your head to the LEFT', test: metrics => metrics.yaw < -0.08 },
        { text: 'Liveness Challenge: Turn your head to the RIGHT', test: metrics => metrics.yaw > 0.06 }
    ];
    for (const challenge of challenges) {
        requestChallenge.textContent = challenge.text;
        setRequestVerificationMessage('Liveness In Progress. Follow the instruction while your face stays visible.', 'info');
        let passed = false;
        let consecutiveMatches = 0;
        for (let attempt = 0; attempt < 36; attempt += 1) {
            const detection = await detectLiveFace(requestCameraOrientation === 'mirrored');
            const qualityIssue = getRequestFaceQualityIssue(detection, requestVideo.videoWidth, requestVideo.videoHeight, 0.04);
            if (qualityIssue) {
                setRequestVerificationMessage(qualityIssue, 'info');
                await new Promise(resolve => setTimeout(resolve, 120));
                continue;
            }
            if (detection) {
                const yaw = getRequestFaceYaw(detection);
                if (challenge.test({ yaw })) {
                    consecutiveMatches += 1;
                    if (consecutiveMatches >= 2) { passed = true; break; }
                } else {
                    consecutiveMatches = 0;
                }
            }
            await new Promise(resolve => setTimeout(resolve, 120));
        }
        if (!passed) throw new Error('Liveness challenge was not detected. Keep your face visible and retry.');
    }

    requestChallenge.textContent = 'Look straight at the camera and hold still for the server-side verification check.';
    let centeredFrames = 0;
    for (let attempt = 0; attempt < 24; attempt += 1) {
        const detection = await detectLiveFace(requestCameraOrientation === 'mirrored');
        const qualityIssue = getRequestFaceQualityIssue(detection, requestVideo.videoWidth, requestVideo.videoHeight, 0.04);
        if (!qualityIssue && detection && Math.abs(getRequestFaceYaw(detection)) < 0.12) {
            centeredFrames += 1;
            if (centeredFrames >= 2) {
                requestChallenge.textContent = 'Movement prompts complete. Sending five live frames to the server-side verification service.';
                return;
            }
        } else {
            centeredFrames = 0;
        }
        await new Promise(resolve => setTimeout(resolve, 120));
    }
    throw new Error('Look straight at the camera and hold still, then retry verification.');
}

async function verifyFaceAgainstRegisteredId() {
    if (!requestStream) {
        setRequestVerificationMessage('Start the camera before beginning face verification.', 'error');
        return;
    }
    updateRequestFaceMatchScore(Number.NaN);
    if (!(await loadFaceApiIfNeeded())) return;
    requestVerifyBtn.disabled = true;
    try {
        await runLivenessChallenges();
        const frames = await captureRequestVerificationFrames();
        setRequestVerificationMessage('Five frames captured. The server is checking the face match and presentation-attack results. This can take up to 60 seconds.', 'info');
        const data = new FormData();
        data.append('action', 'request_verify');
        data.append('verification_session_id', requestSessionInput.value);
        frames.forEach((frame, index) => data.append('live_frames[]', frame, 'request-live-' + (index + 1) + '.jpg'));
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 70000);
        let response;
        try {
            response = await fetch(requestVerificationEndpoint, { method: 'POST', body: data, signal: controller.signal });
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('The server did not finish verification within 70 seconds. Check that the identity AI service is running and ready, then retry.');
            }
            throw new Error('Could not reach the server-side verification endpoint. Check that Apache and the identity AI service are running, then retry.');
        } finally {
            clearTimeout(timeoutId);
        }
        const result = await readRequestJson(response, 'The server-side verification result could not be saved.');
        if (Number.isFinite(Number(result.face_match_score))) {
            updateRequestFaceMatchScore(Number(result.face_match_score));
        }
        if (!response.ok || !result.success || result.status !== 'verified') {
            throw new Error(result.message || 'The server could not verify the live face. Please retry.');
        }
        requestHiddenVerified.value = '1';
        stopRequestCamera();
        requestVerifyBtn.disabled = true;
        requestVerifyBtn.textContent = 'Verification Complete';
        setRequestVerificationMessage('Identity verified (' + result.face_match_score + '% estimated); server presentation-attack checks passed. This document request is ready to submit.', 'success');
        requestStatusBox.classList.add('verified');
        submitDocBtn.disabled = false;
        submitDocBtn.innerHTML = '<span>Submit Document Request</span>';
    } catch (error) {
        console.error('Face verification failed', error);
        requestHiddenVerified.value = '0';
        setRequestVerificationMessage(error.message || 'Verification failed. Please retry.', 'error');
        requestVerifyBtn.disabled = false;
        requestVerifyBtn.textContent = 'Retry Liveness Check';
    }
}

requestCameraBtn.addEventListener('click', startRequestCamera);
document.getElementById('stopRequestIdentityCameraBtn').addEventListener('click', stopRequestCamera);
requestVerifyBtn.addEventListener('click', verifyFaceAgainstRegisteredId);
startIdCaptureBtn.addEventListener('click', () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        mobileRequestIdInput.click();
        return;
    }
    startRequestIdCaptureCamera();
});
useMobileRequestIdCamera();
captureRequestIdBtn.addEventListener('click', captureRequestIdPhoto);
cancelRequestIdBtn.addEventListener('click', stopRequestIdCaptureCamera);
document.querySelectorAll('[data-request-id-orientation]').forEach(button => {
    button.addEventListener('click', () => {
        requestIdCaptureOrientation = button.dataset.requestIdOrientation;
        document.querySelectorAll('[data-request-id-orientation]').forEach(item => item.classList.toggle('active', item === button));
        requestIdCaptureVideo.style.transform = requestIdCaptureOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
    });
});
document.querySelectorAll('[data-request-orientation]').forEach(button => {
    button.addEventListener('click', () => {
        requestCameraOrientation = button.dataset.requestOrientation;
        document.querySelectorAll('[data-request-orientation]').forEach(item => item.classList.toggle('active', item === button));
        requestVideo.style.transform = requestCameraOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
        requestHiddenVerified.value = '0';
        submitDocBtn.disabled = true;
        submitDocBtn.innerHTML = '<span>Complete Face Verification First</span>';
        updateRequestFaceMatchScore(Number.NaN);
        requestVerifyBtn.disabled = !requestStream;
        requestVerifyBtn.textContent = 'Start Liveness Check';
        setRequestVerificationMessage('Camera view changed. Complete liveness and face verification again.', 'info');
    });
});
requestRetryBtn.addEventListener('click', async () => {
    resetRequestVerificationState();
    try {
        await createRequestVerificationSession();
        setRequestVerificationMessage('New verification session created. Start the camera to verify your face.', 'info');
    } catch (error) {
        setRequestVerificationMessage(error.message, 'error');
    }
});

createRequestVerificationSession().catch(error => setRequestVerificationMessage(error.message, 'error'));

// Form Submit Handler
const requestForm = document.getElementById('docRequestForm');
if (requestForm) requestForm.addEventListener('submit', function(e) {
    e.preventDefault();

    if (requestHiddenVerified.value !== '1') {
        alert('Face verification with your registered ID is required before submitting this document request.');
        return;
    }
    
    const btn = document.getElementById('submitDocBtn');
    btn.disabled = true;
    btn.innerHTML = '<span>Processing Request... ⏳</span>';

    const formData = new FormData(this);

    fetch('handle-service.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('🎉 Request Submitted Successfully!\n\nReference Tracking ID: ' + data.request_id + '\nDocument: ' + data.doc_name + '\nStatus: ' + data.status + '\n\nPlease save your Reference ID to track your request.');
            window.location.href = 'service.php?service=track&ref=' + encodeURIComponent(data.request_id);
        } else {
            alert('⚠️ ' + data.message);
            btn.disabled = false;
            btn.innerHTML = '<span>Submit Document Request</span>';
        }
    })
    .catch(error => {
        console.error('Error submitting request:', error);
        alert('An error occurred while submitting your request. Please try again.');
        btn.disabled = false;
        btn.innerHTML = '<span>Submit Document Request</span>';
    });
});
</script>
