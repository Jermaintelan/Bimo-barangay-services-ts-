let currentStep = 1;
const totalSteps = 4;
let emailVerified = false;
let verificationEmail = '';

document.addEventListener('DOMContentLoaded', function () {
    setupPasswordToggle();
    setupStepNavigation();
    setupFormValidation();
    setupEmailVerification();
    setupEmploymentStatus();
    setupIdentityVerification();
});

let identityCameraStream = null;
let faceModelsLoaded = false;

function setupIdentityVerification() {
    const frontInput = document.getElementById('idFrontImage');
    const backInput = document.getElementById('idBackImage');
    const frontCaptureBtn = document.getElementById('captureFrontIdBtn');
    const backCaptureBtn = document.getElementById('captureBackIdBtn');
    const mobileFrontIdInput = document.getElementById('mobileFrontIdInput');
    const mobileBackIdInput = document.getElementById('mobileBackIdInput');
    const idCameraPanel = document.getElementById('idCameraPanel');
    const idCaptureVideo = document.getElementById('idCaptureVideo');
    const captureIdPhotoBtn = document.getElementById('captureIdPhotoBtn');
    const cancelIdCameraBtn = document.getElementById('cancelIdCameraBtn');
    const video = document.getElementById('liveFaceVideo');
    const startLiveFaceBtn = document.getElementById('startLiveFaceBtn');
    const compareBtn = document.getElementById('compareFaceBtn');
    const stopLiveFaceBtn = document.getElementById('stopLiveFaceBtn');
    const status = document.getElementById('faceCheckStatus');
    const passedInput = document.getElementById('faceMatchPassed');
    const orientationButtons = document.querySelectorAll('[data-register-orientation]');
    const idOrientationButtons = document.querySelectorAll('[data-id-capture-orientation]');

    if (!frontInput || !backInput || !compareBtn || !video || !idCaptureVideo) return;

    let captureTarget = null;
    let cameraOrientation = 'normal';
    let idCaptureOrientation = 'normal';

    const setStatus = (message, type = '') => {
        status.textContent = message;
        status.className = 'face-check-status ' + type;
    };

    const resetMatch = () => {
        passedInput.value = '0';
        compareBtn.disabled = true;
        setStatus('ID images changed. Start the live camera and compare again.');
    };

    const stopCamera = () => {
        if (identityCameraStream) {
            identityCameraStream.getTracks().forEach(track => track.stop());
            identityCameraStream = null;
        }
        video.srcObject = null;
        idCaptureVideo.srcObject = null;
        compareBtn.disabled = true;
    };

    const cameraError = error => {
        if (!window.isSecureContext) {
            return 'Live face camera requires HTTPS or localhost. On a phone using the LAN HTTP link, use Take picture for the ID, or open the site through an HTTPS address for liveness verification.';
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            return 'This browser does not support camera access. Try the latest Chrome, Edge, or Safari.';
        }
        if (error && error.name === 'NotAllowedError') {
            return 'Camera permission was denied. Allow camera access for localhost in the browser address-bar settings, then try again.';
        }
        if (error && error.name === 'NotFoundError') {
            return 'No camera was found. Connect a camera and try again.';
        }
        if (error && error.name === 'NotReadableError') {
            return 'The camera is already being used by another browser tab or application. Close other camera apps or tabs, then try again.';
        }
        if (error && error.name === 'AbortError') {
            return 'The browser stopped camera access before it started. Close other camera previews and try again.';
        }
        if (error && error.name === 'SecurityError') {
            return 'The browser blocked camera access for security reasons. Use the localhost URL and allow camera access for this site.';
        }
        return 'Camera access is unavailable. Check browser permissions and try again.';
    };

    const requestCamera = async facingMode => {
        try {
            return await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false
            });
        } catch (error) {
            if (error.name === 'OverconstrainedError' || error.name === 'NotFoundError') {
                return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            }
            throw error;
        }
    };

    const useMobileIdCamera = (sourceInput, targetInput) => {
        sourceInput.addEventListener('change', () => {
            const file = sourceInput.files[0];
            if (!file) return;
            const transfer = new DataTransfer();
            transfer.items.add(file);
            targetInput.files = transfer.files;
            resetMatch();
            setStatus('ID photo captured from the phone camera. Check both sides, then continue.', 'success');
        });
    };

    const loadModels = async () => {
        if (faceModelsLoaded) return true;
        if (!window.faceapi) {
            setStatus('Face verification is still loading. Please try again in a moment.', 'error');
            return false;
        }
        const modelUrl = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
        setStatus('Loading face verification models...');
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl),
            faceapi.nets.faceLandmark68Net.loadFromUri(modelUrl),
            faceapi.nets.faceRecognitionNet.loadFromUri(modelUrl)
        ]);
        faceModelsLoaded = true;
        return true;
    };

    const fileToImage = file => new Promise((resolve, reject) => {
        const image = new Image();
        const objectUrl = URL.createObjectURL(file);
        image.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(image);
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('The selected image could not be read.'));
        };
        image.src = objectUrl;
    });

    const getImageFaceDescriptor = async file => {
        const image = await fileToImage(file);
        return faceapi.detectSingleFace(image, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.35 }))
            .withFaceLandmarks()
            .withFaceDescriptor();
    };

    const detectLiveFace = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (cameraOrientation === 'mirrored') {
            context.translate(canvas.width, 0);
            context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        return faceapi.detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.35 }))
            .withFaceLandmarks()
            .withFaceDescriptor();
    };

    const getYaw = detection => {
        const positions = detection.landmarks.positions;
        const leftEye = positions.slice(36, 42);
        const rightEye = positions.slice(42, 48);
        const leftCenter = leftEye.reduce((sum, point) => sum + point.x, 0) / leftEye.length;
        const rightCenter = rightEye.reduce((sum, point) => sum + point.x, 0) / rightEye.length;
        const eyeCenter = (leftCenter + rightCenter) / 2;
        const eyeWidth = Math.max(1, Math.abs(rightCenter - leftCenter));
        return (positions[30].x - eyeCenter) / eyeWidth;
    };

    const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

    const runLivenessChallenges = async () => {
        const challenges = [
            { text: 'Liveness: Look straight at the camera.', test: yaw => Math.abs(yaw) < 0.12 },
            { text: 'Liveness: Slowly turn your head to the LEFT.', test: yaw => yaw < -0.08 },
            { text: 'Liveness: Slowly turn your head to the RIGHT.', test: yaw => yaw > 0.06 }
        ];

        for (const challenge of challenges) {
            setStatus(challenge.text, '');
            let consecutiveMatches = 0;
            let passed = false;
            for (let attempt = 0; attempt < 36; attempt += 1) {
                const detection = await detectLiveFace();
                if (detection && challenge.test(getYaw(detection))) {
                    consecutiveMatches += 1;
                    if (consecutiveMatches >= 2) {
                        passed = true;
                        break;
                    }
                } else {
                    consecutiveMatches = 0;
                }
                await wait(120);
            }
            if (!passed) {
                throw new Error('Liveness was not detected. Keep one face visible and try again.');
            }
        }
    };

    const startIdCamera = async target => {
        captureTarget = target;
        stopCamera();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setStatus(cameraError(), 'error');
            return;
        }
        try {
            identityCameraStream = await requestCamera('environment');
            idCaptureVideo.srcObject = identityCameraStream;
            idCaptureVideo.style.transform = idCaptureOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
            await idCaptureVideo.play();
            idCameraPanel.hidden = false;
            setStatus('Camera ready. Place the selected side of your ID inside the frame, then capture it.', 'success');
        } catch (error) {
            console.error('ID camera access failed', error);
            setStatus(cameraError(error), 'error');
        }
    };

    const closeIdCamera = () => {
        idCameraPanel.hidden = true;
        captureTarget = null;
        stopCamera();
    };

    const captureIdPhoto = () => {
        if (!captureTarget || !idCaptureVideo.videoWidth || !idCaptureVideo.videoHeight) {
            setStatus('Wait for the camera preview before capturing the ID.', 'error');
            return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = idCaptureVideo.videoWidth;
        canvas.height = idCaptureVideo.videoHeight;
        const context = canvas.getContext('2d');
        if (idCaptureOrientation === 'mirrored') {
            context.translate(canvas.width, 0);
            context.scale(-1, 1);
        }
        context.drawImage(idCaptureVideo, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
            const capturedFile = new File([blob], captureTarget === frontInput ? 'id-front-capture.jpg' : 'id-back-capture.jpg', { type: 'image/jpeg' });
            const transfer = new DataTransfer();
            transfer.items.add(capturedFile);
            captureTarget.files = transfer.files;
            closeIdCamera();
            resetMatch();
            setStatus('ID picture captured. Check both sides, then start the live camera.', 'success');
        }, 'image/jpeg', 0.94);
    };

    const startLiveFace = async () => {
        if (!frontInput.files[0] || !backInput.files[0]) {
            setStatus('Upload or take pictures of both sides of your ID first.', 'error');
            return;
        }
        passedInput.value = '0';
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setStatus(cameraError(), 'error');
            return;
        }
        try {
            stopCamera();
            identityCameraStream = await requestCamera('user');
            video.srcObject = identityCameraStream;
            video.style.display = 'block';
            video.style.transform = cameraOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
            await video.play();
            compareBtn.disabled = false;
            startLiveFaceBtn.textContent = 'Retry live camera';
            setStatus('Live camera ready. Click Compare live face to begin the liveness checks.', 'success');
        } catch (error) {
            console.error('Live camera access failed', error);
            setStatus(cameraError(error), 'error');
        }
    };

    frontCaptureBtn.addEventListener('click', () => {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            mobileFrontIdInput.click();
            return;
        }
        startIdCamera(frontInput);
    });
    backCaptureBtn.addEventListener('click', () => {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            mobileBackIdInput.click();
            return;
        }
        startIdCamera(backInput);
    });
    useMobileIdCamera(mobileFrontIdInput, frontInput);
    useMobileIdCamera(mobileBackIdInput, backInput);
    captureIdPhotoBtn.addEventListener('click', captureIdPhoto);
    cancelIdCameraBtn.addEventListener('click', closeIdCamera);
    frontInput.addEventListener('change', resetMatch);
    backInput.addEventListener('change', resetMatch);
    startLiveFaceBtn.addEventListener('click', startLiveFace);
    stopLiveFaceBtn.addEventListener('click', stopCamera);
    orientationButtons.forEach(button => {
        button.addEventListener('click', () => {
            cameraOrientation = button.dataset.registerOrientation;
            orientationButtons.forEach(item => item.classList.toggle('active', item === button));
            video.style.transform = cameraOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
            passedInput.value = '0';
            compareBtn.disabled = !identityCameraStream;
            setStatus('Camera view changed. Complete live verification again.', '');
        });
    });
    idOrientationButtons.forEach(button => {
        button.addEventListener('click', () => {
            idCaptureOrientation = button.dataset.idCaptureOrientation;
            idOrientationButtons.forEach(item => item.classList.toggle('active', item === button));
            idCaptureVideo.style.transform = idCaptureOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
        });
    });

    compareBtn.addEventListener('click', async () => {
        const frontFile = frontInput.files[0];
        if (!frontFile || !identityCameraStream || !video.videoWidth) {
            setStatus('Select the front ID and start the live camera first.', 'error');
            return;
        }
        compareBtn.disabled = true;
        passedInput.value = '0';
        try {
            if (!(await loadModels())) return;
            setStatus('Loading liveness verification...');
            await runLivenessChallenges();
            setStatus('Liveness passed. Comparing the front ID photo with your live face...');
            const frontFace = await getImageFaceDescriptor(frontFile);
            const liveFace = await detectLiveFace();
            if (!frontFace || !liveFace) {
                throw new Error('A clear single face must be visible on the front ID and in the live camera.');
            }
            const distance = faceapi.euclideanDistance(frontFace.descriptor, liveFace.descriptor);
            if (distance > 0.55) {
                throw new Error('The faces did not match closely enough. Please use clearer images or try again.');
            }
            passedInput.value = '1';
            stopCamera();
            video.style.display = 'none';
            compareBtn.disabled = true;
            startLiveFaceBtn.textContent = 'Verification complete';
            setStatus('Live face verification passed. The live camera image is not stored.', 'success');
        } catch (error) {
            setStatus(error.message || 'Face verification failed. Please try again.', 'error');
        } finally {
            compareBtn.disabled = false;
        }
    });
}


// PASSWORD SHOW / HIDE
function setupPasswordToggle() {

    document.querySelectorAll('.toggle-password').forEach(btn => {

        btn.addEventListener('click', function (e) {

            e.preventDefault();

            const targetId = this.dataset.target;
            const input = document.getElementById(targetId);

            if (input.type === 'password') {
                input.type = 'text';
                this.textContent = '🙈';
            } else {
                input.type = 'password';
                this.textContent = '👁️';
            }

        });

    });

}


// STEP NAVIGATION
function setupStepNavigation() {

    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const form = document.getElementById('registerForm');

    nextBtn.addEventListener('click', function (e) {

        e.preventDefault();

        if (!validateCurrentStep()) {
            return;
        }

        if (currentStep < totalSteps) {
            showStep(currentStep + 1);
        }

    });


    prevBtn.addEventListener('click', function (e) {

        e.preventDefault();

        if (currentStep > 1) {
            showStep(currentStep - 1);
        }

    });


    form.addEventListener('submit', function (e) {

        e.preventDefault();

        if (currentStep !== totalSteps) {
            return;
        }

        if (!validateCurrentStep()) {
            return;
        }

        submitRegistration();

    });


    showStep(1);

}


// SHOW STEP
function showStep(step) {

    document.querySelectorAll('.form-step').forEach(el => {
        el.classList.remove('active');
    });

    const selectedStep =
        document.querySelector(`.form-step[data-step="${step}"]`);

    if (selectedStep) {
        selectedStep.classList.add('active');
    }


    document.querySelectorAll('.step').forEach(el => {

        const stepNum = parseInt(el.dataset.step);

        el.classList.remove('active', 'completed');

        if (stepNum < step) {
            el.classList.add('completed');
        }

        if (stepNum === step) {
            el.classList.add('active');
        }

    });


    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    prevBtn.style.display = step > 1 ? 'block' : 'none';
    nextBtn.style.display = step < totalSteps ? 'block' : 'none';
    submitBtn.style.display = step === totalSteps ? 'block' : 'none';

    currentStep = step;

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

}


// VALIDATE CURRENT STEP
function validateCurrentStep() {

    const currentStepEl =
        document.querySelector(`.form-step[data-step="${currentStep}"]`);

    if (!currentStepEl) {
        return false;
    }


    const inputs =
        currentStepEl.querySelectorAll('input[required], select[required]');

    let isValid = true;


    inputs.forEach(input => {

        if (input.type === 'checkbox') {

            if (!input.checked) {
                input.classList.add('error');
                isValid = false;
            } else {
                input.classList.remove('error');
            }

            return;
        }


        if (!input.value.trim()) {

            input.classList.add('error');
            isValid = false;

        } else {

            input.classList.remove('error');

        }

    });


    // STEP 4 VALIDATION
    if (currentStep === 4) {

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword =
            document.getElementById('confirmPassword').value;

        const agreeTerms =
            document.getElementById('agreeTerms').checked;


        // Email format
        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            alert('Please enter a valid email address.');
            return false;

        }


        // EMAIL VERIFICATION
        if (!emailVerified) {

            alert('Please verify your email address before creating your account.');

            return false;

        }


        // Make sure verified email is the same email
        if (verificationEmail !== email) {

            emailVerified = false;

            alert(
                'The email address was changed after verification. ' +
                'Please request a new verification code.'
            );

            return false;

        }


        // Password
        if (password.length < 8) {

            alert('Password must be at least 8 characters.');

            return false;

        }


        if (!/[A-Z]/.test(password)) {

            alert(
                'Password must contain at least one uppercase letter.'
            );

            return false;

        }


        if (!/[a-z]/.test(password)) {

            alert(
                'Password must contain at least one lowercase letter.'
            );

            return false;

        }


        if (!/[0-9]/.test(password)) {

            alert(
                'Password must contain at least one number.'
            );

            return false;

        }


        // Confirm password
        if (password !== confirmPassword) {

            alert('Passwords do not match.');

            return false;

        }


        // Terms
        if (!agreeTerms) {

            alert('You must agree to the Terms and Conditions.');

            return false;

        }

    }


    if (!isValid) {

        alert('Please complete all required fields.');

        return false;

    }

    if (currentStep === 3 && document.getElementById('faceMatchPassed').value !== '1') {
        alert('Please complete face verification before continuing.');
        return false;
    }


    return true;

}


// GENERAL FORM VALIDATION
function setupFormValidation() {

    document.querySelectorAll('input, select').forEach(el => {

        el.addEventListener('blur', function () {

            if (
                this.hasAttribute('required') &&
                this.type !== 'checkbox' &&
                !this.value.trim()
            ) {

                this.classList.add('error');

            } else {

                this.classList.remove('error');

            }

        });


        el.addEventListener('input', function () {

            this.classList.remove('error');

        });


        el.addEventListener('change', function () {

            this.classList.remove('error');

        });

    });

}


// EMAIL VERIFICATION
function setupEmailVerification() {

    const emailInput =
        document.getElementById('email');

    const requestCodeBtn =
        document.getElementById('requestCodeBtn');

    const verifyCodeBtn =
        document.getElementById('verifyCodeBtn');

    const verificationSection =
        document.getElementById('emailVerificationSection');

    const verificationCodeGroup =
        document.getElementById('verificationCodeGroup');

    const verificationStatus =
        document.getElementById('verificationStatus');

    const verificationCode =
        document.getElementById('verificationCode');


    // EMAIL CHANGED
    emailInput.addEventListener('input', function () {

        const email = this.value.trim();

        // If user changes email after verification,
        // verification becomes invalid.
        if (email !== verificationEmail) {

            emailVerified = false;
            verificationEmail = '';

            verificationStatus.innerHTML = '';

            verificationCodeGroup.style.display = 'none';

            verificationCode.value = '';

        }


        if (email.length > 0) {

            verificationSection.style.display = 'block';

        } else {

            verificationSection.style.display = 'none';

        }

    });


    // REQUEST VERIFICATION CODE
    requestCodeBtn.addEventListener('click', function (e) {

        e.preventDefault();

        const email = emailInput.value.trim();


        if (!email) {

            alert('Please enter your email address first.');

            return;

        }


        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            alert('Please enter a valid email address.');

            return;

        }


        // Reset verification state
        emailVerified = false;
        verificationEmail = '';

        verificationCodeGroup.style.display = 'none';
        verificationCode.value = '';

        requestCodeBtn.disabled = true;
        requestCodeBtn.textContent = 'Sending...';

        verificationStatus.innerHTML =
            '<p>Sending verification code...</p>';


        const formData = new FormData();

        formData.append('email', email);


        fetch('php/send-verification-code.php', {

            method: 'POST',

            body: formData

        })

        .then(async response => {

            const text = await response.text();

            console.log('SEND CODE RESPONSE:', text);

            try {

                return JSON.parse(text);

            } catch (error) {

                throw new Error(
                    'Server returned invalid JSON: ' + text
                );

            }

        })

        .then(data => {

            requestCodeBtn.disabled = false;
            requestCodeBtn.textContent =
                'Request Verification Code';


            if (data.success) {

                verificationCodeGroup.style.display =
                    'block';

                verificationStatus.innerHTML =
                    '<p style="color:#28a745;font-weight:bold;">' +
                    '✓ Verification code sent to ' +
                    email +
                    '. Check your inbox.' +
                    '</p>';

                console.log(
                    'Verification code requested for:',
                    email
                );

            } else {

                verificationStatus.innerHTML =
                    '<p style="color:red;font-weight:bold;">' +
                    '✗ ' + data.message +
                    '</p>';

            }

        })

        .catch(error => {

            console.error(
                'SEND VERIFICATION ERROR:',
                error
            );

            requestCodeBtn.disabled = false;
            requestCodeBtn.textContent =
                'Request Verification Code';

            verificationStatus.innerHTML =
                '<p style="color:red;font-weight:bold;">' +
                '✗ Failed to send verification code.' +
                '</p>';

            alert(
                'Failed to send verification code.\n\n' +
                error.message
            );

        });

    });


    // VERIFY CODE
    verifyCodeBtn.addEventListener('click', function (e) {

        e.preventDefault();

        const email =
            emailInput.value.trim();

        const code =
            verificationCode.value.trim();


        if (!email) {

            alert('Email address is missing.');

            return;

        }


        if (!/^\d{6}$/.test(code)) {

            alert('Please enter the 6-digit verification code.');

            return;

        }


        verifyCodeBtn.disabled = true;
        verifyCodeBtn.textContent = 'Verifying...';


        const formData = new FormData();

        formData.append('email', email);
        formData.append('code', code);


        console.log(
            'VERIFYING:',
            email,
            code
        );


        fetch('php/verify-code.php', {

            method: 'POST',

            body: formData

        })

        .then(async response => {

            const text = await response.text();

            console.log(
                'VERIFY CODE RESPONSE:',
                text
            );

            try {

                return JSON.parse(text);

            } catch (error) {

                throw new Error(
                    'Server returned invalid JSON: ' + text
                );

            }

        })

        .then(data => {

            verifyCodeBtn.disabled = false;
            verifyCodeBtn.textContent =
                'Verify Code';


            if (data.success) {

                emailVerified = true;
                verificationEmail = email;


                verificationStatus.innerHTML =
                    '<p style="color:#28a745;font-weight:bold;">' +
                    '✓ Email verified successfully!' +
                    '</p>';


                verificationCodeGroup.style.display =
                    'none';


                emailInput.readOnly = true;


                requestCodeBtn.style.display =
                    'none';


                console.log(
                    'EMAIL VERIFIED:',
                    verificationEmail
                );


            } else {

                emailVerified = false;

                alert(
                    'Error: ' +
                    data.message
                );

                console.error(
                    'Verification failed:',
                    data
                );

            }

        })

        .catch(error => {

            console.error(
                'VERIFY ERROR:',
                error
            );

            verifyCodeBtn.disabled = false;
            verifyCodeBtn.textContent =
                'Verify Code';

            alert(
                'Verification failed.\n\n' +
                error.message
            );

        });

    });

}


// SUBMIT REGISTRATION
function submitRegistration() {

    if (!emailVerified) {

        alert(
            'Please verify your email before registering.'
        );

        return;

    }


    const form = document.getElementById('registerForm');
    const formData = new FormData(form);
    formData.delete('selfieImage');

    const submitBtn = document.getElementById('submitBtn');

    const idFrontFile = formData.get('idFrontImage');
    const idBackFile = formData.get('idBackImage');

    if (!(idFrontFile instanceof File) || idFrontFile.name === '') {
        alert('Please upload the front image of your valid ID.');
        return;
    }

    if (!(idBackFile instanceof File) || idBackFile.name === '') {
        alert('Please upload the back image of your valid ID.');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    fetch('php/register-multi.php', {
        method: 'POST',
        body: formData
    })
    .then(async response => {
        const text = await response.text();
        console.log('REGISTRATION RESPONSE:', text);

        try {
            return JSON.parse(text);
        } catch (error) {
            throw new Error('Invalid server response: ' + text);
        }
    })
    .then(result => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';

        if (result.success) {
            alert('Registration successful! You can now login.');
            window.location.href = 'landing.html';
        } else {
            alert('Registration failed: ' + result.message);
        }
    })
    .catch(error => {
        console.error('REGISTRATION ERROR:', error);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
        alert('An error occurred.\n\n' + error.message);
    });

}


// EMPLOYMENT STATUS
function setupEmploymentStatus() {

    const statusInput = document.getElementById('employmentStatus');
    const occupationGroup = document.getElementById('occupationGroup');
    const occupationInput = document.getElementById('occupation');

    if (!statusInput || !occupationGroup || !occupationInput) {
        return;
    }

    statusInput.addEventListener('change', function () {
        const isEmployed = this.value === 'employed';

        occupationGroup.style.display = isEmployed ? 'block' : 'none';
        occupationInput.disabled = !isEmployed;
        occupationInput.required = isEmployed;

        if (!isEmployed) {
            occupationInput.value = '';
            occupationInput.classList.remove('error');
        }
    });
}