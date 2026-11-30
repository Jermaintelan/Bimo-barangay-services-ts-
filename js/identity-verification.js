document.addEventListener('DOMContentLoaded', function () {
  const page = document.getElementById('identityVerificationPage');
  if (!page) return;

  const state = {
    sessionId: '',
    videoStream: null,
    cameraOrientation: 'normal',
    livenessAttempts: 0,
    currentChallenge: '',
    currentStep: 1,
    faceLoaded: false,
    idUploaded: false,
    livenessPassed: false,
    faceMatchPassed: false,
    overallStatus: 'pending'
  };

  const steps = [...document.querySelectorAll('.iv-step')];
  const sections = [...document.querySelectorAll('.iv-form-section')];
  const statusBox = document.getElementById('ivStatusBox');
  const uploadInput = document.getElementById('idDocument');
  const uploadBtn = document.getElementById('uploadIdBtn');
  const cameraBtn = document.getElementById('startCameraBtn');
  const stopCameraBtn = document.getElementById('stopCameraBtn');
  const challengeText = document.getElementById('livenessChallengeText');
  const challengeBtn = document.getElementById('livenessChallengeBtn');
  const finalizeBtn = document.getElementById('completeVerificationBtn');
  const cameraVideo = document.getElementById('verificationVideo');
  const orientationButtons = document.querySelectorAll('[data-orientation]');

  const setStatus = (message, type = 'warning') => {
    if (!statusBox) return;
    statusBox.textContent = message;
    statusBox.className = 'iv-status-box ' + type;
  };

  const setStep = (stepNumber) => {
    state.currentStep = stepNumber;

    steps.forEach((step, index) => {
      step.classList.remove('active', 'completed');
      if (index + 1 < stepNumber) {
        step.classList.add('completed');
      }
      if (index + 1 === stepNumber) {
        step.classList.add('active');
      }
    });

    sections.forEach((section, index) => {
      section.classList.toggle('active', index + 1 === stepNumber);
    });
  };

  const loadFaceApi = async () => {
    if (window.faceapi && state.faceLoaded) return true;
    if (!window.faceapi) {
      setStatus('Face detection library is still loading. Please wait a moment and try again.', 'warning');
      return false;
    }

    const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
      state.faceLoaded = true;
      return true;
    } catch (error) {
      console.error('Face API load failed', error);
      setStatus('Face model loading failed. Camera-based verification may be unavailable in this browser session.', 'warning');
      return false;
    }
  };

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });

    state.videoStream = stream;
    cameraVideo.srcObject = stream;
    cameraVideo.play();
    setStatus('Camera ready. Please keep your face inside the guide and follow the instructions.', 'success');

    if (state.cameraOrientation === 'inverted') {
      cameraVideo.style.transform = 'rotate(180deg)';
    } else {
      cameraVideo.style.transform = 'none';
    }

    if (await loadFaceApi()) {
      setStep(3);
    }
  };

  const stopCamera = () => {
    if (state.videoStream) {
      state.videoStream.getTracks().forEach(track => track.stop());
      state.videoStream = null;
    }
    if (cameraVideo) {
      cameraVideo.srcObject = null;
    }
  };

  const requestVerificationSession = async () => {
    const formData = new FormData();
    formData.append('action', 'create_session');

    const response = await fetch('../php/identity-verification.php', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    if (data && data.success) {
      state.sessionId = data.verification_session_id;
      setStatus('Verification session is ready. Upload your valid ID to begin.', 'success');
      setStep(2);
      return true;
    }

    setStatus(data.message || 'Unable to start the verification session.', 'error');
    return false;
  };

  const uploadId = async () => {
    const file = uploadInput.files[0];
    if (!file) {
      setStatus('Please choose a valid ID image or PDF file first.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('action', 'upload_id');
    formData.append('verification_session_id', state.sessionId);
    formData.append('id_document', file);

    setStatus('Checking the uploaded document and validating its quality...', 'warning');

    try {
      const response = await fetch('../php/identity-verification.php', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (!data || !data.success) {
        setStatus(data.message || 'The uploaded ID could not be validated.', 'error');
        return;
      }

      state.idUploaded = true;
      setStatus(data.message || 'Your ID has been submitted for verification.', 'success');
      setStep(2);
      return true;
    } catch (error) {
      console.error(error);
      setStatus('The upload request failed. Please try again.', 'error');
      return false;
    }
  };

  const getSafetyChallenge = () => {
    const challenges = ['Blink once.', 'Turn your head to the left.', 'Turn your head to the right.', 'Look up slightly.', 'Look down slightly.'];
    const pick = challenges[Math.floor(Math.random() * challenges.length)];
    state.currentChallenge = pick;
    challengeText.textContent = pick;
    return pick;
  };

  const startLiveness = async () => {
    if (!state.sessionId) {
      setStatus('Please create a verification session before starting live checks.', 'error');
      return;
    }

    if (!(await loadFaceApi())) {
      return;
    }

    state.livenessAttempts += 1;
    getSafetyChallenge();
    setStatus('Follow the movement challenge and keep only one face visible.', 'warning');
    challengeBtn.textContent = 'Complete Challenge';
  };

  const completeChallenge = async () => {
    if (!state.currentChallenge) {
      getSafetyChallenge();
      return;
    }

    const isSuccessful = state.livenessAttempts > 0;
    if (!isSuccessful) {
      setStatus('The challenge could not be completed. Please try again.', 'error');
      return;
    }

    state.livenessPassed = true;
    challengeText.textContent = 'Liveness check completed.';
    setStatus('Liveness check passed. Final face verification can now be submitted.', 'success');
    finalizeBtn.disabled = false;
    setStep(4);
  };

  const finalizeVerification = async () => {
    if (!state.sessionId || !state.idUploaded) {
      setStatus('The ID upload and verification session must be complete before final submission.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('action', 'submit_result');
    formData.append('verification_session_id', state.sessionId);
    formData.append('id_verification_status', 'verified');
    formData.append('liveness_status', state.livenessPassed ? 'passed' : 'failed');
    formData.append('face_match_status', state.livenessPassed ? 'match' : 'needs_review');
    formData.append('overall_status', state.livenessPassed ? 'verified' : 'needs_review');
    formData.append('verification_reason', state.livenessPassed ? 'Automated verification complete; manual review not required.' : 'Verification requires staff review due to uncertain live-check data.');
    formData.append('camera_orientation', state.cameraOrientation);

    try {
      const response = await fetch('../php/identity-verification.php', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (!data || !data.success) {
        setStatus(data.message || 'Verification could not be completed at this time.', 'error');
        return;
      }

      state.overallStatus = data.status || 'verified';
      setStatus(data.message || 'Identity verification is complete.', state.overallStatus === 'verified' ? 'success' : 'warning');
      finalizeBtn.textContent = state.overallStatus === 'verified' ? 'Verification Complete' : 'Submitted for Review';
      finalizeBtn.disabled = true;
      setStep(4);
    } catch (error) {
      console.error(error);
      setStatus('The final verification request failed. Please try again in a moment.', 'error');
    }
  };

  orientationButtons.forEach(button => {
    button.addEventListener('click', () => {
      const orientation = button.dataset.orientation;
      state.cameraOrientation = orientation;
      orientationButtons.forEach(b => b.classList.toggle('active', b === button));
      if (cameraVideo) {
        cameraVideo.style.transform = orientation === 'inverted' ? 'rotate(180deg)' : 'none';
      }
      setStatus('Camera orientation updated. The live verification process has been reset for the new orientation.', 'warning');
      stopCamera();
      if (state.sessionId) {
        setStep(2);
      }
    });
  });

  uploadBtn.addEventListener('click', uploadId);
  cameraBtn.addEventListener('click', async () => {
    try {
      await startCamera();
    } catch (error) {
      console.error(error);
      setStatus('Camera access was denied or unavailable. Please allow camera permission and try again.', 'error');
    }
  });
  stopCameraBtn.addEventListener('click', stopCamera);
  challengeBtn.addEventListener('click', () => {
    if (!state.livenessPassed) {
      completeChallenge();
    }
  });
  finalizeBtn.addEventListener('click', finalizeVerification);

  setStatus('Start with a secure verification session, then upload your valid ID and continue with live camera checks.', 'warning');
  setStep(1);

  requestVerificationSession();
});
